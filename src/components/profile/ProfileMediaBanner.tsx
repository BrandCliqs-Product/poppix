"use client";

import type { ChangeEvent } from "react";
import { Camera, Loader2 } from "lucide-react";

interface ProfileMediaBannerProps {
  fullName: string;
  marketingRole: string;
  avatarUrl: string;
  coverUrl: string;
  uploading: "avatar" | "cover" | null;
  onUpload: (e: ChangeEvent<HTMLInputElement>, kind: "avatar" | "cover") => void;
}

export function ProfileMediaBanner({
  fullName,
  marketingRole,
  avatarUrl,
  coverUrl,
  uploading,
  onUpload,
}: ProfileMediaBannerProps) {
  return (
    <>
      <div
        className="pp-cover pp-cover-lg"
        style={{
          position: "relative",
          backgroundImage: coverUrl ? `url(${coverUrl})` : undefined,
        }}
      >
        <label
          className="btn btn-dark"
          style={{
            position: "absolute",
            right: "1rem",
            bottom: "1rem",
            fontSize: "0.78rem",
            padding: "0.4rem 0.75rem",
            cursor: "pointer",
          }}
        >
          {uploading === "cover" ? (
            <Loader2 className="icon" />
          ) : (
            <Camera className="icon" />
          )}
          {uploading === "cover" ? "Uploading..." : "Change Cover"}
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => onUpload(e, "cover")}
          />
        </label>
      </div>

      <div
        style={{ padding: "0 1.25rem", marginTop: "-42px", marginBottom: "1rem" }}
        className="pp-between"
      >
        <div style={{ position: "relative" }}>
          <div className="pp-avatar pp-avatar-lg">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={fullName}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              (fullName || "P").slice(0, 1).toUpperCase()
            )}
          </div>
          <label
            style={{
              position: "absolute",
              right: 0,
              bottom: 0,
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: "var(--lime)",
              color: "#111",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
            title="Upload profile photo"
          >
            <Camera style={{ width: 14, height: 14 }} />
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => onUpload(e, "avatar")}
            />
          </label>
        </div>
        <span className="pp-pill">{marketingRole}</span>
      </div>
    </>
  );
}
