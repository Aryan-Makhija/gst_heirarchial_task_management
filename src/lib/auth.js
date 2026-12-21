// import "server-only";

// import { cookies } from "next/headers";
// import { randomBytes, createHash } from "crypto";
// import { and, eq, gt } from "drizzle-orm";

// import { db } from "@/db";
// import { sessions, users } from "@/db/schema";


// const SESSION_COOKIE_NAME = "session";
// const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

// function hashToken(token) {
//   return createHash("sha256").update(token).digest("hex");
// }

// // Create a new database-backed session
// export async function createSession(userId) {
//   const token = randomBytes(32).toString("hex");
//   const tokenHash = hashToken(token);

//   const expiresAt = new Date(Date.now() + SESSION_DURATION);

//   await db.insert(sessions).values({
//     userId,
//     tokenHash,
//     expiresAt,
//   });

//   const cookieStore = await cookies();

//   cookieStore.set(SESSION_COOKIE_NAME, token, {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === "production",
//     sameSite: "lax",
//     path: "/",
//     expires: expiresAt,
//   });
// }

// // Get the currently authenticated user
// export async function getCurrentUser() {

//   const cookieStore = await cookies();
//   const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

//   if (!token) return null;

//   const tokenHash = hashToken(token);

//   const [result] = await db
//     .select({
//       id: users.id,
//       name: users.name,
//       email: users.email,
//       isVerified: users.isVerified,
//     })
//     .from(sessions)
//     .innerJoin(users, eq(sessions.userId, users.id))
//     .where(
//       and(
//         eq(sessions.tokenHash, tokenHash),
//         gt(sessions.expiresAt, new Date())
//       )
//     )
//     .limit(1);

//   if (!result) {
//     await db
//       .delete(sessions)
//       .where(eq(sessions.tokenHash, tokenHash));

//     return null;
//   }

//   return result;
// }
// // Destroy the current session
// export async function deleteSession() {
//   const cookieStore = await cookies();
//   const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

//   if (token) {
//     const tokenHash = hashToken(token);

//     await db
//       .delete(sessions)
//       .where(eq(sessions.tokenHash, tokenHash));
//   }

//   cookieStore.delete(SESSION_COOKIE_NAME);
// }





import "server-only";

import { cookies } from "next/headers";
import { connection } from "next/server";
import { randomBytes, createHash } from "crypto";
import { and, eq, gt } from "drizzle-orm";

import { db } from "@/db";
import { sessions, users } from "@/db/schema";

const SESSION_COOKIE_NAME = "session";
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

// Create a new database-backed session
export async function createSession(userId) {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);

  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  await db.insert(sessions).values({
    userId,
    tokenHash,
    expiresAt,
  });

  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

// Get the currently authenticated user
export async function getCurrentUser() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) return null;

  const tokenHash = hashToken(token);

  const [result] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      isVerified: users.isVerified,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(
      and(
        eq(sessions.tokenHash, tokenHash),
        gt(sessions.expiresAt, new Date())
      )
    )
    .limit(1);

  if (!result) {
    await db
      .delete(sessions)
      .where(eq(sessions.tokenHash, tokenHash));

    cookieStore.delete(SESSION_COOKIE_NAME);

    return null;
  }

  return result;
}

// Destroy the current session
export async function deleteSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    const tokenHash = hashToken(token);

    await db
      .delete(sessions)
      .where(eq(sessions.tokenHash, tokenHash));
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}
