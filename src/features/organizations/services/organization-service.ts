import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { OrganizationMemberDetail } from "@/types/application";

export async function getOrganizationMembers(
  organizationId: string
): Promise<OrganizationMemberDetail[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("organization_members")
    .select(
      "id, organization_id, user_id, role, created_at, profiles(id, email, display_name, avatar_url)"
    )
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: true });

  if (error || !data) {
    return [];
  }

  const members: OrganizationMemberDetail[] = [];
  for (const row of data) {
    const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    if (!profile) {
      continue;
    }

    members.push({
      id: row.id,
      organizationId: row.organization_id,
      userId: row.user_id,
      role: row.role,
      createdAt: row.created_at,
      profile,
    });
  }

  return members;
}
