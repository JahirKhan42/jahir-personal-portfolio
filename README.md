# Jahir Portfolio Studio 2.0

An independent Next.js portfolio with a private, mobile-friendly editor. The owner's previous portfolio supplies the initial biography, projects and profile image. This rebuild is on a feature branch; the existing production site has not been replaced.

## Current checkpoint
Public site and editor implementation, Supabase migration and media integration code exist. Twelve validation/PostgreSQL policy tests, TypeScript and production build passed before final formatting. The production-dependency audit returned zero advisories. The separate free Supabase project is ACTIVE_HEALTHY, its migration is applied, RLS is enabled, initial public data contains four projects, and the security advisor returned no lints.

The owner Auth account, real browser login, profile-image upload/optimization, private draft preview, publication without redeployment and session persistence across reload are verified. Broader phone/accessibility/performance and remaining CRUD/account tests are pending. GitHub and Vercel access are now connected. An isolated hosted preview is ready at https://jahir-portfolio-studio-sciencewithjahir.vercel.app behind default Vercel Deployment Protection. Owner Auth, real image upload, draft preview and publication are now verified; broader acceptance checks remain pending. Do not claim the live integrations passed based on local tests.

## Local workflow
Node 24; npm ci; copy .env.example to .env.local; configure the portfolio Supabase URL and publishable key; npm run dev. Run npm test, npm run check and npm run build before review. This is standard Next.js App Router source, not an AI website builder.

## Editing
/admin is private. Change profile/photo, biography, projects, experience, skill groups, education, certificates, links, SEO and theme/section order in normal forms. Save draft does not publish. Publish atomically updates the public document. Public pages render on request; no content rebuild is needed.

## Documentation
Read AGENTS.md, ARCHITECTURE.md, DATABASE.md, SECURITY.md, API.md, DESIGN_SYSTEM.md, DEPLOYMENT.md, ADMIN_USER_GUIDE.md and docs/QA_STATUS.md.
