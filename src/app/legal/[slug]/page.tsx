import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { getLegalDoc, LEGAL_DOCS } from "@/data/legal";
import { SMM_LINKS } from "@/data/smm";

export function generateStaticParams() {
  return LEGAL_DOCS.map((doc) => ({ slug: doc.slug }));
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
          <Link href="/" className="btn btn-outline">
            <ArrowLeft className="icon" /> Back to Home
          </Link>
        </div>

        <article className="pp-card" style={{ padding: "2rem", display: "grid", gap: "1.25rem" }}>
          <div>
            <p className="pp-dim">Last updated: {doc.updated}</p>
            <h1 style={{ fontSize: "2rem", marginTop: "0.35rem" }}>{doc.title}</h1>
            <p className="pp-muted" style={{ marginTop: "0.5rem" }}>{doc.summary}</p>
          </div>

          {doc.sections.map((sec) => (
            <section key={sec.heading} style={{ display: "grid", gap: "0.4rem" }}>
              <h2 style={{ fontSize: "1.15rem", color: "var(--lime)" }}>{sec.heading}</h2>
              <p className="pp-muted" style={{ lineHeight: 1.7 }}>{sec.body}</p>
            </section>
          ))}
        </article>

        <div className="pp-card" style={{ display: "grid", gap: "0.85rem" }}>
          <h3 style={{ fontSize: "0.95rem" }}>All Legal & Policy Pages</h3>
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
