import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export function credentials() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  if (!url.startsWith("https://") || !key.startsWith("sb_publishable_"))
    throw new Error(
      "Use the public Supabase application key, never a private key",
    );
  return { url, key };
}
export async function serverClient() {
  const c = credentials();
  if (!c) throw new Error("SETUP_REQUIRED");
  const jar = await cookies();
  return createServerClient(c.url, c.key, {
    cookieOptions: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => {
        try {
          for (const { name, value, options } of values)
            jar.set(name, value, options);
        } catch {
          /* Read-only Server Component: proxy performs refresh. */
        }
      },
    },
  });
}
export function publicClient() {
  const c = credentials();
  return c
    ? createClient(c.url, c.key, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;
}
export async function requireAdmin() {
  const db = await serverClient();
  const {
    data: { user },
    error,
  } = await db.auth.getUser();
  if (error || !user) throw new Error("UNAUTHORIZED");
  const { data, error: roleError } = await db
    .from("portfolio_admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (roleError || !data) throw new Error("FORBIDDEN");
  return { db, user };
}
