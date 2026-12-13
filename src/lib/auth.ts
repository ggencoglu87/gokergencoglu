import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import argon2 from "argon2";

const cookieName = "portfolio_admin";
function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) throw new Error("AUTH_SECRET must be at least 32 characters");
  return new TextEncoder().encode(value);
}
export async function verifyPassword(password: string) {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash) return false;
  try { return await argon2.verify(hash, password); } catch { return false; }
}
export async function setSession() {
  const jwt = await new SignJWT({ role: "admin", email: process.env.ADMIN_EMAIL })
    .setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("8h").sign(secret());
  const jar = await cookies();
  jar.set(cookieName, jwt, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 8 * 60 * 60 });
}
export async function clearSession() {
  const jar = await cookies(); jar.delete(cookieName);
}
export async function isAdmin() {
  try {
    const token = (await cookies()).get(cookieName)?.value;
    if (!token) return false;
    const { payload } = await jwtVerify(token, secret(), {algorithms:["HS256"]});
    return payload.role === "admin" && payload.email === process.env.ADMIN_EMAIL;
  } catch { return false; }
}
export function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  return !!origin && !!host && new URL(origin).host === host;
}
export function unauthorized() { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }

