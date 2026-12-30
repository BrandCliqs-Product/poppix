"use client";

import { useEffect, useState } from "react";
import { useLanding } from "@/context/LandingContext";
import { FOOTER_COLUMNS, FOOTER_LEGAL_LINKS } from "@/data/about";
import { LINKS } from "@/data/landing";
import { LEGAL_SLUG_MAP } from "@/data/legal";
import { BrandLogo } from "../ui/BrandLogo";
import { PlaceholderLink } from "../ui/PlaceholderLink";
import { SocialIcons } from "../ui/SocialIcons";

const PLACEHOLDER_URLS: Record<string, string | null> = {
  "Sign Up": LINKS.signup,
  Login: LINKS.login,
  "Get the App": LINKS.getApp,
  Careers: LINKS.careers,
  ...LEGAL_SLUG_MAP,
};

export function Footer() {
  const { goToSpace } = useLanding();
  const [year, setYear] = useState(2026);

  useEffect(() => {
    const t = setTimeout(() => setYear(new Date().getFullYear()), 0);
    return () => clearTimeout(t);
  }, []);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <BrandLogo />
            <p>
              Marketing that pops.
              <br />
              <span className="lime-text">Where marketers pop.</span>
            </p>
            <SocialIcons size={16} />
          </div>

          {Object.entries(FOOTER_COLUMNS).map(([heading, items]) => (
            <nav key={heading} className="footer-col" aria-label={heading}>
              <h4>{heading}</h4>
              <ul>
                {items.map((item) => (
                  <li key={item.label}>
                    {item.href && <a href={item.href}>{item.label}</a>}
                    {item.space && (
                      <a
                        href={`#${item.space}`}
                        onClick={(e) => {
                          e.preventDefault();
                          goToSpace(item.space!);
                        }}
                      >
                        {item.label}
                      </a>
                    )}
                    {item.placeholder && (
                      <PlaceholderLink
                        href={PLACEHOLDER_URLS[item.placeholder]}
                        name={item.placeholder}
                      >
                        {item.label}
                      </PlaceholderLink>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="footer-bottom">
          <p>© {year} Poppix AI. All rights reserved.</p>
          <ul className="footer-mini">
            {FOOTER_LEGAL_LINKS.map((label) => (
              <li key={label}>
                <PlaceholderLink href={LEGAL_SLUG_MAP[label]} name={label}>
                  {label}
                </PlaceholderLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
