import { published } from "@/lib/content";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await published();
  const item = data.projects.find((p) => p.id === slug);
  return {
    title: item ? `${item.title} | ${data.profile.name}` : "Project not found",
    description: item?.description.slice(0, 200),
    robots: {
      index:
        process.env.SITE_INDEXABLE === "true" &&
        process.env.VERCEL_ENV !== "preview",
      follow: true,
    },
    alternates: {
      canonical: `${process.env.SITE_URL || "http://localhost:3000"}/projects/${slug}`,
    },
  };
}
export default async function Project({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await published();
  const p = data.projects.find((p) => p.id === slug);
  if (!p) notFound();
  return (
    <main
      className={`portfolio mode-${data.theme.mode} accent-${data.theme.accent} project-detail`}
    >
      <div className="shell">
        <a className="text-link" href="/#projects">
          <ArrowLeft size={17} />
          All projects
        </a>
        <p className="eyebrow">{p.subtitle}</p>
        <h1>{p.title}</h1>
        {p.image && (
          <img
            className="detail-image"
            src={p.image}
            alt={`${p.title} project cover`}
            width="1200"
            height="700"
          />
        )}
        <div className="tags">
          {p.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <p className="preline large-copy muted">{p.description}</p>
        <div className="hero-actions">
          {p.url && (
            <a
              className="button primary"
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open project
              <ArrowUpRight size={17} />
            </a>
          )}
          {p.repo && (
            <a
              className="button quiet"
              href={p.repo}
              target="_blank"
              rel="noopener noreferrer"
            >
              Source code
              <ArrowUpRight size={17} />
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
