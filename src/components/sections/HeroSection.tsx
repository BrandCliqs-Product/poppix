"use client";

import { useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { useLanding } from "@/context/LandingContext";
import {
  HERO_CHIP_CLASSES,
  HERO_COPY,
  LINKS,
  ROLES,
  SPACES,
} from "@/data/landing";
import { useTypewriter } from "@/hooks/useTypewriter";
import { BrandMark } from "../ui/BrandMark";
import { Icon } from "../ui/Icon";
import { PlaceholderLink } from "../ui/PlaceholderLink";

interface BurstPart {
  k: number;
  angle: number;
  dist: number;
  size: number;
}

interface Burst {
  id: number;
  parts: BurstPart[];
}

export function HeroSection() {
  const { goToSpace } = useLanding();
  const typedWord = useTypewriter(HERO_COPY.rotating);
  const visualRef = useRef<HTMLDivElement>(null);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [popCount, setPopCount] = useState(0);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    e.currentTarget.style.setProperty("--mx", x.toFixed(3));
    e.currentTarget.style.setProperty("--my", y.toFixed(3));
    e.currentTarget.style.setProperty("--sx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--sy", `${e.clientY - rect.top}px`);
  };

  const handlePop = () => {
    const id = Date.now();
    const parts: BurstPart[] = Array.from({ length: 14 }, (_, idx) => ({
      k: idx,
      angle: (360 / 14) * idx + Math.random() * 12,
      dist: 90 + Math.random() * 70,
      size: 6 + Math.random() * 8,
    }));
    setBursts((prev) => [...prev, { id, parts }]);
    setPopCount((c) => c + 1);
    setTimeout(
      () => setBursts((prev) => prev.filter((b) => b.id !== id)),
      900
    );
  };

  return (
    <section className="hero" id="home" onMouseMove={handleMouseMove}>
      <div className="hero-spot" aria-hidden="true" />
      <div className="hero-glow" aria-hidden="true" />

      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="pill reveal">{HERO_COPY.welcome}</p>
          <h1 className="hero-title reveal">
            {HERO_COPY.taglineA}
            <br />
            <span className="lime-text">{HERO_COPY.taglineB}</span>
          </h1>
          <p className="hero-lead reveal">
            {HERO_COPY.message} <strong>{HERO_COPY.ask}</strong>
          </p>
          <p className="hero-sub reveal">
            One home for <span className="type-word">{typedWord}</span>
            <span className="caret" aria-hidden="true" /> and everyone else in
            the marketing world, to connect, create and share.
          </p>
          <div className="hero-ctas reveal">
            <PlaceholderLink
              href={LINKS.signup}
              name="Sign Up"
              className="btn btn-primary btn-lg"
            >
              Join Poppix <Icon name="arrow" />
            </PlaceholderLink>
            <PlaceholderLink
              href={LINKS.getApp}
              name="Get the App"
              className="btn btn-outline btn-lg"
            >
              <Icon name="phone" /> Get the App
            </PlaceholderLink>
          </div>
          <a href="#who" className="hero-explore reveal">
            Explore Poppix <span aria-hidden="true">↓</span>
          </a>
        </div>

        <div className="hero-visual reveal" ref={visualRef}>
          <div className="orbit orbit-1" aria-hidden="true" />
          <div className="orbit orbit-2" aria-hidden="true" />

          <button
            className="hero-bubble"
            onClick={handlePop}
            aria-label="Pop the Poppix logo"
          >
            <BrandMark />
            <span className="pop-lines" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </button>

          {bursts.map((burst) => (
            <div key={burst.id} className="burst" aria-hidden="true">
              {burst.parts.map((part) => (
                <i
                  key={part.k}
                  style={
                    {
                      "--a": `${part.angle}deg`,
                      "--d": `${part.dist}px`,
                      "--s": `${part.size}px`,
                    } as CSSProperties
                  }
                />
              ))}
              <span className="burst-word">POP!</span>
            </div>
          ))}

          <p className="pop-hint" aria-live="polite">
            {popCount === 0
              ? "Tap the P to pop it"
              : `${popCount} pop${popCount > 1 ? "s" : ""}! You're ready.`}
          </p>

          {SPACES.map((space, idx) => (
            <button
              key={space.id}
              className={`float-chip ${HERO_CHIP_CLASSES[idx]}`}
              style={{ "--depth": (idx % 3) + 1 } as CSSProperties}
              onClick={() => goToSpace(space.id)}
              title={`Open ${space.name}`}
            >
              <Icon name={space.icon} />
              {space.name}
            </button>
          ))}
        </div>
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[...ROLES, ...ROLES].map((role, idx) => (
            <span key={idx}>{role.name}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
