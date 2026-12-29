import { useLayoutEffect } from "react";

// Shared by both ads: the performed lettering, how it is sized, and how the server's lines are read.
export const words = (text) => text.split(" ");
export const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function Say({ text, style, start, as: Tag }) {
  return (
    <Tag className={`say ${style}`}>
      <span className="sr">{text}</span>
      <span aria-hidden="true">{words(text).map((word, i) => <span key={i} className="word" style={{ "--i": i + start }}>{word + " "}</span>)}</span>
    </Tag>
  );
}
// Every line takes its space from the start, so nothing jumps and the lettering can be sized to clear the signboard.
export function useFit(stage, when) {
  useLayoutEffect(() => {
    const words = stage.current?.querySelector(".words");
    function fit() {
      const below = stage.current?.querySelector(innerWidth >= innerHeight ? ".answers" : ".sign");
      const limit = below ? below.getBoundingClientRect().top - 22 : innerHeight;
      let size = 1;
      do words.style.setProperty("--fit", size.toFixed(2)); while (words.getBoundingClientRect().bottom > limit && (size -= 0.04) > 0.55);
    }
    fit();
    document.fonts?.ready.then(fit);
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, when);
}
// Returns a function that waits for the next line of JSON.
export function lineReader(answer) {
  const reader = answer.body.pipeThrough(new TextDecoderStream()).getReader();
  let text = "";
  return async () => {
    while (!text.includes("\n")) { const { value, done } = await reader.read(); if (done) return {}; text += value; }
    const end = text.indexOf("\n"), first = text.slice(0, end);
    text = text.slice(end + 1);
    return JSON.parse(first);
  };
}
