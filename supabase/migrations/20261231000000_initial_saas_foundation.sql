-- =============================================================================
-- Migration: 20261231000000_initial_saas_foundation.sql
-- Purpose:   Multi-tenant SaaS starter foundation:
--            - profiles
--            - organizations
--            - organization_members (roles: owner | admin | member)
--            - user_preferences
--            - private RLS helper functions (non-exposed schema)
--            - triggers for updated_at, new auth user provisioning, last-owner safety
--            - atomic transactional onboarding RPC (`public.complete_onboarding`)
--            - strict Row-Level Security policies on every public table
--
-- Reversibility notes:
--   To roll back in a clean dev environment, drop in reverse dependency order:
--     drop function if exists public.complete_onboarding(text, text, text);
--     drop trigger if exists on_auth_user_created on auth.users;
--     drop function if exists public.handle_new_user();
--     drop table if exists public.user_preferences;
--     drop table if exists public.organization_members;
--     drop table if exists public.organizations;
--     drop table if exists public.profiles;
--     drop function if exists public.prevent_last_owner_removal();
--     drop function if exists public.set_updated_at();
--     drop schema if exists private cascade;
-- =============================================================================

-- Dedicated non-exposed schema for internal SECURITY DEFINER RLS helpers so they
-- cannot be invoked directly as public Data API RPC endpoints.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  avatar_url text,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_display_name_length check (
    display_name is null or char_length(trim(display_name)) between 1 and 100
  ),
  constraint profiles_avatar_url_length check (
    avatar_url is null or char_length(avatar_url) <= 2048
  )
);

comment on table public.profiles is 'Application user profiles mirrored 1:1 with auth.users.';

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  owner_id uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint organizations_name_length check (char_length(trim(name)) between 2 and 100),
  constraint organizations_slug_format check (
    char_length(slug) between 3 and 48
    and slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
  )
);

comment on table public.organizations is 'Tenant workspaces/organizations. Extend with billing/entitlement links in future milestones.';

create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  constraint organization_members_role_check check (role in ('owner', 'admin', 'member')),
  constraint organization_members_org_user_unique unique (organization_id, user_id)
);

comment on table public.organization_members is 'Membership and role assignments connecting profiles to organizations.';

create table if not exists public.user_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  theme text not null default 'system',
  timezone text not null default 'UTC',
  locale text not null default 'en-US',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_preferences_theme_check check (theme in ('light', 'dark', 'system')),
  constraint user_preferences_timezone_length check (char_length(trim(timezone)) between 1 and 100),
  constraint user_preferences_locale_length check (char_length(trim(locale)) between 2 and 35)
);

comment on table public.user_preferences is 'Per-user UI and localization settings.';

-- -----------------------------------------------------------------------------
-- 2. Indexes (foreign keys & frequent access patterns)
-- -----------------------------------------------------------------------------

create index if not exists idx_organizations_owner_id
  on public.organizations (owner_id);

create index if not exists idx_organization_members_user_id
  on public.organization_members (user_id);

create index if not exists idx_organization_members_org_role
  on public.organization_members (organization_id, role);

-- -----------------------------------------------------------------------------
-- 3. Trigger functions & Triggers
-- -----------------------------------------------------------------------------

-- Keeps `updated_at` current on every row update.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

drop trigger if exists set_organizations_updated_at on public.organizations;
create trigger set_organizations_updated_at
  before update on public.organizations
  for each row
  execute function public.set_updated_at();

drop trigger if exists set_user_preferences_updated_at on public.user_preferences;
create trigger set_user_preferences_updated_at
  before update on public.user_preferences
  for each row
  execute function public.set_updated_at();

-- Automatically creates a profile and default preferences row when a new auth user signs up.
-- SECURITY DEFINER is required because auth.users triggers execute in the auth context;
-- search_path is pinned to '' to prevent search_path hijacking.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), '')
  )
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

