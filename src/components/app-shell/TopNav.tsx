"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Lightbulb,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  User,
  Users,
  Video,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { Profile } from "@/types/app";

interface TopNavProps {
  profile: Profile | null;
  unreadMessages: number;
  pendingRequests: number;
}

export function TopNav({
  profile,
  unreadMessages,
  pendingRequests,
}: TopNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`/connect?q=${encodeURIComponent(q)}`);
  };

  const navItems = [
    { href: "/feed", label: "Pop Space", icon: Home },
    {
      href: "/connect",
      label: "Pop Connect",
      icon: Users,
      badge: pendingRequests > 0 ? pendingRequests : undefined,
    },
    {
      href: "/chat",
      label: "Chat",
      icon: MessageSquare,
      badge: unreadMessages > 0 ? unreadMessages : undefined,
    },
    { href: "/content-lab", label: "Content Lab", icon: Video },
    { href: "/insights", label: "Insights", icon: Lightbulb },
  ];

  return (
    <>
      <header className="pp-topnav">
        <div className="pp-topnav-inner">
          <div className="pp-row-gap" style={{ gap: "1rem", flex: 1 }}>
            <BrandLogo />
            <form className="pp-search" onSubmit={handleSearch}>
              <Search />
              <input
                type="search"
                placeholder="Search marketers..."
                aria-label="Search marketers"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </form>
          </div>

          <nav className="pp-nav-tabs" aria-label="App navigation">
            {navItems.map((item) => {
              const NavIcon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`pp-nav-tab ${active ? "active" : ""}`}
                >
                  <NavIcon />
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="pp-badge">{item.badge}</span>
                  ) : null}
                </Link>
              );
            })}

            <Link
              href="/profile"
              className={`pp-nav-tab ${
                pathname.startsWith("/profile") ? "active" : ""
              }`}
            >
              <User />
              <span>Me</span>
            </Link>

            <Link
              href="/settings"
              className={`pp-nav-tab ${
                pathname.startsWith("/settings") ? "active" : ""
              }`}
            >
              <Settings />
              <span>Settings</span>
            </Link>

            {profile?.role === "super_admin" && (
              <Link
                href="/admin"
                className={`pp-nav-tab ${
                  pathname.startsWith("/admin") ? "active" : ""
                }`}
              >
                <ShieldCheck />
                <span>Admin</span>
              </Link>
            )}
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <nav className="pp-mobile-bar" aria-label="Mobile navigation">
        {[
          { href: "/feed", label: "Feed", icon: Home },
          { href: "/connect", label: "Connect", icon: Users, badge: pendingRequests },
          { href: "/chat", label: "Chat", icon: MessageSquare, badge: unreadMessages },
          { href: "/content-lab", label: "Lab", icon: Video },
          { href: "/profile", label: "Me", icon: User },
        ].map((item) => {
          const MobileIcon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`pp-nav-tab ${active ? "active" : ""}`}
            >
              <MobileIcon />
              <span>{item.label}</span>
              {item.badge ? <span className="pp-badge">{item.badge}</span> : null}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
