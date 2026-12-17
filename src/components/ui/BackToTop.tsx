"use client";

import { useScrollProgress } from "@/hooks/useScrollProgress";
import { Icon } from "./Icon";

export function BackToTop() {
  const { y } = useScrollProgress();
  return (
    <button
      className={`to-top ${y > 700 ? "show" : ""}`}
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <Icon name="arrow" />
    </button>
  );
}
