interface ErrorLike {
  code?: string;
  message?: string;
  status?: number;
}

const AUTH_MESSAGES: Record<string, string> = {
  invalid_credentials: "Incorrect email or password. Please check and try again.",
  email_not_confirmed:
    "Please verify your email address first. Check your inbox for the confirmation link.",
  user_already_exists:
    "An account with this email already exists. Try logging in instead.",
  weak_password:
    "Please choose a stronger password (at least 8 characters with letters and numbers).",
  over_request_rate_limit:
    "Too many attempts right now. Please wait a moment and try again.",
  over_email_send_rate_limit:
    "Too many emails sent recently. Please wait a few minutes before requesting another.",
  same_password: "Your new password must be different from your current password.",
  session_expired: "Your session has expired. Please sign in again.",
};

const PG_MESSAGES: Record<string, string> = {
  "23505": "That value is already taken. Please try a different one.",
  "23503": "The referenced item could not be found or was removed.",
  "23514": "One of the fields does not meet the required format.",
  "42501": "You don't have permission to perform this action.",
};

export function toFriendlyError(
  err: unknown,
  fallback = "Something went wrong. Please try again in a moment."
): string {
  if (!err) return fallback;

  if (typeof err === "string") {
    const lower = err.toLowerCase();
    if (lower.includes("not configured")) {
      return "Service is being connected. Please add your Supabase credentials to continue.";
    }
    if (lower.includes("network") || lower.includes("fetch")) {
      return "Unable to reach the server. Please check your internet connection.";
    }
    return fallback;
  }

  const e = err as ErrorLike;
  const code = e.code || "";
  const msg = (e.message || "").toLowerCase();

  if (code && AUTH_MESSAGES[code]) return AUTH_MESSAGES[code];
  if (code && PG_MESSAGES[code]) return PG_MESSAGES[code];

  if (msg.includes("invalid login credentials")) {
    return AUTH_MESSAGES.invalid_credentials;
  }
  if (msg.includes("email not confirmed")) {
    return AUTH_MESSAGES.email_not_confirmed;
  }
  if (msg.includes("already registered") || msg.includes("already exists")) {
    return AUTH_MESSAGES.user_already_exists;
  }
  if (msg.includes("rate limit") || e.status === 429) {
    return AUTH_MESSAGES.over_request_rate_limit;
  }
  if (msg.includes("payload too large") || msg.includes("exceeded the maximum")) {
    return "That file is too large. Please upload a smaller file.";
  }
  if (msg.includes("mime") || msg.includes("file type")) {
    return "This file type isn't supported. Please choose a valid image or video.";
  }
  if (msg.includes("jwt") || msg.includes("session") || e.status === 401) {
    return "Your session has expired. Please sign in again.";
  }
  if (msg.includes("failed to fetch") || msg.includes("network")) {
    return "Connection issue. Please check your internet and try again.";
  }

  return fallback;
}
