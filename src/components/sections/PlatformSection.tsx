"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
} from "react";
import { useLanding } from "@/context/LandingContext";
import { SPACES } from "@/data/landing";
import type { SpaceId } from "@/data/types";
import { ContentLabPreview } from "../platform/ContentLabPreview";
import { PopCarePreview } from "../platform/PopCarePreview";
import { PopInsightsPreview } from "../platform/PopInsightsPreview";
import { PopSpacePreview } from "../platform/PopSpacePreview";
import { SmmConnectPreview } from "../platform/SmmConnectPreview";
import { Icon } from "../ui/Icon";

const PREVIEW_MAP: Record<SpaceId, ComponentType> = {
  "pop-space": PopSpacePreview,
  "content-lab": ContentLabPreview,
  "pop-insights": PopInsightsPreview,
  "smm-connect": SmmConnectPreview,
  "pop-care": PopCarePreview,
};

const AUTOPLAY_MS = 8000;

export function PlatformSection() {
  const { activeSpace, setActiveSpace } = useLanding();
  const [autoplay, setAutoplay] = useState(true);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeIndex = SPACES.findIndex((s) => s.id === activeSpace);
  const currentSpace = SPACES[activeIndex];
  const PreviewComponent = PREVIEW_MAP[currentSpace.id];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!autoplay || !inView) return;
    const timer = setTimeout(
      () => setActiveSpace(SPACES[(activeIndex + 1) % SPACES.length].id),
      AUTOPLAY_MS
    );
    return () => clearTimeout(timer);
  }, [autoplay, inView, activeIndex, setActiveSpace]);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.slice(1) as SpaceId;
      if (SPACES.some((s) => s.id === hash)) {
        setAutoplay(false);
        setActiveSpace(hash);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [setActiveSpace]);

  const selectTab = (index: number, focus = false) => {
    setAutoplay(false);
    setActiveSpace(SPACES[index].id);
    if (focus) tabRefs.current[index]?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const len = SPACES.length;
    const offsets: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    };
    if (offsets[e.key]) {
      e.preventDefault();
      selectTab((activeIndex + offsets[e.key] + len) % len, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectTab(0, true);
    } else if (e.key === "End") {
      e.preventDefault();
      selectTab(len - 1, true);
    }
  };

  return (
    <section
      className="section section-dark"
      id="platform"
      ref={sectionRef}
    >
      {SPACES.map((space) => (
        <span
          key={space.id}
          id={space.id}
          className="anchor"
          aria-hidden="true"
        />
      ))}

      <div className="container">
        <header className="section-head reveal">
          <p className="eyebrow">Inside Poppix</p>
          <h2>
            Five spaces. <span className="lime-text">One place to pop.</span>
          </h2>
          <p>
            Everything on Poppix lives in five spaces. Pick one to take a look
            around.
          </p>
        </header>

        <div className="explorer reveal">
          <div
            className="space-tabs"
            role="tablist"
            aria-label="Poppix spaces"
            onKeyDown={handleKeyDown}
          >
            {SPACES.map((space, idx) => (
              <button
                key={space.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                role="tab"
                id={`tab-${space.id}`}
                aria-selected={idx === activeIndex}
                aria-controls="space-panel"
                tabIndex={idx === activeIndex ? 0 : -1}
                className={`space-tab ${
                  idx === activeIndex ? "active" : ""
                }`}
                onClick={() => selectTab(idx)}
              >
                <span className="space-tab-icon">
                  <Icon name={space.icon} />
                </span>
                <span className="space-tab-text">
                  <span className="space-tab-num">0{idx + 1}</span>
                  <span className="space-tab-name">{space.name}</span>
                </span>
                {idx === activeIndex && autoplay && inView && (
                  <span
                    key={`${space.id}-t`}
                    className="space-tab-timer"
                    style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                  />
                )}
              </button>
            ))}

            <button
              className="autoplay-toggle"
              onClick={() => setAutoplay((prev) => !prev)}
              aria-pressed={autoplay}
            >
              <Icon name={autoplay ? "pause" : "play"} />{" "}
              {autoplay ? "Pause tour" : "Play tour"}
            </button>
          </div>

          <div
            key={currentSpace.id}
            className="space-panel"
            role="tabpanel"
            id="space-panel"
            aria-labelledby={`tab-${currentSpace.id}`}
          >
            <div className="space-copy">
              <p className="feature-tag">{currentSpace.tag}</p>
              <h3>{currentSpace.name}</h3>
              <p className="space-text">{currentSpace.text}</p>
              {currentSpace.id === "pop-space" && (
                <ul className="check-list">
                  {currentSpace.points.map((point) => (
                    <li key={point}>
                      <Icon name="check" strokeWidth={2.2} />
                      {point}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-visual">
              <span className="preview-badge">Interactive preview</span>
              <PreviewComponent />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
