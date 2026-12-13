# Same-origin API

All responses are private/no-store where user-specific; admin/API proxy sets noindex. POST/DELETE require exact same Origin and verified admin membership, except password login which verifies credentials before membership. Secrets never enter client bundles.

- POST /api/auth: email/password login; action logout; action password with currentPassword/newPassword (12–200 characters). No signup route.
- GET /api/content: admin-only saved draft, revision and login email.
- POST /api/content: content (validated Portfolio), revision and publish boolean. Returns new revision; HTTP 409 for stale edits.
- GET /api/media: current admin folder's newest 100 images and public delivery URLs. This first version does not paginate beyond 100; extend before large libraries.
- POST /api/media: multipart file, max 2 MiB. JPG/PNG/WebP signatures checked; server-generated UUID path. Returns path/public URL only after provider success.
- DELETE /api/media: path within the admin folder. Blocks references found in saved draft/published data. Permanent provider deletion requires UI confirmation. Do not reuse client media for tests.

Public / and /projects/:slug read only published data. /admin/preview requires admin and renders the saved draft. Temporary unsaved images in another editor tab are not protected by saved-reference checks. The trusted owner must save references before deleting media; storage/database operations are not one cross-service transaction.

JSON is capped at 500,000 characters at the route and database. There is no general contact-mail service: email links open the visitor's mail app.
