"""Andaaz listening test: check the connection, make the clips, score the answers.

    python andaaz.py check       one short clip, to prove the key works
    python andaaz.py make en     8 clips, fact-checked, plus out/en/listen.html
    python andaaz.py score en    reads results.en.txt, one listener code per line
    python andaaz.py ad          the chai stall ad: every line in web/app/campaign.json
    python andaaz.py ad hi       the same in Hindi, or te for Telugu
    python andaaz.py ad en lead  only the English clips whose name contains "lead"
    python andaaz.py lines       out/lines-to-check.html: every Hindi and Telugu line beside the English, to send to a fluent speaker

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


def ad(lang="en", only=""):
    """One whole clip per approved line. Offers must carry the locked facts; other lines must be heard as written."""
    campaign = json.loads((ROOT / "web/app/campaign.json").read_text(encoding="utf-8"))
    plan, deliveries = campaign["languages"][lang], campaign["deliveries"]
    out = ROOT / "web/public/clips" / lang
    out.mkdir(parents=True, exist_ok=True)
    comfort = deliveries["comfort"]
    jobs = [("question", plan["question"], {"tag": "", "pace": 1.0}), ("goodbye", plan["goodbye"], comfort["delivery"])]
    jobs += [(f"comfort-about-{name}", about["opening"], comfort["opening_delivery"]) for name, about in plan["comforts"].items()]
    jobs += [(f"question-{name}", life["question"], {"tag": "", "pace": 1.0}) for name, life in plan["lives"].items()]
    for mood, m in plan["moods"].items():
        d = deliveries[mood]
        for kind in ("openings", "asks", "closings"):
            jobs += [(f"{mood}-{kind[:-1]}-{i}", line, d.get(f"{kind[:-1]}_delivery", d["delivery"])) for i, line in enumerate(m[kind], 1)]
        leads = {"none": plan["leads"]["none"]} if mood == "comfort" else plan["leads"]
        jobs += [(f"{mood}-lead-{who}", line, d["delivery"]) for who, line in leads.items()]
        jobs.append((f"{mood}-offer", plan["offer"], d["offer_delivery"]))

    # Offers are takes chosen by ear, so they are only recorded again when asked for by name.
    jobs = [j for j in jobs if only in j[0] and (not j[0].endswith("offer") or only.endswith("offer") or not (out / f"{j[0]}.mp3").exists())]

    def record(job):
        name, text, delivery = job
        settings = {k: v for k, v in delivery.items() if k != "tag"}
        spoken = text.replace("’", "'").replace("Chai Adda", "चाय अड्डा")
        for take in range(1, MAX_TAKES + 1):
            audio = speak(delivery["tag"] + spoken, plan["code"], campaign["voice"], **settings)
            heard = hear(audio, plan["code"])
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


def lines():
    """Every line a viewer can meet, beside the English one, with its draft recording and room for a correction."""
    every = json.loads((ROOT / "web/app/campaign.json").read_text(encoding="utf-8"))["languages"]
    english = every["en"]

    def flat(l):
        rows = [("Spoken", "Question", l["question"], "question")]
        rows += [("Spoken", f"Question ({k})", v["question"], f"question-{k}") for k, v in l["lives"].items()]
        for mood, m in l["moods"].items():
            rows += [("Spoken", f"{mood.title()}: first line", m["openings"][0], f"{mood}-opening-1")]
            if mood == "comfort":
                rows += [("Spoken", f"Comfort: first line ({k})", v["opening"], f"comfort-about-{k}") for k, v in l["comforts"].items()]
            rows += [("Spoken", f"{mood.title()}: may we tell you?", m["asks"][0], f"{mood}-ask-1"), ("Spoken", f"{mood.title()}: last line", m["closings"][0], f"{mood}-closing-1")]
        rows += [("Spoken", f"Before the offer ({k})", v, f"straight-lead-{k}") for k, v in l["leads"].items()]
        rows += [("Spoken", "THE OFFER: must be exactly right", l["offer"], "straight-offer"), ("Spoken", "Goodbye", l["goodbye"], "goodbye")]
        rows += [("On screen", "Reply button", m["tap"], "") for m in l["moods"].values()] + [("On screen", "Reply button", l["leave"], "")]
        rows += [("On screen", "Signboard", l["sign"], "")] + [("On screen", "Price board", v, "") for v in l["board"]]
        rows += [("On screen", "On the cup", v[0].replace("{name}", "Asha"), "") for v in l["cup"].values()] + [("On screen", "On the cup", t["cup"], "") for t in l["topics"].values()]
        rows += [("On screen", "Why this ad?", x["why"], "") for group in ("moods", "topics", "comforts") for x in l[group].values()]
        rows += [("On screen", "Ending", l["ended"], "")]
        rows += [("On screen", "Button or note", v, "") for k, v in l["ui"].items() if isinstance(v, str)]
        rows += [("On screen", "Button or note", v, "") for k in ("back", "label") for v in l["ui"][k].values()]
        return rows + [("On screen", "If someone may be in danger", v, "") for v in l["ui"]["care"]]

    page = ["<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><title>Lines to check</title><style>body{font:17px/1.5 system-ui;max-width:900px;margin:auto;padding:16px;color:#222}table{border-collapse:collapse;width:100%}td{border-top:1px solid #ccc;padding:10px 8px 10px 0;vertical-align:top}small{color:#555;display:block}b{font-size:20px;font-weight:500}audio{height:32px;display:block;margin-top:6px}</style>",
            "<h1>Chai Adda: lines to check</h1><p>Please check that each line is correct, polite and what people really say. Send back the number and your better version. Lines ending with a player also have a draft recording. The offer matters most.</p>"]
    for lang in ("hi", "te"):
        page.append(f"<h2>{every[lang]['name']}</h2><table>")
        for i, ((where, what, line, clip), source) in enumerate(zip(flat(every[lang]), flat(english)), 1):
            sound = ROOT / "web/public/clips" / lang / f"{clip}.mp3"
            player = f"<audio controls preload=none src='data:audio/mpeg;base64,{base64.b64encode(sound.read_bytes()).decode()}'></audio>" if clip and sound.exists() else ""
            page.append(f"<tr><td>{lang.upper()}{i}<td><small>{where}. {what}</small><b lang={lang}>{line}</b>{player}<td>{source[2]}")
        page.append("</table>")
    target = ROOT / "out/lines-to-check.html"
    target.write_text("\n".join(page), encoding="utf-8")
    print(target)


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
    elif args == ["lines"]:
        lines()
    elif args[:1] == ["ad"] and len(args) < 4 and (args[1:2] or ["en"])[0] in ("en", "hi", "te"):
        load_env()
        ad(*args[1:])
    elif known and args[0] == "make":
        load_env()
        make(args[1])
    elif known and args[0] == "score":
        score(args[1])
    else:
        sys.exit(__doc__)
