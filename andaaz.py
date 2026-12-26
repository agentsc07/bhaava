"""Andaaz listening test: check the connection, make the clips, score the answers.

    python andaaz.py check       one short clip, to prove the key works
    python andaaz.py make en     8 clips, fact-checked, plus out/en/listen.html
    python andaaz.py score en    reads results.en.txt, one listener code per line
    python andaaz.py ad          the chai stall ad: every line in web/app/campaign.json
    python andaaz.py takes       3 takes of the offer in each mood, to choose from in out/takes/takes.html
    python andaaz.py ad straight only the clips whose name contains "straight"

Languages: en (English), te (Telugu), hi (Hindi).
"""
import base64
import difflib
import json
import os
import random
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "out"
MAX_TAKES = 3
LISTENERS = 5
PASS_RATE = 0.60
RETRY_RATE = 0.40


def load_env():
    path = ROOT / ".env"
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                name, value = line.split("=", 1)
                os.environ.setdefault(name.strip(), value.strip().strip("\"'"))
    missing = [n for n in ("SARVAM_API_KEY", "SARVAM_TTS_MODEL") if not os.environ.get(n)]
    if missing:
        sys.exit(f"Add {' and '.join(missing)} to the .env file, then run this again.")


def redact(text):
    for name in ("SARVAM_API_KEY", "SARVAM_TTS_MODEL"):
        value = os.environ.get(name)
        if value:
            text = text.replace(value, f"[{name}]")
    return text


def post(path, **kwargs):
    base = os.environ.get("SARVAM_BASE_URL", "https://api.sarvam.ai")
    for attempt in range(3):
        try:
            reply = requests.post(
                f"{base}/{path}",
                headers={"api-subscription-key": os.environ["SARVAM_API_KEY"]},
                timeout=90,
                **kwargs,
            )
        except requests.RequestException as error:
            sys.exit(redact(f"Could not reach Sarvam: {error}"))
        if reply.status_code not in (429, 503, 504):
            break
        time.sleep(5 * (attempt + 1))
    if not reply.ok:
        sys.exit(redact(f"Sarvam answered {reply.status_code}: {reply.text[:400]}"))
    return reply.json()


def speak(text, language, speaker=None, **settings):
    body = {
        "text": text,
        "language_code": language,
        "model": os.environ["SARVAM_TTS_MODEL"],
        "speaker": speaker or os.environ.get("SARVAM_SPEAKER", "roopa_hi_narration"),
        "output_audio_codec": "mp3",
        **settings,
    }
    data = post("text-to-speech", json=body)
    for warning in data.get("warnings") or []:
        print(redact(f"    warning: {warning}"))
    return base64.b64decode("".join(data["audios"][:1]))


def hear(audio, language):
    data = post(
        "speech-to-text",
        files={"file": ("clip.mp3", audio, "audio/mpeg")},
        data={"model": "saaras:v4", "language_code": language, "mode": "transcribe"},
    )
    return data["transcript"]


def normalise(text):
    text = text.translate(str.maketrans("०१२३४५६७८९", "0123456789")).replace("\u093c", "").casefold()
    text = re.sub(r"(?<=\d),(?=\d)", "", text)
    return " " + " ".join(re.sub(r"[^\w\s\u0900-\u0dff]|[।॥]", " ", text).split()) + " "


def missing_facts(transcript, facts):
    heard = normalise(transcript)
    return [name for name, options in facts.items()
            if not any(normalise(option) in heard for option in options)]


def check():
    audio = speak("नमस्ते, अंदाज़ तैयार है।", "hi-IN")
    OUT.mkdir(exist_ok=True)
    (OUT / "check.mp3").write_bytes(audio)
    print("Connected. Sarvam heard its own clip as:", hear(audio, "hi-IN"))
    print("Listen to out/check.mp3, then run: python andaaz.py make")


def make_clip(plan, offer, delivery):
    for take in range(1, MAX_TAKES + 1):
        audio = speak(plan["deliveries"][delivery]["prefix"] + offer["text"], plan["language"], plan.get("speaker"))
        transcript = hear(audio, plan["language"])
        missing = missing_facts(transcript, offer["facts"])
        state = "facts ok" if not missing else "not heard: " + ", ".join(missing)
        print(f"{offer['id']:7} {delivery:9} take {take}: {state}")
        if not missing:
            break
    return audio, transcript, missing


