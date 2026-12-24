import { siteConfig } from "@/config/site";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount == null || Number.isNaN(amount)) return "Rate on request";
  return new Intl.NumberFormat(siteConfig.currency.locale, {
    style: "currency",
    currency: siteConfig.currency.code,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatRateRange(
  min: number | null | undefined,
  max: number | null | undefined,
  unit: string = "event"
): string {
  if (min == null && max == null) return "Rate on request";
  const unitLabel = unit === "hour" ? "/hr" : unit === "set" ? "/set" : "/event";
  if (min != null && max != null && max > min) {
    return `${formatCurrency(min)} – ${formatCurrency(max)}${unitLabel}`;
  }
  return `From ${formatCurrency(min ?? max)}${unitLabel}`;
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "TBD";
  const date = new Date(dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || !Number.isFinite(seconds)) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return "FM";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function sanitizeUsername(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^[-_]+|[-_]+$/g, "")
    .slice(0, 34);
  return base.length >= 3 ? base : `artist-${Math.random().toString(36).slice(2, 8)}`;
}

const SYNTHETIC_EMAIL_DOMAIN = "users.findmusicians.app";

/** Converts a username to a deterministic Supabase-compatible email for username-only auth. */
export function usernameToAuthEmail(username: string): string {
  const clean = username
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^[-_]+|[-_]+$/g, "")
    .slice(0, 40);
  return `${clean}@${SYNTHETIC_EMAIL_DOMAIN}`;
}

/** Extracts an embeddable YouTube or Vimeo URL, returning null for unsupported URLs. */
export function getVideoEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const id = parsed.pathname.slice(1).split("/")[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id)
        ? `https://www.youtube-nocookie.com/embed/${id}`
        : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      const v = parsed.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) {
        return `https://www.youtube-nocookie.com/embed/${v}`;
      }
      const embedMatch = parsed.pathname.match(/^\/(?:embed|shorts)\/([a-zA-Z0-9_-]{11})/);
      if (embedMatch) {
        return `https://www.youtube-nocookie.com/embed/${embedMatch[1]}`;
      }
    }

    if (host === "vimeo.com") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) {
        return `https://player.vimeo.com/video/${id}`;
      }
    }

    if (host === "player.vimeo.com" && /^\/video\/\d+/.test(parsed.pathname)) {
      return url;
    }

    return null;
  } catch {
    return null;
  }
}

export function isValidHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getStatusBadgeStyle(status: string): string {
  switch (status) {
    case "available":
    case "open":
    case "accepted":
    case "completed":
      return "bg-[#DFB6B2]/15 text-[#FBE4D8] border-[#DFB6B2]/45";
    case "pending":
    case "busy":
      return "bg-[#854F6C]/30 text-[#FBE4D8] border-[#854F6C]/65";
    case "declined":
    case "cancelled":
    case "withdrawn":
    case "unavailable":
    case "closed":
      return "bg-[#190019]/70 text-[#DFB6B2]/80 border-[#522B5B]";
    case "filled":
      return "bg-[#522B5B]/75 text-[#FBE4D8] border-[#DFB6B2]/35";
    default:
      return "bg-[#522B5B]/40 text-[#FBE4D8] border-[#522B5B]";
  }
}

export function accountTypeLabel(type: string): string {
  switch (type) {
    case "band":
      return "Band";
    case "musician":
      return "Independent Musician";
    case "customer":
    default:
      return "Customer";
  }
}
