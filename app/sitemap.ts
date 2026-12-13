import type { MetadataRoute } from "next";
import { published } from "@/lib/content";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const d = await published();
  const origin = process.env.SITE_URL || "http://localhost:3000";
  return [
    { url: origin },
    ...d.projects.map((p) => ({ url: `${origin}/projects/${p.id}` })),
  ];
}
