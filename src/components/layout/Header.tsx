"use client";

import { useEffect, useState } from "react";
import { LINKS, NAV_ITEMS } from "@/data/landing";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import { BrandLogo } from "../ui/BrandLogo";
import { Icon } from "../ui/Icon";
import { PlaceholderLink } from "../ui/PlaceholderLink";
import { ThemeToggle } from "../ui/ThemeToggle";

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { y } = useScrollProgress();
  const activeSection = useActiveSection(SECTION_IDS);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const mq = window.matchMedia("(min-width: 961px)");
    const onMedia = (e: MediaQueryListEvent) => {
      if (e.matches) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    mq.addEventListener("change", onMedia);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      mq.removeEventListener("change", onMedia);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`site-header ${y > 10 ? "scrolled" : ""} ${
        menuOpen ? "menu-open" : ""
      }`}
    >
      <div className="container header-inner">
        <BrandLogo onClick={closeMenu} />

        <nav
          className={`main-nav ${menuOpen ? "open" : ""}`}
          id="main-nav"
          aria-label="Main"
        >
          <ul className="nav-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={activeSection === item.id ? "active" : ""}
                  onClick={closeMenu}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="nav-actions">
            <PlaceholderLink
              href={LINKS.getApp}
              name="Get the App"
              className="nav-app"
              onClick={closeMenu}
            >
              <Icon name="phone" />
              Get the App
            </PlaceholderLink>
            <PlaceholderLink
              href={LINKS.login}
              name="Login"
              className="btn btn-ghost"
              onClick={closeMenu}
            >
              Login
            </PlaceholderLink>
            <PlaceholderLink
              href={LINKS.signup}
              name="Sign Up"
              className="btn btn-primary"
              onClick={closeMenu}
            >
              Sign Up
            </PlaceholderLink>
            <ThemeToggle />
          </div>
        </nav>

        <button
          className="nav-toggle"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
