"use client";

import { useLanding } from "@/context/LandingContext";
import { Icon } from "./Icon";

export function Toast() {
  const { toast } = useLanding();
  return (
    <div
      className={`toast ${toast ? "show" : ""}`}
      role="status"
      aria-live="polite"
    >
      {toast && (
        <>
          <Icon name="sparkle" /> {toast.message}
        </>
      )}
    </div>
  );
}
