"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="pp-auth-wrap">
      <div className="pp-card pp-empty">
        <AlertTriangle className="icon pp-empty-icon" />
        <h1>Something went wrong</h1>
        <p>
          We hit an unexpected bump while loading this page. Your data is safe —
          please try again.
        </p>
        <div className="pp-row-gap">
          <button className="btn btn-primary" onClick={() => reset()}>
            <RotateCcw className="icon" /> Try again
          </button>
          <Link href="/" className="btn btn-outline">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
