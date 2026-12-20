"use client";

import { useState } from "react";
import { ImageLightbox } from "@/components/ui/ImageLightbox";

interface PostMediaGalleryProps {
  mediaUrl: string | null;
  mediaUrls?: string[];
  mediaType: "image" | "video" | null;
}

export function PostMediaGallery({
  mediaUrl,
  mediaUrls,
  mediaType,
}: PostMediaGalleryProps) {
  const [zoomIndex, setZoomIndex] = useState<number | null>(null);

  if (mediaType === "video" && mediaUrl) {
    return (
      <div className="pp-media-preview">
        <video src={mediaUrl} controls />
      </div>
    );
  }

  const images =
    mediaUrls && mediaUrls.length > 0
      ? mediaUrls
      : mediaUrl
        ? [mediaUrl]
        : [];

  if (images.length === 0) return null;

  const colsClass =
    images.length === 1 ? "cols-1" : images.length === 2 ? "cols-2" : "cols-3";

  return (
    <>
      <div className={`pp-img-grid ${colsClass}`}>
        {images.map((src, idx) => (
          <button
            key={`${src}-${idx}`}
            type="button"
            className="pp-img-tile"
            onClick={() => setZoomIndex(idx)}
            aria-label={`Zoom image ${idx + 1}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Post attachment ${idx + 1}`} />
          </button>
        ))}
      </div>

      <ImageLightbox
        images={images}
        index={zoomIndex}
        onClose={() => setZoomIndex(null)}
        onChangeIndex={setZoomIndex}
      />
    </>
  );
}