comment on function public.handle_new_user() is
  'Security-definer trigger that provisions public.profiles and public.user_preferences on auth.users insert.';

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Prevents removing or demoting the final remaining owner of an existing organization.
-- Allows cascade deletion when the parent organization itself is being deleted.
create or replace function public.prevent_last_owner_removal()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  remaining_owners integer;
  org_exists boolean;
begin
  if old.role <> 'owner' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;

  if tg_op = 'UPDATE' and new.role = 'owner' then
    return new;
  end if;

  select exists (
    select 1 from public.organizations where id = old.organization_id
  ) into org_exists;

  if not org_exists then
    return old;
  end if;

  select count(*) into remaining_owners
  from public.organization_members
  where organization_id = old.organization_id
    and role = 'owner'
    and id <> old.id;

  if remaining_owners = 0 then
    raise exception 'Cannot remove or demote the final owner of an organization.'
      using errcode = 'check_violation';
  end if;

  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

comment on function public.prevent_last_owner_removal() is
  'Guards organization integrity by blocking deletion or demotion of an organization''s last owner.';

drop trigger if exists trg_prevent_last_owner_removal on public.organization_members;
create trigger trg_prevent_last_owner_removal
  before delete or update of role on public.organization_members
  for each row
  execute function public.prevent_last_owner_removal();

-- -----------------------------------------------------------------------------
-- 4. Private RLS Helper Functions (non-recursive, non-exposed)
-- -----------------------------------------------------------------------------

create or replace function private.is_organization_member(target_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_members
    where organization_id = target_org_id
      and user_id = (select auth.uid())
  );
$$;

