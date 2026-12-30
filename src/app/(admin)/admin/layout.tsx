import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  FileText,
  FileVideo,
  Flag,
  LifeBuoy,
  ShieldCheck,
  Tags,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { getSessionContext } from "@/services/session";

async function AdminGate({ children }: { children: ReactNode }) {
  const { configured, profile } = await getSessionContext();
  const isAdmin =
    profile?.role === "super_admin" || profile?.role === "sub_admin";

  if (configured && !isAdmin) {
    redirect("/feed");
  }

  return <>{children}</>;
}

async function AdminSidebar() {
  const { profile } = await getSessionContext();
  const isSuperAdmin = profile?.role === "super_admin";

  const links = [
    { href: "/admin", label: "Overview", icon: BarChart3, superOnly: false },
    { href: "/admin/users", label: "Users", icon: Users, superOnly: true },
    { href: "/admin/categories", label: "Categories", icon: Tags, superOnly: true },
    { href: "/admin/content-lab", label: "Content Lab", icon: FileVideo, superOnly: false },
    { href: "/admin/cms", label: "Insights CMS", icon: FileText, superOnly: false },
    { href: "/admin/moderation", label: "Moderation", icon: Flag, superOnly: true },
    { href: "/admin/support", label: "POP Care & Inbox", icon: LifeBuoy, superOnly: false },
  ].filter((item) => !item.superOnly || isSuperAdmin);

  return (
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
  );
}

async function AdminRoleBadge() {
  const { profile } = await getSessionContext();
  return (
    <span className="pp-pill">
      <ShieldCheck className="icon" />
      {profile?.role === "sub_admin" ? "Sub Admin" : "Super Admin"}
    </span>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", paddingBottom: "3rem" }}>
      <header
        className="pp-admin-header"
        style={{
          height: 64,
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="container pp-between" style={{ height: "100%" }}>
          <div className="pp-row-gap">
            <BrandLogo />
            <Suspense fallback={<span className="pp-pill">Admin</span>}>
              <AdminRoleBadge />
            </Suspense>
          </div>
          <div className="pp-row-gap">
            <Link
              href="/feed"
              className="btn btn-outline"
              style={{ fontSize: "0.84rem", padding: "0.45rem 0.85rem" }}
            >
              <ArrowLeft className="icon" /> Back to Pop Space
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="pp-admin-grid">
        <Suspense fallback={<aside className="pp-card pp-muted">Loading menu...</aside>}>
          <AdminSidebar />
        </Suspense>

        <main style={{ display: "grid", gap: "1rem", minWidth: 0 }}>
          <Suspense fallback={<div className="pp-card pp-muted">Loading admin...</div>}>
            <AdminGate>{children}</AdminGate>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
