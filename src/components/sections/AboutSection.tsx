"use client";

import { useEffect, useState } from "react";
import { CREW_MEMBERS, STORY_COPY, WHY_ITEMS } from "@/data/about";
import { Icon } from "../ui/Icon";
import { TiltCard } from "../ui/TiltCard";

export function AboutSection() {
  const [vmMode, setVmMode] = useState<"vision" | "mission">("vision");

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.slice(1);
      if (hash === "vision" || hash === "mission") {
        setVmMode(hash);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  return (
    <section className="section" id="about">
      <div className="container">
        <header className="section-head reveal">
          <p className="eyebrow">About Poppix</p>
          <h2>
            The story behind <span className="lime-text">the pop.</span>
          </h2>
        </header>

        <div className="story">
          <div className="story-copy reveal" id="poppix-story">
            <h3>Poppix Story</h3>
            {STORY_COPY.paragraphs.map((p) => (
              <p key={p.slice(0, 20)}>{p}</p>
            ))}
            <p className="story-sign">
              {STORY_COPY.sign[0]}{" "}
              <span className="lime-text">{STORY_COPY.sign[1]}</span>
            </p>
          </div>

          <div className="vm reveal">
            <span id="vision" className="anchor" aria-hidden="true" />
            <span id="mission" className="anchor" aria-hidden="true" />

            <div
              className="vm-switch"
              role="tablist"
              aria-label="Vision and mission"
            >
              {(["vision", "mission"] as const).map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={vmMode === tab}
                  className={vmMode === tab ? "on" : ""}
                  onClick={() => setVmMode(tab)}
                >
                  {tab === "vision" ? "Vision" : "Mission"}
                </button>
              ))}
            </div>

            <div className={`vm-flip ${vmMode === "mission" ? "flipped" : ""}`}>
              <div className="vm-face front" aria-hidden={vmMode !== "vision"}>
                <span className="vm-label">Our vision</span>
                <p>{STORY_COPY.vision}</p>
              </div>
              <div className="vm-face back" aria-hidden={vmMode !== "mission"}>
                <span className="vm-label">Our mission</span>
                <p>{STORY_COPY.mission}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="why" id="why-poppix">
          <h3 className="reveal">Why Poppix?</h3>
          <div className="why-grid">
            {WHY_ITEMS.map((item, idx) => (
              <TiltCard
                key={item.title}
                className="why-card reveal"
                style={{ transitionDelay: `${idx * 70}ms` }}
              >
                <span className="why-num">0{idx + 1}</span>
                <h4>{item.title}</h4>
                <p>{item.text}</p>
              </TiltCard>
            ))}
          </div>
        </div>

        <div className="crew reveal" id="pop-crew">
          <div className="crew-copy">
            <h3>Pop Crew</h3>
            <p>
              Meet the people building Poppix AI. Crew profiles are on their
              way.
            </p>
          </div>
          <ul className="crew-grid">
            {CREW_MEMBERS.map((member) => (
              <li key={member.id} className="crew-card">
                <span className="crew-avatar">
                  <Icon name="users" />
                </span>
                <span className="crew-name">{member.name}</span>
                <span className="crew-role">{member.role}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
