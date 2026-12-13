# Deployment

Target: a separate Vercel Next.js project/preview in the owner's free personal Hobby account. Do not replace jahir-personal-portfolio.vercel.app until owner acceptance. Vercel authorization is currently blocked pending team consent for team_ixATNhu3Mil7INHgwswKurWF (sciencewithjahir). GitHub connector also needs this portfolio repo selected before remote writes.

Configure Next.js framework, Node 24, npm ci, npm run build, default .next output. The old Vite project's settings cannot be blindly reused. Use a separate project or preview-specific settings. No proprietary builder or paid feature is required.

Environment: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY (modern public application key), SITE_URL (exact primary preview URL), SITE_INDEXABLE=false until accepted production. No service-role key. Proxy cookies require HTTPS in production. Preview deployments are unindexed, including VERCEL_ENV=preview. New content is rendered dynamically without code deployments.

Use feature branch rebuild/admin-portfolio. CI validates checks/tests/build. Keep main/old deployment stable. Before launch verify actual auth, upload, draft/publish isolation, CSRF/anonymous denial, phone widths, keyboard and metadata; then obtain owner acceptance and configure the final domain/indexing.

Rollback: preserve old production Vercel deployment and Git main. Restore old project alias/deployment for frontend rollback. Database is separate, so old site is unaffected. Database/media recovery is independent and described in DATABASE.md. Do not delete prior host/project/media as part of preview setup.

Free-tier references checked 13 December 2026:
- https://vercel.com/docs/plans/hobby (personal non-commercial use).
- https://supabase.com/pricing (500 MB database, 1 GB file storage; limits may change).
- https://supabase.com/docs/guides/platform/free-project-pausing (low-activity Free projects can pause after a week).
- https://supabase.com/docs/guides/storage/security/access-control
- https://supabase.com/docs/guides/auth/server-side/creating-a-client

No automated keepalive is created to evade inactivity rules. No purchases/automatic paid upgrades are authorized. Provider plan/usage must be monitored; zero cost is a target within quotas, not an uptime promise.

## Deployed preview checkpoint

Owner resolved GitHub/Vercel access. Isolated project prj_RSRDxfnbE6IFi8brEsjPLJ5DM1bL uses Node 24 and Mumbai functions. READY deployment dpl_234cZSjZW9UhKcdmb1v1aJgXvVsu serves https://jahir-portfolio-studio-sciencewithjahir.vercel.app. This is the production environment of a NEW review project, not a cutover of the old portfolio. SITE_INDEXABLE is false. Default Deployment Protection stays enabled; use authorized temporary share links and never commit their tokens. Original Vercel project prj_5AMtfpS2BtJINHb4pNJ0vOmk5IXU is untouched.

## Short review URL — 13 December 2026

Owner requested and approved jahiralikhan.vercel.app. Added the free Vercel subdomain to the isolated portfolio project; provider returned verified=true. New primary review origin: https://jahiralikhan.vercel.app; admin: /admin. SITE_URL updated in all configured environments. Default Deployment Protection and SITE_INDEXABLE=false remain in place. The prior long review alias remains attached so existing review links are not intentionally broken. Host-only admin cookies require signing in again on the new hostname. No purchased domain, registrar/DNS change, main merge or old production-site replacement was performed.

The environment-only update rebuilds the already validated source at 289dbb8fde9ba852c4b00ed5f8e7acd650a6b177 as deployment dpl_CtVoJhxiCQ2uxALrE7685kZzGQ6j. For rollback restore SITE_URL to the former long review origin and redeploy; the former alias is retained. Keep share-link tokens out of source.