create or replace function private.has_organization_role(
  target_org_id uuid,
  allowed_roles text[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_members
    where organization_id = target_org_id
      and user_id = (select auth.uid())
      and role = any (allowed_roles)
  );
$$;

create or replace function private.shares_organization_with(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_members self_m
    join public.organization_members peer_m
      on peer_m.organization_id = self_m.organization_id
    where self_m.user_id = (select auth.uid())
      and peer_m.user_id = target_user_id
  );
$$;

revoke all on function private.is_organization_member(uuid) from public;
revoke all on function private.has_organization_role(uuid, text[]) from public;
revoke all on function private.shares_organization_with(uuid) from public;

grant execute on function private.is_organization_member(uuid) to authenticated;
grant execute on function private.has_organization_role(uuid, text[]) to authenticated;
grant execute on function private.shares_organization_with(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- 5. Transactional Onboarding RPC
-- -----------------------------------------------------------------------------

-- Atomically updates the user's profile, creates their initial organization,
-- assigns them as owner, and marks onboarding complete in one transaction.
create or replace function public.complete_onboarding(
  p_display_name text,
  p_organization_name text,
  p_organization_slug text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_user_email text;
  v_display_name text;
  v_org_name text;
  v_org_slug text;
  v_org_id uuid;
  v_reserved_slugs text[] := array[
    'about', 'account', 'admin', 'api', 'app', 'auth', 'billing', 'blog',
    'contact', 'dashboard', 'docs', 'forgot-password', 'help', 'login',
    'logout', 'onboarding', 'org', 'organization', 'pricing', 'privacy',
    'reset-password', 'root', 'settings', 'sign-up', 'signup', 'status',
    'support', 'system', 'terms', 'www'
  ];
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required.' using errcode = 'insufficient_privilege';
  end if;

  v_display_name := trim(coalesce(p_display_name, ''));
  v_org_name := trim(coalesce(p_organization_name, ''));
  v_org_slug := lower(trim(coalesce(p_organization_slug, '')));

  if char_length(v_display_name) < 2 or char_length(v_display_name) > 100 then
    raise exception 'Display name must be between 2 and 100 characters.'
      using errcode = 'invalid_parameter_value';
  end if;

  if char_length(v_org_name) < 2 or char_length(v_org_name) > 100 then
    raise exception 'Organization name must be between 2 and 100 characters.'
      using errcode = 'invalid_parameter_value';
  end if;

  if char_length(v_org_slug) < 3
     or char_length(v_org_slug) > 48
     or v_org_slug !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' then
    raise exception 'Organization slug must be 3-48 lowercase alphanumeric characters or single hyphens.'
      using errcode = 'invalid_parameter_value';
  end if;

  if v_org_slug = any (v_reserved_slugs) then
    raise exception 'This organization slug is reserved.'
      using errcode = 'invalid_parameter_value';
  end if;

  select email into v_user_email from auth.users where id = v_user_id;

  -- Ensure profile and preferences exist even for users created before triggers existed.
  insert into public.profiles (id, email, display_name, onboarding_completed)
  values (v_user_id, v_user_email, v_display_name, true)
  on conflict (id) do update
    set display_name = excluded.display_name,
        onboarding_completed = true,
        updated_at = now();

  insert into public.user_preferences (user_id)
  values (v_user_id)
  on conflict (user_id) do nothing;

  insert into public.organizations (name, slug, owner_id)
  values (v_org_name, v_org_slug, v_user_id)
  returning id into v_org_id;

  insert into public.organization_members (organization_id, user_id, role)
  values (v_org_id, v_user_id, 'owner');

  return jsonb_build_object(
    'organization_id', v_org_id,
    'slug', v_org_slug
  );
end;
$$;

comment on function public.complete_onboarding(text, text, text) is
  'Security-definer transactional RPC that validates auth.uid(), updates profile, creates the organization, adds owner membership, and marks onboarding complete.';

revoke all on function public.complete_onboarding(text, text, text) from public;
revoke all on function public.complete_onboarding(text, text, text) from anon;
grant execute on function public.complete_onboarding(text, text, text) to authenticated;

-- -----------------------------------------------------------------------------
-- 6. Row-Level Security (RLS)
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.user_preferences enable row level security;

-- Explicit grants for Data API access (all row visibility controlled by RLS below).
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.organizations to authenticated;
grant select, insert, update, delete on public.organization_members to authenticated;
grant select, insert, update on public.user_preferences to authenticated;

-- Profiles policies
-- Users can read their own profile and basic profile rows of co-members in shared organizations.
drop policy if exists "profiles_select_own_or_shared_org" on public.profiles;
create policy "profiles_select_own_or_shared_org"
  on public.profiles
  for select
  to authenticated
  using (
    (select auth.uid()) = id
    or private.shares_organization_with(id)
  );

comment on policy "profiles_select_own_or_shared_org" on public.profiles is
  'Allows authenticated users to view their own profile and members of organizations they belong to.';

-- Users can update only their own profile; WITH CHECK prevents reassigning ownership.
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

comment on policy "profiles_update_own" on public.profiles is
  'Restricts profile updates strictly to the authenticated profile owner.';

-- Organizations policies
-- Members can read organizations they belong to.
drop policy if exists "organizations_select_member" on public.organizations;
create policy "organizations_select_member"
  on public.organizations
  for select
  to authenticated
  using (private.is_organization_member(id));

comment on policy "organizations_select_member" on public.organizations is
  'Allows authenticated users to read only organizations where they hold membership.';

-- Authenticated users can create an organization where they are recorded as owner_id.
drop policy if exists "organizations_insert_owner" on public.organizations;
create policy "organizations_insert_owner"
  on public.organizations
  for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

comment on policy "organizations_insert_owner" on public.organizations is
  'Allows authenticated users to create an organization only when owner_id matches auth.uid().';

-- Owners and admins can update permitted organization metadata.
drop policy if exists "organizations_update_owner_or_admin" on public.organizations;
create policy "organizations_update_owner_or_admin"
  on public.organizations
  for update
  to authenticated
  using (private.has_organization_role(id, array['owner', 'admin']))
  with check (private.has_organization_role(id, array['owner', 'admin']));

comment on policy "organizations_update_owner_or_admin" on public.organizations is
  'Allows organization owners and admins to update organization details.';

-- Only owners can delete an organization.
drop policy if exists "organizations_delete_owner" on public.organizations;
create policy "organizations_delete_owner"
  on public.organizations
  for delete
  to authenticated
  using (private.has_organization_role(id, array['owner']));

comment on policy "organizations_delete_owner" on public.organizations is
  'Restricts organization deletion to organization owners.';

-- Organization members policies
-- Members can read the membership roster of organizations they belong to.
drop policy if exists "organization_members_select_member" on public.organization_members;
create policy "organization_members_select_member"
  on public.organization_members
  for select
  to authenticated
  using (private.is_organization_member(organization_id));

comment on policy "organization_members_select_member" on public.organization_members is
  'Allows members to view the membership list for their own organizations.';

-- Owners can add any role; admins can add regular members only; members cannot self-enroll or elevate.
drop policy if exists "organization_members_insert_by_role" on public.organization_members;
create policy "organization_members_insert_by_role"
  on public.organization_members
  for insert
  to authenticated
  with check (
    private.has_organization_role(organization_id, array['owner'])
    or (
      private.has_organization_role(organization_id, array['admin'])
      and role = 'member'
    )
  );

comment on policy "organization_members_insert_by_role" on public.organization_members is
  'Owners can add members with any role; admins can add standard members; ordinary members cannot insert memberships.';

-- Owners can manage any member role; admins can only touch regular member rows and cannot promote to admin/owner.
drop policy if exists "organization_members_update_by_role" on public.organization_members;
create policy "organization_members_update_by_role"
  on public.organization_members
  for update
  to authenticated
  using (
    private.has_organization_role(organization_id, array['owner'])
    or (
      private.has_organization_role(organization_id, array['admin'])
      and role = 'member'
    )
  )
  with check (
    private.has_organization_role(organization_id, array['owner'])
    or (
      private.has_organization_role(organization_id, array['admin'])
      and role = 'member'
    )
  );

comment on policy "organization_members_update_by_role" on public.organization_members is
  'Enforces role hierarchy on membership updates and prevents ordinary members or admins from escalating privileges.';

-- Owners can remove members, admins can remove regular members, and users can leave an organization
-- (the prevent_last_owner_removal trigger guarantees the final owner cannot be deleted).
drop policy if exists "organization_members_delete_by_role_or_self" on public.organization_members;
create policy "organization_members_delete_by_role_or_self"
  on public.organization_members
  for delete
  to authenticated
  using (
    private.has_organization_role(organization_id, array['owner'])
    or (
      private.has_organization_role(organization_id, array['admin'])
      and role = 'member'
    )
    or (select auth.uid()) = user_id
  );

comment on policy "organization_members_delete_by_role_or_self" on public.organization_members is
  'Allows owners to remove members, admins to remove regular members, or users to leave voluntarily; final-owner trigger prevents orphaned orgs.';

-- User preferences policies
-- Users can read, insert, and update only their own preferences.
drop policy if exists "user_preferences_select_own" on public.user_preferences;
create policy "user_preferences_select_own"
  on public.user_preferences
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

comment on policy "user_preferences_select_own" on public.user_preferences is
  'Allows authenticated users to read only their own preferences.';

drop policy if exists "user_preferences_insert_own" on public.user_preferences;
create policy "user_preferences_insert_own"
  on public.user_preferences
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

comment on policy "user_preferences_insert_own" on public.user_preferences is
  'Allows authenticated users to initialize only their own preferences row.';

drop policy if exists "user_preferences_update_own" on public.user_preferences;
create policy "user_preferences_update_own"
  on public.user_preferences
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

comment on policy "user_preferences_update_own" on public.user_preferences is
  'Allows authenticated users to update only their own preferences row.';
