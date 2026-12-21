
import { NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import {
    companies,
    companyMemberships,
    gstVerifications,
} from "@/db/schema";

import { requireApiAuth } from "@/lib/api-auth";

const registrationSchema = z.object({
    verificationId: z.string().uuid(),
    confirmed: z.literal(true),
});

const taxpayerSchema = z.object({
    gstin: z.string().length(15),
    legalName: z.string().min(1),
    tradeName: z.string().nullable().optional(),
    registrationDate: z.string().nullable().optional(),
    gstRegistrationStatus: z.string().min(1),
    constitution: z.string().nullable().optional(),
    principalPlace: z.record(z.string(), z.unknown()).nullable().optional(),
});

export async function POST(request) {
    let createdCompanyId = null;
    let createdMembershipId = null;

    try {
        // 1. Authenticate the user
        const { user, response } = await requireApiAuth();

        if (response) return response;

        // 2. Validate request
        const body = await request.json();
        const validation = registrationSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid company registration request.",
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const { verificationId } = validation.data;

        // 3. Retrieve the successful verification belonging to this user
        const [verification] = await db
            .select()
            .from(gstVerifications)
            .where(
                and(
                    eq(gstVerifications.id, verificationId),
                    eq(gstVerifications.verifiedBy, user.id),
                    eq(gstVerifications.status, "success"),
                    isNull(gstVerifications.companyId)
                )
            )
            .limit(1);

        if (!verification) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "No eligible GST verification was found. Please verify your GSTIN again.",
                },
                { status: 404 }
            );
        }

        // 4. Validate the taxpayer snapshot stored by the verification API
        const taxpayerValidation = taxpayerSchema.safeParse(
            verification.taxpayerDetails
        );

        if (!taxpayerValidation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Stored taxpayer details are incomplete or invalid.",
                },
                { status: 422 }
            );
        }

        const taxpayer = taxpayerValidation.data;

        // Ensure the GSTIN in the verification record and taxpayer
        // snapshot are consistent.
        if (taxpayer.gstin !== verification.gstin) {
            return NextResponse.json(
                {
                    success: false,
                    message: "GSTIN verification data does not match.",
                },
                { status: 422 }
            );
        }

        // 5. Check whether this GSTIN is already registered
        const [existingCompany] = await db
            .select({ id: companies.id })
            .from(companies)
            .where(eq(companies.gstin, taxpayer.gstin))
            .limit(1);

        if (existingCompany) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This GSTIN is already registered.",
                },
                { status: 409 }
            );
        }

        // 6. Create the company using verified taxpayer information
        const [newCompany] = await db
            .insert(companies)
            .values({
                gstin: taxpayer.gstin,
                legalName: taxpayer.legalName,
                tradeName: taxpayer.tradeName ?? null,
                registrationDate: taxpayer.registrationDate ?? null,
                gstRegistrationStatus: taxpayer.gstRegistrationStatus,
                constitution: taxpayer.constitution ?? null,
                principalPlace: taxpayer.principalPlace ?? {},
            })
            .returning({
                id: companies.id,
                gstin: companies.gstin,
                legalName: companies.legalName,
            });

        createdCompanyId = newCompany.id;

        // 7. Create the owner membership
        const [membership] = await db
            .insert(companyMemberships)
            .values({
                companyId: newCompany.id,
                userId: user.id,
                role: "admin",
                status: "active",
            })
            .returning({
                id: companyMemberships.id,
            });

        createdMembershipId = membership.id;

        // 8. Mark the verification as confirmed and associated
        await db
            .update(gstVerifications)
            .set({
                companyId: newCompany.id,
                confirmedAt: new Date(),
            })
            .where(
                and(
                    eq(gstVerifications.id, verification.id),
                    isNull(gstVerifications.companyId)
                )
            );

        return NextResponse.json(
            {
                success: true,
                message: "Company registered successfully.",
                company: newCompany,
                membershipId: membership.id,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Company registration error:", error);

        // Neon HTTP operations are not being wrapped in an interactive
        // transaction here. Attempt cleanup if a later insert/update fails.
        try {
            if (createdMembershipId) {
                await db
                    .delete(companyMemberships)
                    .where(eq(companyMemberships.id, createdMembershipId));
            }

            if (createdCompanyId) {
                await db
                    .delete(companies)
                    .where(eq(companies.id, createdCompanyId));
            }
        } catch (cleanupError) {
            console.error("Company registration cleanup error:", cleanupError);
        }

        if (error?.code === "23505") {
            return NextResponse.json(
                {
                    success: false,
                    message: "This GSTIN or company membership is already registered.",
                },
                { status: 409 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Unable to register company.",
            },
            { status: 500 }
        );
    }
}
