"use client";

import { useEffect, useState, type MouseEvent } from "react";
import type { IconName } from "@/data/types";
import { BrandMark } from "../ui/BrandMark";
import { Icon } from "../ui/Icon";

const FORMATS: { id: "image" | "video" | "gif"; label: string; icon: IconName | null }[] = [
  { id: "image", label: "Images", icon: "image" },
  { id: "video", label: "Videos", icon: "play" },
  { id: "gif", label: "GIFs", icon: null },
];

const ART_SLIDES = ["art-1", "art-2", "art-3"];

function ImageStage() {
  const [slide, setSlide] = useState(0);
  return (
    <div className="lab-stage lab-image">
      <div
        className="lab-carousel"
        style={{ transform: `translateX(-${slide * 100}%)` }}
      >
        {ART_SLIDES.map((cls) => (
          <div key={cls} className={`lab-art ${cls}`}>
            <span />
            <span />
            <span />
          </div>
        ))}
      </div>
      <button
        className="lab-nav prev"
        onClick={() => setSlide((slide + ART_SLIDES.length - 1) % ART_SLIDES.length)}
        aria-label="Previous image"
      >
        ‹
      </button>
      <button
        className="lab-nav next"
        onClick={() => setSlide((slide + 1) % ART_SLIDES.length)}
        aria-label="Next image"
      >
        ›
      </button>
      <div className="lab-dots">
        {ART_SLIDES.map((cls, idx) => (
          <button
            key={cls}
            className={idx === slide ? "on" : ""}
            onClick={() => setSlide(idx)}
            aria-label={`Image ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

function VideoStage() {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const duration = 15;

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(
      () => setTime((t) => (t + 0.1 >= duration ? 0 : t + 0.1)),
      100
    );
    return () => clearInterval(id);
  }, [playing]);

  const fmt = (sec: number) => `0:${String(Math.floor(sec)).padStart(2, "0")}`;

  const seek = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTime(((e.clientX - rect.left) / rect.width) * duration);
  };

  return (
    <div className={`lab-stage lab-video ${playing ? "playing" : ""}`}>
      <div className="lab-video-scene">
        <span className="sun" />
        <span className="hill h1" />
        <span className="hill h2" />
      </div>
      <button
        className="lab-play"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? "Pause" : "Play"}
      >
        <Icon name={playing ? "pause" : "play"} strokeWidth={2.4} />
      </button>
      <div className="lab-bar">
        <span>{fmt(time)}</span>
        <div className="lab-track" onClick={seek}>
          <i style={{ width: `${(time / duration) * 100}%` }} />
        </div>
        <span>{fmt(duration)}</span>
      </div>
    </div>
  );
}

function GifStage() {
  const [paused, setPaused] = useState(false);
  return (
    <button
      className={`lab-stage lab-gif ${paused ? "paused" : ""}`}
      onClick={() => setPaused((p) => !p)}
      aria-label={paused ? "Play GIF" : "Pause GIF"}
    >
      <span className="gif-badge">GIF</span>
      <span className="gif-hop">
        <BrandMark />
      </span>
      <span className="gif-shadow" />
      <span className="gif-hint">
        {paused ? "Tap to play" : "Tap to pause"}
      </span>
    </button>
  );
}

export function ContentLabPreview() {
  const [format, setFormat] = useState<"image" | "video" | "gif">("image");

  return (
    <div className="pv-lab">
      <div className="lab-switch" role="radiogroup" aria-label="Content format">
        {FORMATS.map((f) => (
          <button
            key={f.id}
            role="radio"
            aria-checked={format === f.id}
            className={format === f.id ? "on" : ""}
            onClick={() => setFormat(f.id)}
          >
            {f.icon ? (
              <Icon name={f.icon} />
            ) : (
              <b className="gif-mini">GIF</b>
            )}
            {f.label}
          </button>
        ))}
        <span
          className="lab-switch-pill"
          style={{
            transform: `translateX(${
              FORMATS.findIndex((f) => f.id === format) * 100
            }%)`,
          }}
        />
      </div>

      <div key={format} className="lab-frame">
        {format === "image" && <ImageStage />}
        {format === "video" && <VideoStage />}
        {format === "gif" && <GifStage />}
      </div>
    </div>
  );
}
