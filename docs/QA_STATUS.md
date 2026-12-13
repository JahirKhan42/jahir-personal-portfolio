# QA checkpoint — 13 December 2026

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
