import { NextResponse } from "next/server";
import { draft } from "@/lib/content";
import { requireAdmin } from "@/lib/supabase";
import { portfolioSchema } from "@/lib/model";
import { fail, sameOrigin } from "@/lib/http";
export async function GET() {
  try {
    return NextResponse.json(await draft(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    return fail(e);
  }
}
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const { db } = await requireAdmin();
    if (Number(request.headers.get("content-length")) > 500000)
      return NextResponse.json(
        { error: "Portfolio content is too large." },
        { status: 413 },
      );
    const body = await request.text();
    if (body.length > 500000)
      return NextResponse.json(
        { error: "Portfolio content is too large." },
        { status: 413 },
      );
    const input = JSON.parse(body);
    const result = portfolioSchema.safeParse(input.content);
    if (!result.success)
      return NextResponse.json(
        {
          error: result.error.issues
            .map((i) => `${i.path.join(".")}: ${i.message}`)
            .slice(0, 4)
            .join("\n"),
        },
        { status: 400 },
      );
    if (
      !Number.isSafeInteger(input.revision) ||
      input.revision < 0 ||
      typeof input.publish !== "boolean"
    )
      return NextResponse.json(
        { error: "Invalid save request." },
        { status: 400 },
      );
    const { data, error } = await db.rpc("save_portfolio", {
      p_data: result.data,
      p_expected_revision: input.revision,
      p_publish: input.publish,
    });
    if (error) {
      if (error.code === "40001")
        return NextResponse.json(
          {
            error:
              "This portfolio changed in another tab. Reload before editing again.",
          },
          { status: 409 },
        );
      throw error;
    }
    return NextResponse.json(
      { revision: data, published: input.publish },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return fail(e);
  }
}