def make(lang):
    plan = json.loads((ROOT / f"lines.{lang}.json").read_text(encoding="utf-8"))
    out = OUT / lang
    out.mkdir(parents=True, exist_ok=True)
    clips, key, failed = [], {}, []
    jobs = [(o, d) for o in plan["offers"] for d in plan["deliveries"]]
    ids = random.sample(range(100, 1000), len(jobs))
    with ThreadPoolExecutor(4) as pool:
        made = list(pool.map(lambda job: make_clip(plan, *job), jobs))
    for (offer, delivery), number, (audio, transcript, missing) in zip(jobs, ids, made):
        if missing:
            failed.append(f"{offer['id']} {delivery} (heard: {transcript})")
        clip_id = str(number)
        (out / f"{offer['id']}-{delivery}.mp3").write_bytes(audio)
        key[clip_id] = {"offer": offer["id"], "delivery": delivery, "heard": transcript,
                        "facts_ok": not missing}
        clips.append({"id": clip_id, "audio": base64.b64encode(audio).decode()})
    random.shuffle(clips)
    (out / "key.json").write_text(json.dumps(key, ensure_ascii=False, indent=2), encoding="utf-8")
    choices = [{"id": d, "label": v["listener"]} for d, v in plan["deliveries"].items()]
    page = (ROOT / "listen.template.html").read_text(encoding="utf-8")
    payload = json.dumps({"language": plan["name"], "clips": clips, "choices": choices}, ensure_ascii=False)
    (out / "listen.html").write_text(page.replace("/*DATA*/null", payload.replace("<", "\\u003c")),
                                     encoding="utf-8")
    if failed:
        print("\nListen to these before testing. The price, brand or date may be wrong:")
        print("\n".join("  " + item for item in failed))
        sys.exit(1)
    print(f"\nDone. Send out/{lang}/listen.html to {LISTENERS} people. Do not tell them what you are testing.")


def ad(only=""):
    """One whole clip per approved line. Offers must carry the locked facts; other lines must be heard as written."""
    plan = json.loads((ROOT / "web/app/campaign.json").read_text(encoding="utf-8"))
    out = ROOT / "web/public/clips"
    out.mkdir(parents=True, exist_ok=True)
    comfort = plan["moods"]["comfort"]["delivery"]
    jobs = [("question", plan["question"], {"tag": "", "pace": 1.0}), ("goodbye", plan["goodbye"], comfort)]
    jobs += [(f"comfort-about-{name}", about["opening"], plan["moods"]["comfort"]["opening_delivery"]) for name, about in plan["comforts"].items()]
    jobs += [(f"question-{name}", life["question"], {"tag": "", "pace": 1.0}) for name, life in plan["lives"].items()]
    for mood, m in plan["moods"].items():
        for kind in ("openings", "asks", "closings"):
            jobs += [(f"{mood}-{kind[:-1]}-{i}", line, m.get(f"{kind[:-1]}_delivery", m["delivery"])) for i, line in enumerate(m[kind], 1)]
        leads = {"none": plan["leads"]["none"]} if mood == "comfort" else plan["leads"]
        jobs += [(f"{mood}-lead-{who}", line, m["delivery"]) for who, line in leads.items()]
        jobs.append((f"{mood}-offer", plan["offer"], m.get("offer_delivery", m["delivery"])))

    # Offers are takes chosen by ear, so they are only recorded again when asked for by name.
    jobs = [j for j in jobs if only in j[0] and (not j[0].endswith("offer") or only.endswith("offer") or not (out / f"{j[0]}.mp3").exists())]

    def record(job):
        name, text, delivery = job
        settings = {k: v for k, v in delivery.items() if k != "tag"}
        spoken = text.replace("’", "'").replace("Chai Adda", "चाय अड्डा")
        for take in range(1, MAX_TAKES + 1):
            audio = speak(delivery["tag"] + spoken, plan["language"], plan["voice"], **settings)
            heard = hear(audio, plan["language"])
            if name.endswith("offer"):
                problem = ", ".join(missing_facts(heard, plan["facts"]))
            else:
                same = difflib.SequenceMatcher(None, normalise(text.replace("’", "'")), normalise(heard)).ratio()
                problem = "" if same >= 0.75 else "wording"
            if not problem:
                break
        (out / f"{name}.mp3").write_bytes(audio)
        print(f"{name:20} take {take}: {'ok' if not problem else 'CHECK ' + problem} | {heard}")
        return not problem

    with ThreadPoolExecutor(3) as pool:
        good = list(pool.map(record, jobs))
    print(f"\n{sum(good)} of {len(good)} clips passed.")
    if not all(good):
        sys.exit(1)


# The words are locked, so only the delivery differs. "tag" uses the voice model's own tags.
OFFER_TAKES = {
    "gentle": [("whisper", {"tag": "<whisper>", "pace": 0.95}), ("whisper, slower", {"tag": "<whisper>", "pace": 0.85, "loudness": 1.2}),
               ("near-whisper", {"tag": "", "pace": 0.82, "loudness": 0.55, "pitch": -0.05})],
    "cheerful": [("happy, laugh first", {"tag": "<happy>[LAUGH] ", "pace": 1.0}), ("happy, laugh first", {"tag": "<happy>[LAUGH] ", "pace": 1.05}),
                 ("happy, laugh first, brighter", {"tag": "<happy>[LAUGH] ", "pace": 1.05, "pitch": 0.08})],
    "straight": [("plain, quick", {"tag": "", "pace": 1.15}), ("plain, quicker", {"tag": "", "pace": 1.25}), ("plain, quick", {"tag": "", "pace": 1.2})],
    "comfort": [("warm, slow", {"tag": "", "pace": 0.85}), ("warm, slow, a little lower", {"tag": "", "pace": 0.85, "pitch": -0.08}),
                ("warm, slower, a little lower", {"tag": "", "pace": 0.78, "pitch": -0.05, "loudness": 0.9})],
}


