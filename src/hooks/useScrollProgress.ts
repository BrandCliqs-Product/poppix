"use client";

import { useEffect, useState } from "react";

export function useScrollProgress() {
  const [scroll, setScroll] = useState({ y: 0, progress: 0 });

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const max =
        document.documentElement.scrollHeight - window.innerHeight;
      setScroll({
        y: window.scrollY,
        progress: max > 0 ? window.scrollY / max : 0,
      });
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return scroll;
}
