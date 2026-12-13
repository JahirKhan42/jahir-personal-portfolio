import { published } from "@/lib/content";
import { Portfolio } from "@/components/Portfolio";
import type { Metadata } from "next";
export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const data = await published();
  const origin = process.env.SITE_URL || "http://localhost:3000";
  return {
    title: data.seo.title,
    description: data.seo.description,
    metadataBase: new URL(origin),
    alternates: { canonical: "/" },
    robots:
      process.env.SITE_INDEXABLE === "true" &&
      process.env.VERCEL_ENV !== "preview"
        ? { index: true, follow: true }
        : { index: false, follow: false },
    openGraph: {
      title: data.seo.title,
      description: data.seo.description,
      url: origin,
      type: "website",
      images: data.profile.photo ? [data.profile.photo] : [],
    },
    twitter: { card: "summary_large_image" },
  };
}
export default async function Home() {
  const data = await published();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: data.profile.name,
            description: data.profile.role,
            url: process.env.SITE_URL,
            sameAs: data.links.map((l) => l.url),
          }).replace(/</g, "\\u003c"),
        }}
      />
      <Portfolio data={data} />
    </>
  );
}
