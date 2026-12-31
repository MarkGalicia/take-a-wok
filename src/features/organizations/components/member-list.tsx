"use client";

import * as React from "react";
import { UserPlus } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ORGANIZATION_ROLE_LABELS } from "@/lib/constants/roles";
import { formatShortDate } from "@/lib/utils/format";
import type { OrganizationMemberDetail } from "@/types/application";

export interface MemberListProps {
  members: OrganizationMemberDetail[];
  currentUserId: string;
  canInvite: boolean;
}

export function MemberList({ members, currentUserId, canInvite }: MemberListProps) {
  const [inviteDialogOpen, setInviteDialogOpen] = React.useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          {members.length} {members.length === 1 ? "member" : "members"} in this workspace.
        </p>
        <Button
          variant="outline"
          size="sm"
          disabled={!canInvite}
          onClick={() => setInviteDialogOpen(true)}
          title={
            canInvite
              ? "Invitation workflow placeholder"
              : "Only owners and admins can invite members"
          }
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Invite member
        </Button>
      </div>

      <div className="divide-border border-border divide-y rounded-md border">
        {members.map((member) => {
          const name = member.profile.display_name || member.profile.email || "Unknown user";
          const isCurrentUser = member.userId === currentUserId;

          return (
            <div
              key={member.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <Avatar src={member.profile.avatar_url} alt={name} fallbackText={name} size="md" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-foreground text-sm font-medium">{name}</span>
                    {isCurrentUser ? <Badge variant="outline">You</Badge> : null}
                  </div>
                  <p className="text-muted-foreground text-xs">
                    {member.profile.email ?? "No email"} · Joined{" "}
                    {formatShortDate(member.createdAt)}
                  </p>
                </div>
              </div>
              <Badge variant={member.role === "owner" ? "default" : "secondary"}>
                {ORGANIZATION_ROLE_LABELS[member.role]}
              </Badge>
            </div>
          );
        })}
      </div>

      <Dialog
        open={inviteDialogOpen}
        onOpenChange={setInviteDialogOpen}
        title="Member invitations (not yet implemented)"
        description="This starter intentionally avoids building a fake invitation system."
      >
        <div className="space-y-4">
          <Alert variant="info" title="Documented extension point">
            To enable team invitations in a future milestone, add an{" "}
            <code className="font-mono text-xs">organization_invitations</code> table with signed
            expiring tokens, connect an email provider (e.g., Resend or Postmark), and create an
            acceptance route handler. See <code className="font-mono text-xs">docs/roadmap.md</code>{" "}
            for the implementation plan.
          </Alert>
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setInviteDialogOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
