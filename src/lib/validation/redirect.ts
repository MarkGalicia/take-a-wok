import { ROUTES } from "@/lib/constants/routes";

/**
 * Validates that a redirect destination is a safe internal application path.
 * Blocks open redirects such as absolute URLs, protocol-relative URLs (`//evil.com`),
 * backslash tricks (`/\evil.com`), and control characters.
 */
export function getSafeRedirectPath(
  candidate: string | null | undefined,
  fallback: string = ROUTES.dashboard
): string {
  if (!candidate) {
    return fallback;
  }

  const trimmed = candidate.trim();

  if (!trimmed.startsWith("/")) {
    return fallback;
  }

  // Block protocol-relative URLs, backslashes, and control characters
  if (trimmed.startsWith("//") || trimmed.includes("\\") || /[\u0000-\u001F\u007F]/.test(trimmed)) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, "http://internal.local");
    if (parsed.origin !== "http://internal.local") {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
