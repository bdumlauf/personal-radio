import { cookies } from "next/headers";
import { createServiceClient } from "./supabase-server";

const COOKIE_NAME = "pr_session";

function sign(value: string, secret: string): string {
  // Simple HMAC-like signing using Web Crypto isn't available synchronously,
  // so we use a basic hash. For production, use jose or similar.
  const encoder = new TextEncoder();
  const data = encoder.encode(value + secret);
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data[i];
    hash = ((hash << 5) - hash + char) | 0;
  }
  return `${value}.${hash.toString(36)}`;
}

function verify(signed: string, secret: string): string | null {
  const lastDot = signed.lastIndexOf(".");
  if (lastDot === -1) return null;
  const value = signed.substring(0, lastDot);
  if (sign(value, secret) === signed) return value;
  return null;
}

export async function setSession(creatorId: string) {
  const secret = process.env.SESSION_SECRET!;
  const signed = sign(creatorId, secret);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, signed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export async function getSession(): Promise<string | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(COOKIE_NAME);
  if (!cookie) return null;
  const secret = process.env.SESSION_SECRET!;
  return verify(cookie.value, secret);
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCreator() {
  const creatorId = await getSession();
  if (!creatorId) return null;
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("creators")
    .select("*")
    .eq("id", creatorId)
    .single();
  return data;
}