def takes():
    plan = json.loads((ROOT / "web/app/campaign.json").read_text(encoding="utf-8"))
    out = OUT / "takes"
    out.mkdir(parents=True, exist_ok=True)
    spoken = plan["offer"].replace("Chai Adda", "चाय अड्डा")

    def record(job):
        mood, number, label, delivery = job
        settings = {k: v for k, v in delivery.items() if k != "tag"}
        for attempt in range(1, MAX_TAKES + 1):
            audio = speak(delivery["tag"] + spoken, plan["language"], plan["voice"], **settings)
            heard = hear(audio, plan["language"])
            missing = missing_facts(heard, plan["facts"])
            if not missing:
                break
        code = f"{mood}-{number}"
        (out / f"{code}.mp3").write_bytes(audio)
        print(f"{code:12} {label:30} {'ok' if not missing else 'NOT HEARD: ' + ', '.join(missing)} (try {attempt}) | {heard}")
        return code, mood, label, missing, base64.b64encode(audio).decode()

    jobs = [(mood, i, label, d) for mood, options in OFFER_TAKES.items() for i, (label, d) in enumerate(options, 1)]
    with ThreadPoolExecutor(4) as pool:
        made = list(pool.map(record, jobs))
    page = ['<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Choose the offer takes</title>'
            '<style>body{font:17px/1.5 system-ui;max-width:640px;margin:32px auto;padding:0 16px;color-scheme:light dark}audio{width:100%}h2{margin:32px 0 4px}section{margin:12px 0}</style>'
            f"<h1>Choose one take per mood</h1><p>The words are the same in all of them: “{plan['offer']}”</p>"]
    for mood in OFFER_TAKES:
        page.append(f"<h2>{mood.capitalize()}</h2>")
        for code, of, label, missing, audio in made:
            if of == mood:
                page.append(f"<section><b>{code}</b> · {label}{' · FACTS NOT HEARD' if missing else ''}<audio controls src='data:audio/mpeg;base64,{audio}'></audio></section>")
    (out / "takes.html").write_text("".join(page), encoding="utf-8")
    if any(row[3] for row in made):
        sys.exit(1)


def score(lang):
    key = json.loads((OUT / lang / "key.json").read_text(encoding="utf-8"))
    path = ROOT / f"results.{lang}.txt"
    if not path.exists():
        sys.exit(f"Paste each listener's code into {path.name}, one per line.")
    codes = list(dict.fromkeys(l.strip() for l in path.read_text().splitlines() if l.strip()))
    right, total, table = 0, 0, {}
    for number, code in enumerate(codes, 1):
        answers = dict(part.split("=", 1) for part in code.split(",") if "=" in part)
        answers.pop("by", None)
        if set(answers) != set(key):
            sys.exit(f"Code {number} does not match these clips. Copy it again.")
        for clip, answer in answers.items():
            truth = key[clip]["delivery"]
            table.setdefault(truth, []).append(answer)
            right += answer == truth
            total += 1
    if not total:
        sys.exit(f"{path.name} is empty.")
    for truth, answers in sorted(table.items()):
        wrong = sorted({a for a in answers if a != truth}, key=answers.count, reverse=True)
        note = f"   mixed up with: {', '.join(wrong)}" if wrong else ""
        print(f"{truth:9} {answers.count(truth)}/{len(answers)}{note}")
    print(f"\nTotal {right}/{total} from {len(codes)} listeners. Guessing would get about {total / 4:.0f}.")
    if len(codes) < LISTENERS:
        print(f"Not enough yet: get {LISTENERS} listeners before deciding.")
    elif right >= PASS_RATE * total:
        print("PASS. Build it.")
    elif right >= RETRY_RATE * total:
        print("CLOSE. Drop the most confused delivery and test again.")
    else:
        print("FAIL. People cannot hear the difference. Change direction.")


if __name__ == "__main__":
    args = sys.argv[1:]
    known = len(args) == 2 and (ROOT / f"lines.{args[1]}.json").exists()
    if args == ["check"]:
        load_env()
        check()
    elif args == ["takes"]:
        load_env()
        takes()
    elif args[:1] == ["ad"] and len(args) < 3:
        load_env()
        ad(*args[1:])
    elif known and args[0] == "make":
        load_env()
        make(args[1])
    elif known and args[0] == "score":
        score(args[1])
    else:
        sys.exit(__doc__)
