
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { companies, companyMemberships } from "@/db/schema";
import { requireApiAuth } from "@/lib/api-auth";

export async function GET() {
  try {
    // 1. Authenticate the user
    const { user, response } = await requireApiAuth();

    if (response) return response;

    // 2. Find all active company memberships
    const memberships = await db
      .select({
        membership: {
          id: companyMemberships.id,
          role: companyMemberships.role,
          status: companyMemberships.status,
          departmentId: companyMemberships.departmentId,
          managerId: companyMemberships.managerId,
          designation: companyMemberships.designation,
          joinedAt: companyMemberships.joinedAt,
        },
        company: {
          id: companies.id,
          gstin: companies.gstin,
          legalName: companies.legalName,
          tradeName: companies.tradeName,
          registrationDate: companies.registrationDate,
          gstRegistrationStatus: companies.gstRegistrationStatus,
          constitution: companies.constitution,
        },
      })
      .from(companyMemberships)
      .innerJoin(
        companies,
        eq(companyMemberships.companyId, companies.id)
      )
      .where(
        and(
          eq(companyMemberships.userId, user.id),
          eq(companyMemberships.status, "active")
        )
      );

    // 3. Return the user's company memberships
    return NextResponse.json({
      success: true,
      count: memberships.length,
      memberships,
    });

  } catch (error) {
    console.error("GET /api/companies/me error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch company details",
      },
      { status: 500 }
    );
  }
}
