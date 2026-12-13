# Database

Project: jahir-portfolio-studio, ref fxnmlxvyqohjzbmrecac, Mumbai ap-south-1. Organization suuuvmgwxpiwnpgndsgg is verified free. This is separate from MINSCAPE and the paused sciencewithjahir project.

Applied initial migration: supabase/migrations/20261213150153_portfolio_studio.sql. Do not reapply against this project.

Tables:
- portfolio_admins: approved Auth UUID membership; users can read only their own membership and cannot self-enroll.
- portfolio_draft: administrator-only singleton JSON, revision and timestamp.
- portfolio_published: public-read singleton JSON, published revision and timestamp; only administrators can write.

RLS is enabled on all three. Public roles have no draft/membership table privileges. Private-schema is_portfolio_admin has a fixed empty search_path and narrowly checks auth.uid against the membership table. save_portfolio is security invoker; it checks admin, locks by revision and atomically updates public data when requested. Stale writes raise 40001.

Storage bucket portfolio-media is public delivery, maximum 2 MiB, JPG/PNG/WebP only. Authenticated administrators may list/upload/delete within their Auth UUID folder. Upsert is disabled. Do not manually edit storage.objects to upload/delete; use Storage API.

Create the owner Auth account through Supabase Auth dashboard with a private password. After explicitly approved membership, insert the exact verified UUID into portfolio_admins. Never create passwords by direct SQL or allow public self-registration as an admin.

Backups: export draft/public JSON regularly and download originals from Storage to a separate backup. The studio exports current editor JSON, not image bytes or Auth secrets. Free plan managed daily backups/PITR must not be assumed. To recover content, validate the exported document with portfolioSchema, authenticate as owner and save/publish via the API; recover missing images through Storage API and reconnect their URLs. Schema recovery uses migrations in a separate project, not blind reruns against existing tables. Restore testing is outstanding.
