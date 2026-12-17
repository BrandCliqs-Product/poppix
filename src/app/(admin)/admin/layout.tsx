import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  FileVideo,
  Flag,
  LifeBuoy,
  ShieldCheck,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { getSessionContext } from "@/services/session";

async function AdminGate({ children }: { children: ReactNode }) {
  const { configured, profile } = await getSessionContext();

  if (configured && profile?.role !== "super_admin") {
    redirect("/feed");
  }

  return <>{children}</>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const links = [
    { href: "/admin", label: "Overview", icon: BarChart3 },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/moderation", label: "Moderation", icon: Flag },
    { href: "/admin/cms", label: "Content & Insights", icon: FileVideo },
    { href: "/admin/support", label: "POP Care & Inbox", icon: LifeBuoy },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", paddingBottom: "3rem" }}>
      <header
        style={{
          height: 64,
          borderBottom: "1px solid var(--border)",
          background: "rgba(18,18,17,0.92)",
        }}
      >
        <div className="container pp-between" style={{ height: "100%" }}>
          <div className="pp-row-gap">
            <BrandLogo />
            <span className="pp-pill">
              <ShieldCheck className="icon" /> Super Admin
            </span>
          </div>
          <Link
            href="/feed"
            className="btn btn-outline"
            style={{ fontSize: "0.84rem", padding: "0.45rem 0.85rem" }}
          >
            <ArrowLeft className="icon" /> Back to Pop Space
          </Link>
        </div>
      </header>

      <div className="pp-admin-grid">
        <aside className="pp-card" style={{ display: "grid", gap: "0.4rem", alignContent: "start" }}>
          {links.map((item) => {
            const NavIcon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="pp-row-gap"
                style={{
                  padding: "0.6rem 0.75rem",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "0.9rem",
                  fontWeight: 600,
                }}
              >
                <NavIcon className="icon" style={{ color: "var(--lime)" }} />
                {item.label}
              </Link>
            );
          })}
        </aside>

        <main style={{ display: "grid", gap: "1rem", minWidth: 0 }}>
          <Suspense fallback={<div className="pp-card pp-muted">Loading admin...</div>}>
            <AdminGate>{children}</AdminGate>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
