import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function requireApiAuth() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      user: null,
      response: NextResponse.json(
        {
          success: false,
          message: "Authentication required",
        },
        { status: 401 }
      ),
    };
  }

  return {
    user,
    response: null,
  };
}