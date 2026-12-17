export const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
] as const;

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_POST_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_POST_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export function validateAvatarFile(file: File): string | null {
  if (!IMAGE_MIME_TYPES.includes(file.type as (typeof IMAGE_MIME_TYPES)[number])) {
    return "Please choose a JPG, PNG, WebP, or GIF image.";
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return "Profile image must be 5 MB or smaller.";
  }
  return null;
}

export function validatePostMediaFile(
  file: File
): { ok: true; mediaType: "image" | "video" } | { ok: false; error: string } {
  if (IMAGE_MIME_TYPES.includes(file.type as (typeof IMAGE_MIME_TYPES)[number])) {
    if (file.size > MAX_POST_IMAGE_BYTES) {
      return { ok: false, error: "Post images must be 10 MB or smaller." };
    }
    return { ok: true, mediaType: "image" };
  }

  if (VIDEO_MIME_TYPES.includes(file.type as (typeof VIDEO_MIME_TYPES)[number])) {
    if (file.size > MAX_POST_VIDEO_BYTES) {
      return { ok: false, error: "Post videos must be 50 MB or smaller." };
    }
    return { ok: true, mediaType: "video" };
  }

  return {
    ok: false,
    error: "Unsupported file type. Please upload a JPG, PNG, WebP, GIF, MP4, or WebM file.",
  };
}
