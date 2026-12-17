import { Video } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ContentLabItem } from "@/types/app";

export default async function ContentLabPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase
        .from("content_lab_items")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false })
    : { data: [] };

  const items = (data as ContentLabItem[]) || [];

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div className="pp-card">
        <h1 style={{ fontSize: "1.3rem", display: "flex", alignItems: "center", gap: "0.45rem" }}>
          <Video className="icon" style={{ color: "var(--lime)" }} />
          Content Lab
        </h1>
        <p className="pp-muted">
          AI marketing videos &amp; creative inspiration curated by the Poppix
          team.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="pp-card pp-empty">
          <Video className="icon pp-empty-icon" />
          <h3>Content Lab is warming up</h3>
          <p className="pp-muted">
            Curated AI marketing videos and creative assets added by Super
            Admins will appear here.
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {items.map((item) => (
            <article key={item.id} className="pp-card" style={{ display: "grid", gap: "0.75rem" }}>
              <div className="pp-between">
                <h2 style={{ fontSize: "1.05rem" }}>{item.title}</h2>
                <span className="pp-pill">{item.category}</span>
              </div>
              {item.description && (
                <p className="pp-muted">{item.description}</p>
              )}
              <div className="pp-media-preview">
                {item.media_type === "video" ? (
                  <video src={item.media_url} controls poster={item.thumbnail_url || undefined} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.media_url} alt={item.title} />
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
