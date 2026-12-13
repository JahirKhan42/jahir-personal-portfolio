import "server-only";
import { seed } from "./seed";
import { portfolioSchema, type Portfolio } from "./model";
import { publicClient, requireAdmin } from "./supabase";

export async function published(): Promise<Portfolio> {
  const db = publicClient();
  if (!db) return seed;
  const { data, error } = await db
    .from("portfolio_published")
    .select("data")
    .eq("id", 1)
    .maybeSingle();
  if (error) {
    console.error("Portfolio content could not be read");
    return seed;
  }
  return data ? portfolioSchema.parse(data.data) : seed;
}
export async function draft() {
  const { db, user } = await requireAdmin();
  const { data, error } = await db
    .from("portfolio_draft")
    .select("data,revision,updated_at")
    .eq("id", 1)
    .single();
  if (error) throw new Error("DATABASE_NOT_READY");
  return {
    content: data.data ? portfolioSchema.parse(data.data) : seed,
    revision: data.revision as number,
    email: user.email,
  };
}
