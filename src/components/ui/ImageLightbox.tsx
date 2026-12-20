"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

interface ImageLightboxProps {
  images: string[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (next: number) => void;
}

export function ImageLightbox({
  images,
  index,
  onClose,
  onChangeIndex,
}: ImageLightboxProps) {
  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && images.length > 1) {
        onChangeIndex((index + 1) % images.length);
      }
      if (e.key === "ArrowLeft" && images.length > 1) {
        onChangeIndex((index - 1 + images.length) % images.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, images.length, onClose, onChangeIndex]);

  if (index === null || !images[index]) return null;

  return (
    <div
      className="pp-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Zoomed image preview"
      onClick={onClose}
    >
      <button
        type="button"
        className="pp-lightbox-btn"
        style={{ top: "1.25rem", right: "1.25rem" }}
        aria-label="Close image preview"
        onClick={onClose}
      >
        <X className="icon" />
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            className="pp-lightbox-btn"
            style={{ left: "1.25rem", top: "50%", transform: "translateY(-50%)" }}
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((index - 1 + images.length) % images.length);
            }}
          >
            <ChevronLeft className="icon" />
          </button>
          <button
            type="button"
            className="pp-lightbox-btn"
            style={{ right: "1.25rem", top: "50%", transform: "translateY(-50%)" }}
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((index + 1) % images.length);
            }}
          >
            <ChevronRight className="icon" />
          </button>
        </>
      )}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={images[index]}
        alt={`Zoomed post attachment ${index + 1}`}
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}
