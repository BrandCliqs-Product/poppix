import { notFound } from "next/navigation";
import { CareerSectionManager } from "@/components/profile/CareerSectionManager";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return (
      <div className="pp-card pp-empty">
        <p className="pp-muted">Supabase credentials are not configured yet.</p>
      </div>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .or(`username.eq.${username},id.eq.${username}`)
    .single();

  if (!profile) notFound();

  const [exp, edu, cert, skills, honors] = await Promise.all([
    supabase.from("profile_experiences").select("*").eq("profile_id", profile.id),
    supabase.from("profile_education").select("*").eq("profile_id", profile.id),
    supabase.from("profile_certifications").select("*").eq("profile_id", profile.id),
    supabase.from("profile_skills").select("*").eq("profile_id", profile.id),
    supabase.from("profile_honors").select("*").eq("profile_id", profile.id),
  ]);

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
          <h1 style={{ fontSize: "1.45rem", marginTop: "0.75rem" }}>
            {profile.full_name}
          </h1>
          <p className="pp-muted">{profile.headline || profile.marketing_role}</p>
          {profile.bio && (
            <p style={{ marginTop: "0.75rem", fontSize: "0.94rem" }}>
              {profile.bio}
            </p>
          )}
        </div>
      </div>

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
