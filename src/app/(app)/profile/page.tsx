import { ProfileEditor } from "@/components/profile/ProfileEditor";
import {
  ProofOfWorkSection,
  type ProofOfWorkItem,
} from "@/components/profile/ProofOfWorkSection";
import {
  SkillBadgesSection,
  type SkillBadgeItem,
} from "@/components/profile/SkillBadgesSection";
import {
  ToolStackSection,
  type ToolStackItem,
} from "@/components/profile/ToolStackSection";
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
  const [powRes, skillsRes, toolsRes] = await Promise.all([
    supabase!
      .from("profile_proof_of_work")
      .select("*")
      .eq("profile_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase!
      .from("profile_skill_badges")
      .select("*")
      .eq("profile_id", profile.id)
      .order("endorsements_count", { ascending: false }),
    supabase!
      .from("profile_tool_stack")
      .select("*")
      .eq("profile_id", profile.id)
      .order("created_at", { ascending: true }),
  ]);

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <ProfileEditor profile={profile} />
      <ProofOfWorkSection
        profileId={profile.id}
        initialItems={(powRes.data as ProofOfWorkItem[]) || []}
        editable
      />
      <SkillBadgesSection
        profileId={profile.id}
        currentUserId={profile.id}
        initialItems={(skillsRes.data as SkillBadgeItem[]) || []}
        editable
      />
      <ToolStackSection
        profileId={profile.id}
        initialItems={(toolsRes.data as ToolStackItem[]) || []}
        editable
      />
    </div>
  );
}
