
import { NextResponse } from "next/server";
import { randomBytes, createHash } from "crypto";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import {
    users,
    companyMemberships,
    invitations,
} from "@/db/schema";

import { requireApiAuth } from "@/lib/api-auth";

const invitationSchema = z.object({
    companyId: z.string().uuid(),
    email: z.string().trim().email().max(255),
    designation: z.string().trim().max(150).optional().nullable(),
    role: z.enum(["employee", "team_lead", "manager"]).default("employee"),
});

function hashToken(token) {
    return createHash("sha256").update(token).digest("hex");
}

export async function POST(request) {
    try {
        // 1. Authenticate user
        const { user, response } = await requireApiAuth();

        if (response) return response;

        // 2. Validate request body
        const body = await request.json();
        const validation = invitationSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid invitation details",
                    errors: validation.error.flatten(),
                },
                { status: 400 }
            );
        }

        const { companyId, designation, role } = validation.data;
        const email = validation.data.email.toLowerCase();

        // 3. Verify admin membership
        const [adminMembership] = await db
            .select({
                id: companyMemberships.id,
                role: companyMemberships.role,
            })
            .from(companyMemberships)
            .where(
                and(
                    eq(companyMemberships.companyId, companyId),
                    eq(companyMemberships.userId, user.id),
                    eq(companyMemberships.status, "active")
                )
            )
            .limit(1);

        if (!adminMembership || adminMembership.role !== "admin") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Only company admins can invite employees",
                },
                { status: 403 }
            );
        }

        // 4. Check whether the user already belongs to this company
        const [existingUser] = await db
            .select({ id: users.id })
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

        if (existingUser) {
            const [existingMembership] = await db
                .select({ id: companyMemberships.id })
                .from(companyMemberships)
                .where(
                    and(
                        eq(companyMemberships.companyId, companyId),
                        eq(companyMemberships.userId, existingUser.id)
                    )
                )
                .limit(1);

            if (existingMembership) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This user already has a membership in this company",
                    },
                    { status: 409 }
                );
            }
        }

        // 5. Check for an existing unexpired pending invitation
        const [existingInvitation] = await db
            .select({
                id: invitations.id,
                expiresAt: invitations.expiresAt,
            })
            .from(invitations)
            .where(
                and(
                    eq(invitations.companyId, companyId),
                    eq(invitations.email, email),
                    eq(invitations.status, "pending")
                )
            )
            .limit(1);

        const now = new Date();

        if (
            existingInvitation &&
            new Date(existingInvitation.expiresAt) > now
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "An active invitation already exists for this email",
                },
                { status: 409 }
            );
        }

        // 6. Generate secure invitation token
        const token = randomBytes(32).toString("hex");
        const tokenHash = hashToken(token);

        const expiresAt = new Date(
            Date.now() + 7 * 24 * 60 * 60 * 1000
        );

        // 7. Save invitation
        const [invitation] = await db
            .insert(invitations)
            .values({
                companyId,
                email,
                designation: designation || null,
                role,
                departmentId: null,
                managerId: null,
                invitedBy: adminMembership.id,
                tokenHash,
                status: "pending",
                expiresAt,
            })
            .returning({
                id: invitations.id,
                email: invitations.email,
                role: invitations.role,
                expiresAt: invitations.expiresAt,
            });

        // 8. Temporary development link.
        // Replace this with email delivery before production.
        const baseUrl =
            process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

      const invitationUrl =
    `${baseUrl}/invitations/accept?token=${token}`;

        return NextResponse.json(
            {
                success: true,
                message: "Employee invitation created successfully",
                invitation,
                invitationUrl,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("POST /api/companies/invitations error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to create employee invitation",
            },
            { status: 500 }
        );
    }
}






export async function GET(request) {
  try {
    const { user, response } = await requireApiAuth();

    if (response) return response;

    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get("companyId");

    if (!companyId) {
      return NextResponse.json(
        {
          success: false,
          message: "Company ID is required.",
        },
        { status: 400 }
      );
    }

    // Verify that the current user is an active admin.
    const [membership] = await db
      .select({
        id: companyMemberships.id,
      })
      .from(companyMemberships)
      .where(
        and(
          eq(companyMemberships.companyId, companyId),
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
          message: "You are not authorized to view these invitations.",
        },
        { status: 403 }
      );
    }

    // Do not expose tokenHash in the API response.
    const companyInvitations = await db
      .select({
        id: invitations.id,
        email: invitations.email,
        designation: invitations.designation,
        role: invitations.role,
        status: invitations.status,
        createdAt: invitations.createdAt,
        expiresAt: invitations.expiresAt,
        acceptedAt: invitations.acceptedAt,
      })
      .from(invitations)
      .where(eq(invitations.companyId, companyId))
      .orderBy(desc(invitations.createdAt));

    return NextResponse.json({
      success: true,
      invitations: companyInvitations,
    });
  } catch (error) {
    console.error("GET COMPANY INVITATIONS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch invitations.",
      },
      { status: 500 }
    );
  }
}
