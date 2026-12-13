# Architecture

Next.js App Router server-renders the public portfolio and project pages. React powers only the private studio and login forms. Supabase handles Auth, Postgres and Storage; no separate media vendor is required.

One typed Portfolio document contains profile, ordered collections, social links, theme choices, section visibility/order and SEO. lib/model.ts validates all route writes with Zod. lib/seed.ts imports previously public owner content for first setup/fallback. The original source is retained in reference/previous-portfolio.ts for provenance; no new credentials or employment claims were added. A known stale customer-service 'Present' label was changed to a start date rather than inventing an end month.

portfolio_draft and portfolio_published are separate singleton rows. Save/publish uses a security-invoker PostgreSQL transaction with optimistic revision matching. Saving newer drafts cannot leak into public reads. Public pages are dynamic; publication does not rebuild the website.

Supabase SSR keeps sessions in HttpOnly cookies. Next.js proxy refreshes sessions on admin/API paths. Each privileged handler verifies the user remotely and checks the protected membership table. CSRF origin checks apply to writes.

The image flow uses browser decode/resize/encode to WebP, XHR transport progress, server size/MIME/signature validation, then authenticated Supabase Storage upload. Transport completion changes to a saving indicator. Browser compression is not trusted as authorization. The bucket separately enforces size/type and administrator/folder RLS. URLs are public; do not upload confidential material.

Theme controls are constrained choices (dark/light, blue/cyan/violet, modern/editorial, portrait shape) rather than arbitrary script/CSS injection. Section headings, visibility and order are editable. Form state is local until saved; no fake upload or persistence success is supplied.
