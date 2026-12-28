import Link from "next/link";
import { ArrowDown, ArrowLeft, Briefcase, Sparkles } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default function CareersPage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <header
        className="pp-admin-header"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          height: 68,
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="container pp-between" style={{ height: "100%" }}>
          <BrandLogo />
          <div className="pp-row-gap">
            <Link
              href="/"
              className="btn btn-outline"
              style={{ fontSize: "0.86rem", padding: "0.45rem 0.9rem" }}
            >
              <ArrowLeft className="icon" /> Back to Home
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingBlock: "4rem 5rem", display: "grid", gap: "3.5rem" }}>
        <section style={{ maxWidth: 720, display: "grid", gap: "1.1rem" }}>
          <p className="eyebrow">Careers at Poppix AI</p>
          <h1 style={{ fontSize: "var(--fs-hero)" }}>
            Build the home where <span className="lime-text">marketers pop.</span>
          </h1>
          <p className="pp-muted" style={{ fontSize: "1.08rem", lineHeight: 1.7 }}>
            We&apos;re building a free, dedicated community platform for marketers,
            creators, influencers, agencies, and brand builders around the world.
          </p>
          <div className="pp-row-gap" style={{ marginTop: "0.4rem" }}>
            <a href="#open-roles" className="btn btn-primary btn-lg">
              See Open Roles <ArrowDown className="icon" />
            </a>
            <Link href="/#contact" className="btn btn-outline btn-lg">
              Contact Us
            </Link>
          </div>
        </section>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "1rem",
          }}
        >
          {[
            {
              title: "Creator-first mindset",
              text: "We build tools and spaces for people who live and breathe campaigns, content, and growth.",
            },
            {
              title: "High ownership",
              text: "Small, focused team where every design, product, and engineering decision ships directly to members.",
            },
            {
              title: "Remote-friendly",
              text: "Work asynchronously with builders who value clarity, speed, and craft.",
            },
          ].map((perk) => (
            <div key={perk.title} className="pp-card" style={{ display: "grid", gap: "0.45rem" }}>
              <Sparkles className="icon" style={{ color: "var(--lime)" }} />
              <h2 style={{ fontSize: "1.05rem" }}>{perk.title}</h2>
              <p className="pp-muted" style={{ fontSize: "0.9rem" }}>
                {perk.text}
              </p>
            </div>
          ))}
        </section>

        <section
          id="open-roles"
          className="pp-card pp-empty"
          style={{ padding: "3.5rem 1.5rem", scrollMarginTop: "90px" }}
        >
          <Briefcase className="icon pp-empty-icon" />
          <h2 style={{ fontSize: "1.5rem" }}>Open Roles</h2>
          <p className="pp-muted" style={{ maxWidth: 460 }}>
            No openings now. Check back soon or reach out via our contact form
            if you&apos;d like to introduce yourself.
          </p>
          <Link href="/#contact" className="btn btn-outline">
            Say hello
          </Link>
        </section>
      </main>
    </div>
  );
}
