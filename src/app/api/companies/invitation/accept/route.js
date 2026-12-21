
import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { and, eq, gt } from "drizzle-orm";

import { db } from "@/db";
import { invitations, companyMemberships } from "@/db/schema";
import { requireApiAuth } from "@/lib/api-auth";

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export async function POST(request) {
  let createdMembershipId = null;

  try {
    // 1. Authenticate employee
    const { user, response } = await requireApiAuth();

    if (response) return response;

    // 2. Validate request
    const body = await request.json();
    const token = body.token;

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid invitation token",
        },
        { status: 400 }
      );
    }

    // 3. Find invitation
    const tokenHash = hashToken(token);
    const now = new Date();

    const [invitation] = await db
      .select()
      .from(invitations)
      .where(
        and(
          eq(invitations.tokenHash, tokenHash),
          eq(invitations.status, "pending"),
          gt(invitations.expiresAt, now)
        )
      )
      .limit(1);

    if (!invitation) {
      return NextResponse.json(
        {
          success: false,
          message: "Invitation is invalid, expired, or already used",
        },
        { status: 410 }
      );
    }

    // 4. Verify authenticated user's email
    if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
      return NextResponse.json(
        {
          success: false,
          message: "This invitation belongs to a different email address",
        },
        { status: 403 }
      );
    }

    // 5. Check existing company membership
    const [existingMembership] = await db
      .select({ id: companyMemberships.id })
      .from(companyMemberships)
      .where(
        and(
          eq(companyMemberships.companyId, invitation.companyId),
          eq(companyMemberships.userId, user.id)
        )
      )
      .limit(1);

    if (existingMembership) {
      return NextResponse.json(
        {
          success: false,
          message: "You already have a membership in this company",
        },
        { status: 409 }
      );
    }

    // 6. Create company membership
    const [membership] = await db
      .insert(companyMemberships)
      .values({
        companyId: invitation.companyId,
        userId: user.id,
        role: invitation.role,
        departmentId: invitation.departmentId,
        managerId: invitation.managerId,
        designation: invitation.designation,
        status: "active",
      })
      .returning({
        id: companyMemberships.id,
        companyId: companyMemberships.companyId,
        role: companyMemberships.role,
      });

    createdMembershipId = membership.id;

    // 7. Mark invitation as accepted only if it is still pending
    const [acceptedInvitation] = await db
      .update(invitations)
      .set({
        status: "accepted",
        acceptedAt: new Date(),
      })
      .where(
        and(
          eq(invitations.id, invitation.id),
          eq(invitations.status, "pending"),
          gt(invitations.expiresAt, new Date())
        )
      )
      .returning({ id: invitations.id });

    if (!acceptedInvitation) {
      // Compensate if another request consumed the invitation
      await db
        .delete(companyMemberships)
        .where(eq(companyMemberships.id, createdMembershipId));

      createdMembershipId = null;

      return NextResponse.json(
        {
          success: false,
          message: "This invitation has already been used",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "You have successfully joined the company",
      membership,
    });

  } catch (error) {
    // Compensating cleanup if invitation update failed
    if (createdMembershipId) {
      try {
        await db
          .delete(companyMemberships)
          .where(eq(companyMemberships.id, createdMembershipId));
      } catch (cleanupError) {
        console.error("Membership cleanup failed:", cleanupError);
      }
    }

    console.error("POST /api/invitations/accept error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to accept invitation",
      },
      { status: 500 }
    );
  }
}
