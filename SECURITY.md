# Security

Implemented: admin registry separate from editable user metadata, remotely verified Auth, RLS/grants, private/public document separation, optimistic revisions, same-origin mutations, HttpOnly SameSite cookies, session refresh proxy, URL/input allowlists, server-generated media paths, body/file limits, MIME and magic-byte checks, bucket constraints, no upsert, no service-role key and security headers.

The CSP intentionally permits inline scripts/styles for Next.js hydration; it is not nonce-hardened. Auth provider rate limits are the initial protection; a distributed application login limiter/CAPTCHA is not yet configured. Add these based on real deployment and abuse requirements. Do not claim complete hardening.

The administrator is trusted to publish honest content. Storage delivery URLs are public even if only referenced in a draft. File signature checks are not malware scanning. Draft/public saved-reference checks reduce deletion mistakes but do not lock unsaved editor state across tabs. There is no automatic offline backup or full recovery test yet.

Disable unneeded public signups in the owner project before deployment. Auth user/password setup, non-admin browser denial, real file uploads, logout, expiry and cookie checks remain required. Never log credentials or HTTP token headers. Store environment variables only in provider configuration or ignored local files.

No paid plans, API key purchase or LLM API is required. Review quotas/inactivity risks and keep the owner's provider accounts protected.
