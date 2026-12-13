import { NextResponse } from "next/server";
import { serverClient, requireAdmin } from "@/lib/supabase";
import { sameOrigin, fail } from "@/lib/http";
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const data = await request.json();
    const db = await serverClient();
    if (data.action === "password") {
      const { user } = await requireAdmin();
      if (
        typeof data.currentPassword !== "string" ||
        typeof data.newPassword !== "string" ||
        data.newPassword.length < 12 ||
        data.newPassword.length > 200
      )
        return NextResponse.json(
          { error: "Use a new password of 12–200 characters." },
          { status: 400 },
        );
      const verified = await db.auth.signInWithPassword({
        email: user.email!,
        password: data.currentPassword,
      });
      if (verified.error)
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 401 },
        );
      const { error } = await db.auth.updateUser({
        password: data.newPassword,
      });
      if (error)
        return NextResponse.json(
          {
            error:
              "Password could not be changed. Choose another password or retry.",
          },
          { status: 400 },
        );
      return NextResponse.json(
        { ok: true },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    if (data.action === "logout") {
      const { error } = await db.auth.signOut();
      if (error) throw error;
      return NextResponse.json(
        { ok: true },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    if (
      typeof data.email !== "string" ||
      data.email.length > 200 ||
      typeof data.password !== "string" ||
      data.password.length > 200
    )
      return NextResponse.json(
        { error: "Enter your email and password." },
        { status: 400 },
      );
    const { data: auth, error } = await db.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });
    if (error || !auth.user)
      return NextResponse.json(
        { error: "Sign-in failed. Check your email and password." },
        { status: 401 },
      );
    const { data: admin } = await db
      .from("portfolio_admins")
      .select("user_id")
      .eq("user_id", auth.user.id)
      .maybeSingle();
    if (!admin) {
      await db.auth.signOut();
      return NextResponse.json(
        { error: "This account is not a portfolio administrator." },
        { status: 403 },
      );
    }
    return NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return fail(e);
  }
}
