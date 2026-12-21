
import { NextResponse } from "next/server";
import { and, eq, gt } from "drizzle-orm";

import { db } from "@/db";
import { companyMemberships, invitations } from "@/db/schema";
import { requireApiAuth } from "@/lib/api-auth";

export async function PATCH(request, { params }) {
  try {
    const { user, response } = await requireApiAuth();

    if (response) return response;

    const { invitationId } = await params;

    if (!invitationId) {
      return NextResponse.json(
        {
          success: false,
          message: "Invitation ID is required.",
        },
        { status: 400 }
      );
    }

    // Find the invitation.
    const [invitation] = await db
      .select({
        id: invitations.id,
        companyId: invitations.companyId,
        status: invitations.status,
        expiresAt: invitations.expiresAt,
      })
      .from(invitations)
      .where(eq(invitations.id, invitationId))
      .limit(1);

    if (!invitation) {
      return NextResponse.json(
        {
          success: false,
          message: "Invitation not found.",
        },
        { status: 404 }
      );
    }

    // Verify that the current user is an active admin of this company.
    const [membership] = await db
      .select({
        id: companyMemberships.id,
      })
      .from(companyMemberships)
      .where(
        and(
          eq(companyMemberships.companyId, invitation.companyId),
          eq(companyMemberships.userId, user.id),
          eq(companyMemberships.role, "admin"),
          eq(companyMemberships.status, "active")
        )
      )
      .limit(1);

    if (!membership) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to cancel this invitation.",
        },
        { status: 403 }
      );
    }

    if (invitation.status !== "pending") {
      return NextResponse.json(
        {
          success: false,
          message: "Only pending invitations can be cancelled.",
        },
        { status: 409 }
      );
    }

    const now = new Date();

    if (invitation.expiresAt <= now) {
      return NextResponse.json(
        {
          success: false,
          message: "This invitation has expired and cannot be cancelled.",
        },
        { status: 409 }
      );
    }

    // Conditional update prevents cancelling an invitation
    // that has already changed status.
    const updated = await db
      .update(invitations)
      .set({
        status: "cancelled",
      })
      .where(
        and(
          eq(invitations.id, invitationId),
          eq(invitations.status, "pending"),
          gt(invitations.expiresAt, now)
        )
      )
      .returning({
        id: invitations.id,
      });

    if (updated.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invitation status changed. Refresh and try again.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Invitation cancelled successfully.",
    });
  } catch (error) {
    console.error("CANCEL INVITATION ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to cancel invitation.",
      },
      { status: 500 }
    );
  }
}
