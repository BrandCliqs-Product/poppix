"use client";

import { useLanding } from "@/context/LandingContext";
import { CARE_TOPICS } from "@/data/about";
import { Icon } from "../ui/Icon";

export function PopCarePreview() {
  const { prefillContact } = useLanding();

  return (
    <div className="pv-care">
      <div className="care-card">
        <span className="care-icon">
          <Icon name="heart" />
        </span>
        <p className="care-title">Hi there! How can we help?</p>
        <p className="care-sub">
          Pick a topic. We&apos;ll take you to the contact form with it filled
          in.
        </p>
        <div className="care-topics">
          {CARE_TOPICS.map((topic) => (
            <button
              key={topic}
              className="care-topic"
              onClick={() => prefillContact(topic)}
            >
              {topic} <Icon name="arrow" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
