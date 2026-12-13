import { z } from "zod";

const text = (max = 500) => z.string().trim().max(max);
export const externalUrl = z.union([
  z.literal(""),
  z
    .url()
    .refine(
      (v) => new URL(v).protocol === "https:" && !new URL(v).username && !new URL(v).password,
      "Use a full https:// link",
    ),
]);
export const imageUrl = z
  .string()
  .max(1500)
  .refine(
    (v) =>
      !v ||
      /^\/images\/[a-zA-Z0-9/_.-]+$/.test(v) ||
      (() => {
        try {
          const u = new URL(v);
          return (
            u.protocol === "https:" &&
            u.hostname.endsWith(".supabase.co") &&
            u.pathname.startsWith("/storage/v1/object/public/portfolio-media/")
          );
        } catch {
          return false;
        }
      })(),
    "Choose an uploaded image",
  );
export const entrySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,80}$/),
  title: text(180).min(1),
  subtitle: text(180),
  period: text(120),
  description: text(5000),
  tags: z.array(text(80).min(1)).max(40),
  image: imageUrl,
  url: externalUrl,
  repo: externalUrl,
});
export const sectionIds = [
  "projects",
  "about",
  "experience",
  "skills",
  "education",
  "certificates",
  "science",
  "contact",
] as const;
export const collectionIds = [
  "projects",
  "experience",
  "skills",
  "education",
  "certificates",
] as const;
export type Collection = (typeof collectionIds)[number];
export const portfolioSchema = z
  .object({
    profile: z.object({
      name: text(100).min(1),
      brand: text(50).min(1),
      role: text(180).min(1),
      heroTitle: text(180).min(1),
      aboutHeading: text(180),
      scienceHeading: text(180),
      projectIntro: text(500),
      eyebrow: text(120),
      summary: text(1600),
      location: text(160),
      email: z.email().max(200),
      availability: text(300),
      photo: imageUrl,
      about: text(6000),
      scienceTitle: text(160),
      scienceText: text(4000),
    }),
    theme: z.object({
      mode: z.enum(["dark", "light"]),
      accent: z.enum(["blue", "cyan", "violet"]),
      font: z.enum(["modern", "editorial"]),
      portrait: z.enum(["square", "rounded"]),
      sections: z
        .array(
          z.object({
            id: z.enum(sectionIds),
            title: text(120).min(1),
            visible: z.boolean(),
          }),
        )
        .length(sectionIds.length)
        .refine(
          (items) => new Set(items.map((i) => i.id)).size === sectionIds.length,
          "Each section must appear once",
        ),
    }),
    links: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z0-9-]{1,80}$/),
          label: text(80).min(1),
          url: externalUrl.refine(Boolean, "Add a link"),
        }),
      )
      .max(20),
    projects: z.array(entrySchema).max(60),
    experience: z.array(entrySchema).max(40),
    skills: z.array(entrySchema).max(30),
    education: z.array(entrySchema).max(30),
    certificates: z.array(entrySchema).max(40),
    seo: z.object({ title: text(160).min(1), description: text(300).min(1) }),
  })
  .superRefine((data, ctx) => {
    for (const key of [...collectionIds, "links"] as const) {
      if (new Set(data[key].map((v) => v.id)).size !== data[key].length)
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: "Items need unique IDs",
        });
    }
  });
export type Portfolio = z.infer<typeof portfolioSchema>;
export type Entry = z.infer<typeof entrySchema>;
export function slugify(value: string) {
  return (
    value
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 65) || "project"
  );
}
export function blankEntry(): Entry {
  return {
    id: crypto.randomUUID(),
    title: "Untitled",
    subtitle: "",
    period: "",
    description: "",
    tags: [],
    image: "",
    url: "",
    repo: "",
  };
}
