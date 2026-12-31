import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env/public";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { feedbackSubmissionSchema, type FeedbackEntry } from "@/lib/validation/feedback-schema";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ items: [] as FeedbackEntry[], storageMode: "preview" as const });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("experience_feedback")
      .select(
        "id, visitor_name, rating, focus_area, experience_note, improvement_idea, device_type, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      return NextResponse.json({ error: "Could not load feedback right now." }, { status: 500 });
    }

    return NextResponse.json({
      items: (data ?? []) as FeedbackEntry[],
      storageMode: "supabase" as const,
    });
  } catch {
    return NextResponse.json({ error: "Could not load feedback right now." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = feedbackSubmissionSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Please check your feedback entries.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const payload = parsed.data;

  if (!isSupabaseConfigured()) {
    const item: FeedbackEntry = {
      id: crypto.randomUUID(),
      visitor_name: payload.visitor_name,
      rating: payload.rating,
      focus_area: payload.focus_area,
      experience_note: payload.experience_note,
      improvement_idea: payload.improvement_idea ?? null,
      device_type: payload.device_type,
      created_at: new Date().toISOString(),
    };
    return NextResponse.json({ item, storageMode: "preview" as const }, { status: 201 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("experience_feedback")
      .insert({
        visitor_name: payload.visitor_name,
        rating: payload.rating,
        focus_area: payload.focus_area,
        experience_note: payload.experience_note,
        improvement_idea: payload.improvement_idea ?? null,
        device_type: payload.device_type,
      })
      .select(
        "id, visitor_name, rating, focus_area, experience_note, improvement_idea, device_type, created_at"
      )
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Unable to save feedback right now." }, { status: 500 });
    }

    return NextResponse.json(
      { item: data as FeedbackEntry, storageMode: "supabase" as const },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Unable to save feedback right now." }, { status: 500 });
  }
}
