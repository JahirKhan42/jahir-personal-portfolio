# QA — 13 December 2026

## Current result
The isolated portfolio studio has verified owner login, real optimized profile-image upload, draft/public isolation, theme draft preview and publication without redeployment. Anonymous content/media routes return 401 with no-store and noindex. Main and old production remain unchanged. Historical setup blockers below have been resolved where noted. Phone/accessibility/performance, full CRUD, logout/expiry and recovery tests remain pending.

## Historical setup checkpoint

## Completed
- Actual tool access: Node v24.24.0, npm 11.21.3 and Git 2.56.1.
- Cloned the owner's existing public repo at main commit 4d671be7be117a76eacf749f8873168c29f7835e. Created local feature branch rebuild/admin-portfolio; main and old Vercel site untouched.
- Imported old portfolio content/profile assets from repository source because web extraction could not access the SPA.
- Twelve Vitest tests passed: content/URL/image validation, RLS draft isolation, anonymous privilege denial, atomic publish versus later drafts, stale revisions and non-admin self-enrollment denial. PostgreSQL tests use PGlite with Auth/Storage schema stubs; they are not live Auth/Storage proof.
- TypeScript and production build passed before final formatting. Production-only npm audit reported zero advisories at this checkpoint.
- Separate Supabase project fxnmlxvyqohjzbmrecac created in ap-south-1, ACTIVE_HEALTHY. Organization plan verified free.
- Migration applied; all three public tables have RLS. Initial published/draft revision 1 contains four existing projects. Security advisor returned zero lints. Storage bucket is public delivery with 2 MiB and JPG/PNG/WebP constraints.
- Admin registry currently contains zero users; no unauthorized account was added.
- Development server reported ready, but cloud-browser localhost connection was refused; no local visual acceptance is claimed.

## Blockers / next verification
- GitHub connector cannot write portfolio repo (403 resource not accessible); owner must include it in the existing app's repository selection.
- Vercel team connection requires consent; no preview has been deployed.
- Owner must create a private Auth password/account and approve verified UUID membership before authenticated browser testing.
- Real image upload/delete, multi-select/progress, draft/publish UI, unauthorized HTTP writes, logout/expiry/password update, mobile/keyboard/contrast/performance, current business facts/social links and recovery rehearsal remain pending.
- Do not present the website as complete or production-accepted until those tests are recorded.

## Follow-up verification
- Owner extended GitHub repository selection; remote branch rebuild/admin-portfolio was successfully created. Earlier write blocker is resolved.
- Actual anonymous Supabase HTTP reads: published table 200 with one row; private draft/admin reads 401; unauthorized public-table insert 401. No private Auth credential was used.
- Final formatting recheck: 12 tests, TypeScript and build passed.
- Vercel team consent is still pending; no hosted preview yet.

## Hosted preview verification

- Earlier GitHub/Vercel access blockers are resolved. Source is in rebuild/admin-portfolio; draft PR https://github.com/JahirKhan42/jahir-personal-portfolio/pull/1. Main is unchanged.
- CI first failed due to missing optional platform-native packages. Regenerated lockfile from a clean dependency state; actual npm ci, 12 tests, TypeScript and build passed. GitHub runs 49126307572 and 49126302126 passed on 0b9acf646b4e4368a218f0cf4de0ef4bc7883e5e.
- Isolated Vercel deployment dpl_234cZSjZW9UhKcdmb1v1aJgXvVsu is READY without alias error. The first queued build was canceled to correct SITE_URL before deployment.
- Provider-authenticated HTTP returned 200 and correct canonical/OG plus noindex. Browser rendered homepage/profile/four projects/experience/education/certificate; desktop screenshot inspected. /admin showed the private login form, not the editor.
- Supabase public signup disabled and Save changes completed. Admin registry remains empty pending owner password/account setup. No real authenticated upload/publish test is claimed yet.
- Broader mobile/accessibility/performance and recovery tests remain pending. No production cutover or old-site replacement occurred.

## Real owner integration — 13 December 2026

- Verified confirmed owner Auth account jahirkhan8514833823@gmail.com (UUID b24278db-b3c1-41ee-abdf-1b0ff8fe72e9), then granted its authorized portfolio_admins membership. No password was read or stored in source/chat.
- Secure browser authentication reached the real studio. Reload preserved the signed-in authorized session.
- Uploaded the existing genuine profile photo through the actual website picker. Browser optimization converted it to WebP; UI confirmed 1 image uploaded (6 KB). Storage path b24278db-b3c1-41ee-abdf-1b0ff8fe72e9/d4b38460-929e-45e5-a93a-6eaf44a63c3c.webp. Delivery loaded at 200x200. Chooser supports multiple selection; multiple-file completion was not exercised.
- Selected that image, saved draft and verified private preview used its real Supabase URL while public homepage retained the original /images/profile-photo.jpg. Publish confirmed success and public reload used the uploaded image without any deployment.
- Changed heading typography to editorial in a saved draft; preview class changed while public stayed modern. Restored modern and saved, preserving the owner’s chosen design. No fabricated project/test text was published.
- Found and fixed a mislabeled science-section toggle and replaced an unsupported decorative arrow glyph with the existing SVG icon.
- Still pending: real unused-media deletion, full project CRUD, logout/expiry/wrong-password/non-admin browser flows, phone/keyboard/contrast/Lighthouse and recovery rehearsal. New portfolio is an isolated protected review deployment; old main/production remain unchanged.

## Final checked release

- Source b6fb8924067b256cde51b098bcc174298554ed21 passed GitHub runs 49127963070 and 49127956501. Vercel deployment dpl_GLUbmxsNXb6G6gZ8bQPoAKQp6n3a reached READY.
- Browser reload after code deployment preserved the authorized session; corrected Science initiative checkbox label is visible.
- Supabase draft revision 5 and public revision 3 contain identical content after restoring the requested modern theme. The genuine uploaded profile photo is retained and published.
- Actual app-level unauthenticated GET /api/content and /api/media returned 401, Cache-Control no-store, X-Robots-Tag noindex,nofollow. Project detail returned 200, sitemap 200, unknown route 404, robots disallowed indexing of the review site.
- The temporary review link requires renewal after expiry or Vercel sign-in. It is not an API credential and its token is not committed. No old-site cutover, paid upgrade or production acceptance is implied.
