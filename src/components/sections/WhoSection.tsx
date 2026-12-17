"use client";

import { useState } from "react";
import { useLanding } from "@/context/LandingContext";
import { LINKS, ROLES } from "@/data/landing";
import { Icon } from "../ui/Icon";
import { PlaceholderLink } from "../ui/PlaceholderLink";

export function WhoSection() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { goToSpace } = useLanding();
  const activeRole = ROLES.find((r) => r.id === selectedId);

  return (
    <section className="section" id="who">
      <div className="container">
        <header className="section-head reveal">
          <p className="eyebrow">Who is it for?</p>
          <h2>
            If you work in marketing,{" "}
            <span className="lime-text">you belong here.</span>
          </h2>
          <p>
            Poppix AI is built for the entire marketing ecosystem.{" "}
            <strong className="lime-text">Tap the one that&apos;s you.</strong>
          </p>
        </header>

        <ul className="role-grid" role="list">
          {ROLES.map((role, idx) => (
            <li
              key={role.id}
              className="reveal"
              style={{ transitionDelay: `${idx * 50}ms` }}
            >
              <button
                className={`role-card ${
                  selectedId === role.id ? "selected" : ""
                } ${selectedId && selectedId !== role.id ? "dimmed" : ""}`}
                aria-pressed={selectedId === role.id}
                onClick={() =>
                  setSelectedId((prev) => (prev === role.id ? null : role.id))
                }
              >
                <span className="role-icon">
                  <Icon name={role.icon} />
                </span>
                <span className="role-name">{role.name}</span>
                <span className="role-line">{role.line}</span>
                <span className="role-tick" aria-hidden="true">
                  <Icon name="check" strokeWidth={2.4} />
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div
          className={`role-panel ${activeRole ? "show" : ""}`}
          aria-live="polite"
        >
          {activeRole && (
            <div key={activeRole.id} className="role-panel-inner">
              <span className="role-panel-icon">
                <Icon name={activeRole.icon} />
              </span>
              <div className="role-panel-copy">
                <p className="role-panel-title">
                  Welcome, {activeRole.name}! 🎉
                </p>
                <p>
                  There&apos;s a seat saved for you on Poppix. Build your
                  profile, meet people who do what you do, and share your work.
                </p>
              </div>
              <div className="role-panel-actions">
                <PlaceholderLink
                  href={LINKS.signup}
                  name="Sign Up"
                  className="btn btn-primary"
                >
                  Join Poppix <Icon name="arrow" />
                </PlaceholderLink>
                <button
                  className="btn btn-outline"
                  onClick={() => goToSpace("pop-space")}
                >
                  See the platform
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
