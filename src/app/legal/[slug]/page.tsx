import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { getLegalDoc, LEGAL_DOCS } from "@/data/legal";
import { SMM_LINKS } from "@/data/smm";

export function generateStaticParams() {
  return LEGAL_DOCS.map((doc) => ({ slug: doc.slug }));
}

function isHeadingLine(line: string): boolean {
  return (
    /^\d+(\.\d+)?\s+[A-Z]/.test(line) ||
    (line.length < 60 && !line.endsWith(".") && !line.endsWith(":") && /^[A-Z]/.test(line))
  );
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = getLegalDoc(slug);
  if (!doc) notFound();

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
            <p className="pp-muted" style={{ marginTop: "0.4rem" }}>{doc.summary}</p>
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

        <div className="pp-card" style={{ display: "grid", gap: "0.85rem" }}>
          <h3 style={{ fontSize: "0.95rem" }}>All Legal &amp; Policy Pages</h3>
          <div className="pp-row-gap">
            {LEGAL_DOCS.map((item) => (
              <Link
                key={item.slug}
                href={`/legal/${item.slug}`}
                className={item.slug === doc.slug ? "pp-pill" : "pp-dim"}
              >
                {item.title}
              </Link>
            ))}
          </div>
          <div className="pp-row-gap" style={{ paddingTop: "0.6rem", borderTop: "1px solid var(--border)" }}>
            <span className="pp-dim">Follow Poppix AI:</span>
            {SMM_LINKS.map((smm) => (
              <a
                key={smm.name}
                href={smm.href}
                target="_blank"
                rel="noopener noreferrer"
                className="pp-dim"
                style={{ color: "var(--lime)" }}
              >
                {smm.name}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
