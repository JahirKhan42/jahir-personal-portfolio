import { describe, it, expect } from "vitest";
import { portfolioSchema, externalUrl, slugify } from "../lib/model";
import { seed } from "../lib/seed";
import { imageExtension } from "../lib/media";
describe("Portfolio input boundary", () => {
  it("accepts the imported owner content", () =>
    expect(portfolioSchema.safeParse(seed).success).toBe(true));
  it("rejects executable, insecure and credential links", () => {
    for (const url of [
      "javascript:alert(1)",
      "data:text/html,x",
      "http://test.com", "https://user:password@test.com",
    ])
      expect(externalUrl.safeParse(url).success).toBe(false);
  });
  it("rejects duplicate sections and project addresses", () => {
    const d = structuredClone(seed);
    d.theme.sections[0] = d.theme.sections[1];
    expect(portfolioSchema.safeParse(d).success).toBe(false);
    d.theme = seed.theme;
    d.projects.push(d.projects[0]);
    expect(portfolioSchema.safeParse(d).success).toBe(false);
  });
  it("rejects off-provider uploaded image URLs", () => {
    const d = structuredClone(seed);
    d.profile.photo = "https://evil.example/tracker.svg";
    expect(portfolioSchema.safeParse(d).success).toBe(false);
  });
  it("bounds page and collection input size", () => {
    const d = structuredClone(seed);
    d.profile.name = "A".repeat(101);
    expect(portfolioSchema.safeParse(d).success).toBe(false);
  });
  it("creates predictable safe project addresses", () =>
    expect(slugify("My New Project!")).toBe("my-new-project"));
  it("rejects a MIME-only disguised upload", () =>
    expect(
      imageExtension(new TextEncoder().encode('<svg onload="x">'), "image/png"),
    ).toBeNull());
  it("recognizes supported file signatures", () => {
    expect(imageExtension(new Uint8Array([255, 216, 255]), "image/jpeg")).toBe(
      "jpg",
    );
    expect(
      imageExtension(new TextEncoder().encode("RIFF0000WEBP"), "image/webp"),
    ).toBe("webp");
  });
});
