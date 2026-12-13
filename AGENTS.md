# Maintenance instructions

- Scope: Jahir's personal portfolio. Do not modify MINSCAPE, its users, domains, storage or deployment.
- Budget is zero additional monthly cost. No purchases, paid trials or automatic upgrades.
- Existing production portfolio must remain available until the owner accepts this replacement.
- Current source branch: rebuild/admin-portfolio. Keep main unchanged until acceptance.
- Never fabricate credentials, projects, employers, claims or test results. Seed content is imported from the prior public repository; current dates/social links require owner review.
- Read architecture and security instructions before API/database work. Use pinned dependencies and lockfile.
- Run npm test, npm run check and npm run build for relevant changes. A local test is not evidence of real authentication/storage success.
- Use only the separate portfolio Supabase project fxnmlxvyqohjzbmrecac. The initial migration is already applied; do not rerun it. Add migrations for later changes.
- Authorization is portfolio_admins membership, verified by auth.getUser and RLS. Never trust client state or user_metadata.
- Never expose passwords/private keys. No service-role key is needed. Keep .env.local ignored.
- Retain documentation and truthful QA evidence. Get account access/password setup only through approved secure flows.
