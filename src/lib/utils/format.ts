export function getInitials(nameOrEmail: string | null | undefined): string {
  if (!nameOrEmail) {
    return "U";
  }

  const trimmed = nameOrEmail.trim();
  if (!trimmed) {
    return "U";
  }

  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const first = parts[0]?.[0] ?? "";
    const last = parts[parts.length - 1]?.[0] ?? "";
    return `${first}${last}`.toUpperCase() || "U";
  }

  return trimmed.slice(0, 2).toUpperCase();
}

export function formatShortDate(isoDate: string | null | undefined): string {
  if (!isoDate) {
    return "—";
  }

  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(parsed);
}
