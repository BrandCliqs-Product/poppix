import Link from "next/link";
import { FileText, Settings, User } from "lucide-react";
import type { Profile } from "@/types/app";

export function LeftProfileRail({ profile }: { profile: Profile | null }) {
  const initials = (profile?.full_name || "P").slice(0, 1).toUpperCase();

  return (
    <aside className="pp-rail pp-left-rail">
      <div className="pp-card" style={{ padding: 0, overflow: "hidden" }}>
        <div
          className="pp-cover"
          style={
            profile?.cover_url
              ? { backgroundImage: `url(${profile.cover_url})` }
              : undefined
          }
        />
        <div style={{ padding: "0 1.1rem 1.1rem", marginTop: "-24px" }}>
          <div className="pp-avatar" style={{ width: 56, height: 56, fontSize: "1.2rem" }}>
            {profile?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                className="pp-avatar"
                style={{ width: "100%", height: "100%", border: "none" }}
              />
            ) : (
              initials
            )}
          </div>

          <Link
            href="/profile"
            style={{ display: "block", marginTop: "0.65rem", fontWeight: 700, fontSize: "1.02rem" }}
          >
            {profile?.full_name || "Poppix Member"}
          </Link>
          <p className="pp-muted" style={{ fontSize: "0.84rem", marginTop: "0.15rem" }}>
            {profile?.headline || profile?.marketing_role || "Marketing Ecosystem"}
          </p>
          {profile?.bio && (
            <p className="pp-dim" style={{ marginTop: "0.5rem", lineHeight: 1.45 }}>
              {profile.bio.slice(0, 100)}
              {profile.bio.length > 100 ? "…" : ""}
            </p>
          )}
        </div>

        <div
          style={{
            borderTop: "1px solid var(--border)",
            padding: "0.75rem 1.1rem",
            display: "grid",
            gap: "0.5rem",
          }}
        >
          <div className="pp-between">
            <span className="pp-dim">Profile views</span>
            <strong style={{ color: "var(--lime)", fontSize: "0.86rem" }}>
              {profile?.profile_views ?? 0}
            </strong>
          </div>
          <Link
            href="/my-posts"
            className="pp-row-gap pp-muted"
            style={{ fontSize: "0.85rem", fontWeight: 600 }}
          >
            <FileText className="icon" style={{ color: "var(--lime)" }} />
            My Posts
          </Link>
          <Link
            href="/profile"
            className="pp-row-gap pp-muted"
            style={{ fontSize: "0.85rem", fontWeight: 600 }}
          >
            <User className="icon" style={{ color: "var(--lime)" }} />
            Edit Profile
          </Link>
        </div>
      </div>

      <Link
        href="/settings"
        className="pp-card pp-card-hover pp-row-gap"
        style={{ fontSize: "0.88rem", fontWeight: 600 }}
      >
        <Settings className="icon" style={{ color: "var(--lime)" }} />
        Settings
      </Link>

      <Link
        href="/profile"
        className="pp-card pp-card-hover pp-row-gap"
        style={{ fontSize: "0.88rem", fontWeight: 600 }}
      >
        <User className="icon" style={{ color: "var(--lime)" }} />
        Me
      </Link>
    </aside>
  );
}
