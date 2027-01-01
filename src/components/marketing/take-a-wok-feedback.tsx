"use client";

import * as React from "react";
import {
  Check,
  Copy,
  MessageSquareHeart,
  Monitor,
  Send,
  Smartphone,
  Sparkles,
  Star,
  Tablet,
} from "lucide-react";
import {
  FOCUS_AREAS,
  type FeedbackDeviceType,
  type FeedbackEntry,
  type FeedbackFocusArea,
} from "@/lib/validation/feedback-schema";

const DEVICE_OPTIONS: Array<{
  id: FeedbackDeviceType;
  label: string;
  icon: typeof Smartphone;
}> = [
  { id: "mobile", label: "Mobile", icon: Smartphone },
  { id: "desktop", label: "Desktop", icon: Monitor },
  { id: "tablet", label: "Tablet", icon: Tablet },
];

export function TakeAWokFeedback() {
  const [items, setItems] = React.useState<FeedbackEntry[]>([]);
  const [storageMode, setStorageMode] = React.useState<"supabase" | "preview">("preview");
  const [loading, setLoading] = React.useState(true);
  const [copied, setCopied] = React.useState(false);

  const [name, setName] = React.useState("");
  const [rating, setRating] = React.useState(5);
  const [focusArea, setFocusArea] = React.useState<FeedbackFocusArea>("3D Menu Showcase");
  const [deviceType, setDeviceType] = React.useState<FeedbackDeviceType>("mobile");
  const [experienceNote, setExperienceNote] = React.useState("");
  const [improvementIdea, setImprovementIdea] = React.useState("");

  const [submitting, setSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    const rafId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      const w = window.innerWidth;
      setDeviceType(w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop");
    });

    fetch("/api/feedback")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: FeedbackEntry[]; storageMode?: "supabase" | "preview" } | null) => {
        if (cancelled || !data) return;
        if (Array.isArray(data.items)) setItems(data.items);
        if (data.storageMode) setStorageMode(data.storageMode);
      })
      .catch(() => {
        // Gracefully remain in preview mode if offline
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitor_name: name,
          rating,
          focus_area: focusArea,
          device_type: deviceType,
          experience_note: experienceNote,
          improvement_idea: improvementIdea,
        }),
      });

      const data = (await res.json()) as {
        item?: FeedbackEntry;
        storageMode?: "supabase" | "preview";
        error?: string;
      };

      if (!res.ok || !data.item) {
        setErrorMsg(data.error ?? "Please double-check your feedback details.");
        return;
      }

      setItems((prev) => [data.item!, ...prev].slice(0, 20));
      if (data.storageMode) setStorageMode(data.storageMode);
      setSuccessMsg(
        data.storageMode === "supabase"
          ? "Thank you! Your feedback has been saved for the TAKE A WOK team."
          : "Thank you! Feedback captured in preview mode — connect Supabase to persist submissions permanently."
      );
      setName("");
      setExperienceNote("");
      setImprovementIdea("");
      setRating(5);
    } catch {
      setErrorMsg("Network error while sending feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="feedback"
      className="taw-snap-section relative border-t border-[#E8BE66]/15 bg-[#050302] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#E8BE66] uppercase">
              <MessageSquareHeart className="h-3.5 w-3.5" aria-hidden="true" />
              Friends &amp; Family Review
            </p>
            <h2 className="font-display text-3xl font-bold tracking-[0.04em] text-[#FCF0CC] sm:text-5xl">
              Share Your Experience &amp; Ideas
            </h2>
            <p className="text-sm leading-relaxed text-[#EED6A8]/78 sm:text-base">
              Tried scrolling through the cooking film and exploring the 3D menu? Tell us what felt
              amazing and what we should upgrade next.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[#E8BE66]/45 bg-[#0D0906] px-5 py-2.5 text-xs font-semibold tracking-[0.08em] text-[#FCF0CC] uppercase transition hover:border-[#E8BE66] hover:bg-[#E8BE66]/15"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#E8BE66]" aria-hidden="true" />
                <span>Share Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#E8BE66]" aria-hidden="true" />
                <span>Copy Live Share Link</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Feedback Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl border border-[#E8BE66]/22 bg-gradient-to-br from-[#120C08] to-[#080503] p-6 sm:p-8 lg:col-span-7"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="taw-fb-name"
                  className="block font-mono text-[11px] font-semibold tracking-[0.14em] text-[#E8BE66] uppercase"
                >
                  Your Name
                </label>
                <input
                  id="taw-fb-name"
                  type="text"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ate Maria, Carlo"
                  className="w-full rounded-xl border border-[#E8BE66]/25 bg-[#060403] px-4 py-2.5 text-sm text-[#FCF0CC] placeholder-[#EED6A8]/40 focus:border-[#E8BE66] focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <span className="block font-mono text-[11px] font-semibold tracking-[0.14em] text-[#E8BE66] uppercase">
                  Overall Rating
                </span>
                <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`Rate ${value} out of 5`}
                      aria-checked={rating === value}
                      role="radio"
                      className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition ${
                        value <= rating
                          ? "border-[#E8BE66] bg-[#E8BE66]/20 text-[#E8BE66]"
                          : "border-[#E8BE66]/20 bg-[#060403] text-[#EED6A8]/35 hover:border-[#E8BE66]/45"
                      }`}
                    >
                      <Star
                        className="h-4 w-4"
                        fill={value <= rating ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block font-mono text-[11px] font-semibold tracking-[0.14em] text-[#E8BE66] uppercase">
                What did you test?
              </span>
              <div className="flex flex-wrap gap-2">
                {FOCUS_AREAS.map((area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => setFocusArea(area)}
                    className={`min-h-[36px] cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition ${
                      focusArea === area
                        ? "border-[#E8BE66] bg-[#E8BE66] text-[#080503]"
                        : "border-[#E8BE66]/25 bg-[#060403] text-[#EED6A8]/80 hover:border-[#E8BE66]/55"
                    }`}
                  >
                    {area}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block font-mono text-[11px] font-semibold tracking-[0.14em] text-[#E8BE66] uppercase">
                Device Used
              </span>
              <div className="inline-flex rounded-full border border-[#E8BE66]/25 bg-[#060403] p-1">
                {DEVICE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = deviceType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDeviceType(opt.id)}
                      className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition ${
                        active
                          ? "bg-[#E8BE66] text-[#080503]"
                          : "text-[#EED6A8]/75 hover:text-[#FCF0CC]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="taw-fb-exp"
                className="block font-mono text-[11px] font-semibold tracking-[0.14em] text-[#E8BE66] uppercase"
              >
                How was your experience?
              </label>
              <textarea
                id="taw-fb-exp"
                required
                minLength={5}
                maxLength={600}
                rows={3}
                value={experienceNote}
                onChange={(e) => setExperienceNote(e.target.value)}
                placeholder="Tell us what stood out, what felt smooth, or where anything felt confusing..."
                className="w-full rounded-xl border border-[#E8BE66]/25 bg-[#060403] px-4 py-3 text-sm text-[#FCF0CC] placeholder-[#EED6A8]/40 focus:border-[#E8BE66] focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="taw-fb-idea"
                className="block font-mono text-[11px] font-semibold tracking-[0.14em] text-[#E8BE66] uppercase"
              >
                What idea should we improve next? (Optional)
              </label>
              <textarea
                id="taw-fb-idea"
                maxLength={600}
                rows={2}
                value={improvementIdea}
                onChange={(e) => setImprovementIdea(e.target.value)}
                placeholder="Favorite feature to expand, ordering idea, visual polish, or new dish request..."
                className="w-full rounded-xl border border-[#E8BE66]/25 bg-[#060403] px-4 py-3 text-sm text-[#FCF0CC] placeholder-[#EED6A8]/40 focus:border-[#E8BE66] focus:outline-none"
              />
            </div>

            {errorMsg && (
              <p className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-2.5 text-sm text-red-200">
                {errorMsg}
              </p>
            )}
            {successMsg && (
              <p className="rounded-xl border border-[#E8BE66]/45 bg-[#E8BE66]/12 px-4 py-2.5 text-sm text-[#FCF0CC]">
                {successMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#E8BE66] px-6 text-sm font-bold tracking-[0.06em] text-[#080503] uppercase transition hover:bg-[#F5D383] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? "Sending..." : "Submit Feedback"}</span>
            </button>
          </form>

          {/* Community Notes Wall */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[#E8BE66]/20 bg-[#0B0705] p-6 sm:p-8 lg:col-span-5">
            <div className="flex items-center justify-between gap-2 border-b border-[#E8BE66]/15 pb-4">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#E8BE66] uppercase">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Recent Notes
                </p>
                <p className="mt-1 text-xs text-[#EED6A8]/65">
                  {storageMode === "supabase"
                    ? "Synced live with Supabase"
                    : "Preview wall · ready to sync with Supabase"}
                </p>
              </div>
              <span className="rounded-full border border-[#E8BE66]/35 bg-[#E8BE66]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#FCF0CC]">
                {items.length}
              </span>
            </div>

            {loading ? (
              <p className="py-10 text-center text-sm text-[#EED6A8]/60">Loading feedback...</p>
            ) : items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
                <MessageSquareHeart className="mb-3 h-8 w-8 text-[#E8BE66]/45" aria-hidden="true" />
                <p className="text-sm font-semibold text-[#FCF0CC]">Be the first to share a note</p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#EED6A8]/65">
                  Send this live website link to friends &amp; family so they can rate the 3D
                  cooking scroll, mobile menu layout, and suggest ideas.
                </p>
              </div>
            ) : (
              <ul className="max-h-[440px] space-y-3 overflow-y-auto pr-1">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="space-y-2 rounded-xl border border-[#E8BE66]/18 bg-[#070403] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#FCF0CC]">{item.visitor_name}</p>
                        <p className="font-mono text-[10px] tracking-[0.08em] text-[#E8BE66] uppercase">
                          {item.focus_area} · {item.device_type}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#E8BE66]">
                        {"★".repeat(item.rating)}
                        <span className="opacity-25">{"★".repeat(5 - item.rating)}</span>
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#EED6A8]/85">
                      {item.experience_note}
                    </p>
                    {item.improvement_idea && (
                      <p className="border-t border-[#E8BE66]/12 pt-2 text-xs leading-relaxed text-[#E8BE66]/90">
                        <strong className="font-mono uppercase">Idea:</strong>{" "}
                        {item.improvement_idea}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
