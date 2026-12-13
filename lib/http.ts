import { NextResponse } from "next/server";
export function fail(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  const status =
    message === "UNAUTHORIZED"
      ? 401
      : message === "FORBIDDEN"
        ? 403
        : message === "SETUP_REQUIRED"
          ? 503
          : 500;
  return NextResponse.json(
    {
      error:
        status === 500
          ? "The request could not be completed. Please retry."
          : message === "SETUP_REQUIRED"
            ? "Database setup is not complete."
            : status === 401
              ? "Please sign in again."
              : "Administrator access required.",
    },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin)
    throw new Error("FORBIDDEN");
}
