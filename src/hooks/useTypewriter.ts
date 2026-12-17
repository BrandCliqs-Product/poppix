"use client";

import { useEffect, useState } from "react";

interface TypewriterOptions {
  type?: number;
  erase?: number;
  hold?: number;
}

export function useTypewriter(
  words: string[],
  { type = 85, erase = 45, hold = 1600 }: TypewriterOptions = {}
) {
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [erasing, setErasing] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => setText(words[0]), 0);
      return () => clearTimeout(t);
    }

    const currentWord = words[index % words.length];
    let timer: ReturnType<typeof setTimeout>;

    if (!erasing && text === currentWord) {
      timer = setTimeout(() => setErasing(true), hold);
    } else if (erasing && text === "") {
      timer = setTimeout(() => {
        setErasing(false);
        setIndex((i) => i + 1);
      }, 0);
    } else {
      timer = setTimeout(
        () =>
          setText(
            currentWord.slice(0, text.length + (erasing ? -1 : 1))
          ),
        erasing ? erase : type
      );
    }

    return () => clearTimeout(timer);
  }, [text, erasing, index, words, type, erase, hold]);

  return text;
}
