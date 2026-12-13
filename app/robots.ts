import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const origin = process.env.SITE_URL || "http://localhost:3000";
  return {
    rules:
      process.env.SITE_INDEXABLE === "true" &&
      process.env.VERCEL_ENV !== "preview"
        ? { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }
        : { userAgent: "*", disallow: "/" },
    sitemap: origin + "/sitemap.xml",
  };
}
