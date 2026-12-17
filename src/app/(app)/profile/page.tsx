import { CareerSectionManager } from "@/components/profile/CareerSectionManager";
import { ProfileEditor } from "@/components/profile/ProfileEditor";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSessionContext } from "@/services/session";

export default async function MyProfilePage() {
  const { configured, profile } = await getSessionContext();

  if (!configured || !profile) {
    return (
      <div className="pp-card pp-empty">
        <h2>Profile</h2>
        <p className="pp-muted">
          Connect your Supabase credentials to create and edit your marketer
          profile.
        </p>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const [exp, edu, cert, skills, honors] = await Promise.all([
    supabase!.from("profile_experiences").select("*").eq("profile_id", profile.id),
    supabase!.from("profile_education").select("*").eq("profile_id", profile.id),
    supabase!.from("profile_certifications").select("*").eq("profile_id", profile.id),
    supabase!.from("profile_skills").select("*").eq("profile_id", profile.id),
    supabase!.from("profile_honors").select("*").eq("profile_id", profile.id),
  ]);

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <ProfileEditor profile={profile} />
      <CareerSectionManager
        profileId={profile.id}
        table="profile_experiences"
        heading="Experience"
        primaryLabel="Role / Title"
        secondaryLabel="Company / Agency"
        initialItems={exp.data || []}
        editable
      />
      <CareerSectionManager
        profileId={profile.id}
        table="profile_education"
        heading="Education"
        primaryLabel="School / University"
        secondaryLabel="Degree / Field"
        initialItems={edu.data || []}
        editable
      />
      <CareerSectionManager
        profileId={profile.id}
        table="profile_certifications"
        heading="Marketing Specialized Courses & Certificates"
        primaryLabel="Course or Certificate Name"
        secondaryLabel="Issuing Organization"
        initialItems={cert.data || []}
        editable
      />
      <CareerSectionManager
        profileId={profile.id}
        table="profile_skills"
        heading="Skills"
        primaryLabel="Skill (e.g. Meta Ads, SEO, Copywriting)"
        initialItems={skills.data || []}
        editable
      />
      <CareerSectionManager
        profileId={profile.id}
        table="profile_honors"
        heading="Honors & Awards"
        primaryLabel="Award Title"
        secondaryLabel="Issuer"
        initialItems={honors.data || []}
        editable
      />
    </div>
  );
}
