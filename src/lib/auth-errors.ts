import type { AuthError } from "@supabase/supabase-js";

export type AuthErrorKind =
  | "email_not_confirmed"
  | "invalid_credentials"
  | "user_not_found"
  | "rate_limited"
  | "email_taken"
  | "weak_password"
  | "unknown";

export function classifyAuthError(error: AuthError | null | undefined): AuthErrorKind {
  if (!error) return "unknown";
  const code = (error as { code?: string }).code ?? "";
  const message = error.message?.toLowerCase() ?? "";

  if (code === "email_not_confirmed" || message.includes("email not confirmed")) {
    return "email_not_confirmed";
  }
  if (code === "invalid_credentials" || message.includes("invalid login credentials")) {
    return "invalid_credentials";
  }
  if (code === "user_not_found" || message.includes("user not found")) return "user_not_found";
  if (
    error.status === 429 ||
    code.includes("rate_limit") ||
    message.includes("too many") ||
    message.includes("rate limit")
  ) {
    return "rate_limited";
  }
  if (code === "user_already_exists" || message.includes("already registered")) return "email_taken";
  if (code === "weak_password" || message.includes("password should be")) return "weak_password";
  return "unknown";
}

export function authErrorMessage(error: AuthError | null | undefined): string {
  switch (classifyAuthError(error)) {
    case "email_not_confirmed":
      return "Please verify your email before logging in. Check your inbox for the confirmation link.";
    case "invalid_credentials":
      return "Incorrect email or password. Please try again.";
    case "user_not_found":
      return "No account found for that email address.";
    case "rate_limited":
      return "Too many attempts. Please wait a moment and try again.";
    case "email_taken":
      return "An account already exists for this email. Try logging in instead.";
    case "weak_password":
      return error?.message ?? "Please choose a stronger password.";
    default:
      return error?.message ?? "Unexpected authentication error. Please try again.";
  }
}
