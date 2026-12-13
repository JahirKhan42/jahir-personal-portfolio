import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase";
import { fail, sameOrigin } from "@/lib/http";
import { MAX_IMAGE_BYTES, imageExtension } from "@/lib/media";
const bucket = "portfolio-media";
export async function GET() {
  try {
    const { db, user } = await requireAdmin();
    const { data, error } = await db.storage
      .from(bucket)
      .list(user.id, {
        limit: 100,
        sortBy: { column: "created_at", order: "desc" },
      });
    if (error) throw error;
    return NextResponse.json(
      {
        files: data.map((f) => ({
          name: f.name,
          path: `${user.id}/${f.name}`,
          url: db.storage.from(bucket).getPublicUrl(`${user.id}/${f.name}`).data
            .publicUrl,
          size: f.metadata?.size,
        })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return fail(e);
  }
}
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const { db, user } = await requireAdmin();
    if (
      Number(request.headers.get("content-length")) >
      MAX_IMAGE_BYTES + 100000
    )
      return NextResponse.json(
        { error: "Use an image smaller than 2 MB." },
        { status: 413 },
      );
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || !file.size || file.size > MAX_IMAGE_BYTES)
      return NextResponse.json(
        { error: "Choose an image smaller than 2 MB." },
        { status: 400 },
      );
    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext = imageExtension(bytes, file.type);
    if (!ext)
      return NextResponse.json(
        { error: "Only valid JPG, PNG and WebP images are accepted." },
        { status: 400 },
      );
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
    const { error } = await db.storage
      .from(bucket)
      .upload(path, bytes, {
        contentType: file.type,
        upsert: false,
        cacheControl: "31536000",
      });
    if (error) throw error;
    return NextResponse.json(
      { path, url: db.storage.from(bucket).getPublicUrl(path).data.publicUrl },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return fail(e);
  }
}
export async function DELETE(request: Request) {
  try {
    sameOrigin(request);
    const { db, user } = await requireAdmin();
    const { path } = await request.json();
    if (
      typeof path !== "string" ||
      !new RegExp(`^${user.id}/[a-f0-9-]+\\.(webp|png|jpg)$`).test(path)
    )
      return NextResponse.json({ error: "Invalid file." }, { status: 400 });
    const url = db.storage.from(bucket).getPublicUrl(path).data.publicUrl;
    const [draft, published] = await Promise.all([
      db.from("portfolio_draft").select("data").eq("id", 1).single(),
      db.from("portfolio_published").select("data").eq("id", 1).maybeSingle(),
    ]);
    if (draft.error || published.error)
      throw new Error("Reference check failed");
    if (
      [draft.data?.data, published.data?.data].some((data) =>
        JSON.stringify(data ?? {}).includes(url),
      )
    )
      return NextResponse.json(
        {
          error:
            "This image is in use. Remove it from the draft and publish those changes first.",
        },
        { status: 409 },
      );
    const { error } = await db.storage.from(bucket).remove([path]);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
