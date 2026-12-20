import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { ConnectionRecord } from "@/components/connect/ConnectClient";
import { CareerSectionManager } from "@/components/profile/CareerSectionManager";
import { ProfileConnectActions } from "@/components/profile/ProfileConnectActions";
import { ProfilePostsList } from "@/components/profile/ProfilePostsList";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSessionContext } from "@/services/session";
import type { PostItem } from "@/types/app";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function PublicProfileContent({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username: rawParam } = await params;
  const identifier = decodeURIComponent(rawParam).trim();
  const { userId } = await getSessionContext();
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return (
      <div className="pp-card pp-empty">
        <p className="pp-muted">Supabase credentials are not configured yet.</p>
      </div>
    );
  }

  const profileQuery = supabase.from("profiles").select("*");
  const { data: profile } = await (UUID_RE.test(identifier)
    ? profileQuery.eq("id", identifier)
    : profileQuery.eq("username", identifier)
  ).maybeSingle();

  if (!profile) notFound();

  const [exp, edu, cert, skills, honors, postsRes, likesRes, connRes] =
    await Promise.all([
      supabase.from("profile_experiences").select("*").eq("profile_id", profile.id),
      supabase.from("profile_education").select("*").eq("profile_id", profile.id),
      supabase.from("profile_certifications").select("*").eq("profile_id", profile.id),
      supabase.from("profile_skills").select("*").eq("profile_id", profile.id),
      supabase.from("profile_honors").select("*").eq("profile_id", profile.id),
      supabase
        .from("posts")
        .select(
          "*, author:profiles!posts_author_id_fkey(id, username, full_name, headline, avatar_url)"
        )
        .eq("author_id", profile.id)
        .eq("is_hidden", false)
        .order("created_at", { ascending: false })
        .limit(30),
      userId
        ? supabase.from("post_likes").select("post_id").eq("user_id", userId)
        : Promise.resolve({ data: [] }),
      userId && userId !== profile.id
        ? supabase
            .from("connections")
            .select("*")
            .or(
              `and(requester_id.eq.${userId},addressee_id.eq.${profile.id}),and(requester_id.eq.${profile.id},addressee_id.eq.${userId})`
            )
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

  const likedSet = new Set((likesRes.data || []).map((l) => l.post_id));
  const posts: PostItem[] = ((postsRes.data as PostItem[]) || []).map((p) => ({
    ...p,
    liked_by_me: likedSet.has(p.id),
  }));

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div className="pp-card" style={{ padding: 0, overflow: "hidden" }}>
        <div
          className="pp-cover pp-cover-lg"
          style={
            profile.cover_url
              ? { backgroundImage: `url(${profile.cover_url})` }
              : undefined
          }
        />
        <div style={{ padding: "0 1.25rem 1.5rem", marginTop: "-42px" }}>
          <div className="pp-avatar pp-avatar-lg">
            {profile.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              (profile.full_name || "P").slice(0, 1).toUpperCase()
            )}
          </div>
          <div className="pp-between" style={{ marginTop: "0.75rem", flexWrap: "wrap" }}>
            <div>
              <h1 style={{ fontSize: "1.45rem" }}>{profile.full_name}</h1>
              <p className="pp-muted">{profile.headline || profile.marketing_role}</p>
            </div>
            {profile.marketing_role && (
              <span className="pp-pill">{profile.marketing_role}</span>
            )}
          </div>
          {profile.bio && (
            <p style={{ marginTop: "0.75rem", fontSize: "0.94rem" }}>
              {profile.bio}
            </p>
          )}
          {userId && (
            <ProfileConnectActions
              currentUserId={userId}
              targetUserId={profile.id}
              initialConnection={(connRes.data as ConnectionRecord) || null}
            />
          )}
        </div>
      </div>

      {userId && (
        <ProfilePostsList
          initialPosts={posts}
          currentUserId={userId}
          authorName={profile.full_name || "this marketer"}
        />
      )}

      <CareerSectionManager
        profileId={profile.id}
        table="profile_experiences"
        heading="Experience"
        primaryLabel="Role"
        initialItems={exp.data || []}
        editable={false}
      />
      <CareerSectionManager
        profileId={profile.id}
        table="profile_education"
        heading="Education"
        primaryLabel="School"
        initialItems={edu.data || []}
        editable={false}
      />
      <CareerSectionManager
        profileId={profile.id}
        table="profile_certifications"
        heading="Marketing Specialized Courses & Certificates"
        primaryLabel="Certificate"
        initialItems={cert.data || []}
        editable={false}
      />
      <CareerSectionManager
        profileId={profile.id}
        table="profile_skills"
        heading="Skills"
        primaryLabel="Skill"
        initialItems={skills.data || []}
        editable={false}
      />
      <CareerSectionManager
        profileId={profile.id}
        table="profile_honors"
        heading="Honors & Awards"
        primaryLabel="Award"
        initialItems={honors.data || []}
        editable={false}
      />
    </div>
  );
}

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  return (
    <Suspense fallback={<div className="pp-card pp-muted">Loading profile...</div>}>
      <PublicProfileContent params={params} />
    </Suspense>
  );
}
