-- =============================================================================
-- Migration: 20261231010000_take_a_wok_feedback.sql
-- Purpose:   Public friends & family feedback wall for TAKE A WOK web previews.
--            Stores visitor experience notes, ratings (1-5), focus areas, and
--            improvement ideas with strict RLS & input length constraints.
-- =============================================================================

create table if not exists public.experience_feedback (
  id uuid primary key default gen_random_uuid(),
  visitor_name text not null,
  rating smallint not null,
  focus_area text not null,
  experience_note text not null,
  improvement_idea text,
  device_type text not null default 'mobile',
  created_at timestamptz not null default now(),
  constraint experience_feedback_visitor_name_length check (
    char_length(trim(visitor_name)) between 1 and 80
  ),
  constraint experience_feedback_rating_range check (rating between 1 and 5),
  constraint experience_feedback_focus_area_check check (
    focus_area in (
      '3D Cooking Scroll',
      '3D Menu Showcase',
      'Mobile Experience',
      'Food & Pricing',
      'Overall Idea'
    )
  ),
  constraint experience_feedback_note_length check (
    char_length(trim(experience_note)) between 5 and 600
  ),
  constraint experience_feedback_idea_length check (
    improvement_idea is null or char_length(trim(improvement_idea)) <= 600
  ),
  constraint experience_feedback_device_type_check check (
    device_type in ('mobile', 'desktop', 'tablet')
  )
);

comment on table public.experience_feedback is 'Public visitor feedback and improvement ideas for TAKE A WOK.';

create index if not exists experience_feedback_created_at_idx
  on public.experience_feedback (created_at desc);

alter table public.experience_feedback enable row level security;

-- Public read/insert exposure for Data API (no update/delete for anon/authenticated)
grant select, insert on public.experience_feedback to anon, authenticated;

drop policy if exists "Public can view experience feedback" on public.experience_feedback;
create policy "Public can view experience feedback"
  on public.experience_feedback
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can submit experience feedback" on public.experience_feedback;
create policy "Public can submit experience feedback"
  on public.experience_feedback
  for insert
  to anon, authenticated
  with check (
    char_length(trim(visitor_name)) between 1 and 80
    and rating between 1 and 5
    and char_length(trim(experience_note)) between 5 and 600
    and (improvement_idea is null or char_length(trim(improvement_idea)) <= 600)
    and device_type in ('mobile', 'desktop', 'tablet')
    and focus_area in (
      '3D Cooking Scroll',
      '3D Menu Showcase',
      'Mobile Experience',
      'Food & Pricing',
      'Overall Idea'
    )
  );
