"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { ROLES } from "@/data/landing";
import { toFriendlyError } from "@/lib/errors/errorMap";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { validateAvatarFile } from "@/lib/validators/media";
import type { Profile } from "@/types/app";
import { ProfileMediaBanner } from "./ProfileMediaBanner";

export function ProfileEditor({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name || "");
  const [username, setUsername] = useState(profile.username || "");
  const [headline, setHeadline] = useState(profile.headline || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [categories, setCategories] = useState<string[]>(ROLES.map((r) => r.name));
  const [marketingRole, setMarketingRole] = useState(
    profile.marketing_role || ROLES[0].name
  );

  useEffect(() => {
    const loadCategories = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { data } = await supabase
        .from("designation_categories")
        .select("name")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (data && data.length > 0) {
        setCategories(data.map((d: { name: string }) => d.name));
      }
    };
    loadCategories();
  }, []);
  const [interests, setInterests] = useState(
    (profile.marketing_interests || []).join(", ")
  );
  const [contactEmail, setContactEmail] = useState(profile.contact_email || "");
  const [websiteUrl, setWebsiteUrl] = useState(profile.website_url || "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || "");
  const [coverUrl, setCoverUrl] = useState(profile.cover_url || "");
  const [uploading, setUploading] = useState<"avatar" | "cover" | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const uploadMedia = async (
    e: ChangeEvent<HTMLInputElement>,
    kind: "avatar" | "cover"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSuccess(null);

    const validationErr = validateAvatarFile(file);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase credentials are not configured yet.");
      return;
    }

    setUploading(kind);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `${profile.id}/${kind}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });
      if (upErr) {
        setError(toFriendlyError(upErr, "Could not upload image."));
        return;
      }
      const url = supabase.storage.from("avatars").getPublicUrl(filePath)
        .data.publicUrl;
      if (kind === "avatar") setAvatarUrl(url);
      else setCoverUrl(url);
      await supabase
        .from("profiles")
        .update(kind === "avatar" ? { avatar_url: url } : { cover_url: url })
        .eq("id", profile.id);
      setSuccess(
        kind === "avatar" ? "Profile photo updated!" : "Cover banner updated!"
      );
      router.refresh();
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setUploading(null);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (fullName.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    const cleanUser = username.trim().toLowerCase();
    if (cleanUser && !/^[a-z0-9_]{3,30}$/.test(cleanUser)) {
      setError("Username must be 3–30 lowercase letters, numbers, or underscores.");
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase credentials are not configured yet.");
      return;
    }
    setSaving(true);
    try {
      const { error: updErr } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim(),
          username: cleanUser || null,
          headline: headline.trim(),
          bio: bio.trim(),
          marketing_role: marketingRole,
          marketing_interests: interests
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          contact_email: contactEmail.trim() || null,
          website_url: websiteUrl.trim() || null,
        })
        .eq("id", profile.id);
      if (updErr) {
        setError(toFriendlyError(updErr, "Could not save your profile."));
        return;
      }
      setSuccess("Profile saved successfully!");
      router.refresh();
    } catch (err) {
      setError(toFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pp-card" style={{ padding: 0, overflow: "hidden" }}>
      <ProfileMediaBanner
        fullName={fullName}
        marketingRole={marketingRole}
        avatarUrl={avatarUrl}
        coverUrl={coverUrl}
        uploading={uploading}
        onUpload={uploadMedia}
      />
      <div style={{ padding: "0 1.25rem 1.5rem" }}>
        <h1 style={{ fontSize: "1.15rem", marginBottom: "0.85rem" }}>Profile Details</h1>
        <ErrorBanner message={error} />
        <ErrorBanner message={success} type="success" />
        <form className="pp-form" onSubmit={handleSave}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
            <div className="pp-field">
              <label htmlFor="pf-name">Full Name</label>
              <input id="pf-name" className="pp-input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div className="pp-field">
              <label htmlFor="pf-user">Username</label>
              <input id="pf-user" className="pp-input" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
            <div className="pp-field">
              <label htmlFor="pf-role">Marketing Role</label>
              <select id="pf-role" className="pp-select" value={marketingRole} onChange={(e) => setMarketingRole(e.target.value)}>
                {categories.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>
            <div className="pp-field">
              <label htmlFor="pf-head">Headline</label>
              <input id="pf-head" className="pp-input" value={headline} onChange={(e) => setHeadline(e.target.value)} />
            </div>
          </div>
          <div className="pp-field">
            <label htmlFor="pf-bio">Bio</label>
            <textarea id="pf-bio" rows={3} className="pp-textarea" value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>
          <div className="pp-field">
            <label htmlFor="pf-int">Interests in Marketing (comma-separated)</label>
            <input id="pf-int" className="pp-input" value={interests} onChange={(e) => setInterests(e.target.value)} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
            <div className="pp-field">
              <label htmlFor="pf-email">Contact Email (Owner-editable)</label>
              <input id="pf-email" type="email" className="pp-input" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
            </div>
            <div className="pp-field">
              <label htmlFor="pf-web">Website / Portfolio</label>
              <input id="pf-web" type="url" className="pp-input" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} />
            </div>
          </div>
          <div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <Loader2 className="icon" /> : <Save className="icon" />}
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
