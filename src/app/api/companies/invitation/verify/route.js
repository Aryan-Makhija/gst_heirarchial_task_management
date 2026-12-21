
import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import {
  invitations,
  companies,
  companyMemberships,
  users,
} from "@/db/schema";

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export async function GET(request) {
  try {
    // 1. Read invitation token
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid invitation link",
        },
        { status: 400 }
      );
    }

    // 2. Hash the token before querying the database
    const tokenHash = hashToken(token);

    // 3. Find invitation and related company details
    const [result] = await db
      .select({
        invitation: {
          id: invitations.id,
          email: invitations.email,
          role: invitations.role,
          designation: invitations.designation,
          status: invitations.status,
          expiresAt: invitations.expiresAt,
        },
        company: {
          id: companies.id,
          legalName: companies.legalName,
          tradeName: companies.tradeName,
        },
        invitedBy: {
          name: users.name,
        },
      })
      .from(invitations)
      .innerJoin(
        companies,
        eq(invitations.companyId, companies.id)
      )
      .innerJoin(
        companyMemberships,
        eq(invitations.invitedBy, companyMemberships.id)
      )
      .innerJoin(
        users,
        eq(companyMemberships.userId, users.id)
      )
      .where(eq(invitations.tokenHash, tokenHash))
      .limit(1);

    if (!result) {
      return NextResponse.json(
        {
          success: false,
          message: "Invitation not found or invalid",
        },
        { status: 404 }
      );
    }

    // 4. Check invitation status
    if (result.invitation.status !== "pending") {
      return NextResponse.json(
        {
          success: false,
          message: "This invitation is no longer available",
        },
        { status: 410 }
      );
    }

    // 5. Check expiration
    if (new Date(result.invitation.expiresAt) <= new Date()) {
      return NextResponse.json(
        {
          success: false,
          message: "This invitation has expired",
        },
        { status: 410 }
      );
    }

    // 6. Return safe invitation details
    return NextResponse.json({
      success: true,
      message: "Invitation is valid",
      invitation: result.invitation,
      company: result.company,
      invitedBy: result.invitedBy,
    });

  } catch (error) {
    console.error("GET /api/invitations/verify error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to verify invitation",
      },
      { status: 500 }
    );
  }
}
