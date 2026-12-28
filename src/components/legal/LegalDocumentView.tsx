import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { LegalDoc } from "@/data/legal";

function isHeadingLine(line: string): boolean {
  return (
    /^\d+(\.\d+)?\s+[A-Z]/.test(line) ||
    (line.length < 60 &&
      !line.endsWith(".") &&
      !line.endsWith(":") &&
      /^[A-Z]/.test(line))
  );
}

export function LegalDocumentView({ doc }: { doc: LegalDoc }) {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", padding: "2rem var(--gutter) 4rem" }}>
      <div style={{ maxWidth: 820, margin: "0 auto", display: "grid", gap: "1.5rem" }}>
        <div className="pp-between">
          <BrandLogo />
          <div className="pp-row-gap">
            <Link href="/" className="btn btn-outline">
              <ArrowLeft className="icon" /> Back to Home
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <article className="pp-card" style={{ padding: "2rem", display: "grid", gap: "0.75rem" }}>
          <div style={{ marginBottom: "0.5rem" }}>
            <h1 style={{ fontSize: "2rem" }}>{doc.title}</h1>
            <p className="pp-muted" style={{ marginTop: "0.4rem" }}>
              {doc.summary}
            </p>
          </div>

          {doc.lines.map((line, idx) =>
            isHeadingLine(line) ? (
              <h2
                key={idx}
                style={{
                  fontSize: "1.08rem",
                  color: "var(--lime)",
                  marginTop: "0.85rem",
                }}
              >
                {line}
              </h2>
            ) : (
              <p key={idx} className="pp-muted" style={{ lineHeight: 1.7 }}>
                {line}
              </p>
            )
          )}
        </article>
      </div>
    </div>
  );
}
