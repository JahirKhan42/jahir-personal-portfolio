import { beforeAll, afterAll, it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
const db = new PGlite();
const admin = "11111111-1111-4111-8111-111111111111",
  other = "22222222-2222-4222-8222-222222222222";
beforeAll(async () => {
  await db.exec(`create role anon; create role authenticated; create schema auth; create schema storage;
 create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth,public,storage to anon,authenticated;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(id uuid,bucket_id text,name text);alter table storage.objects enable row level security;
 create function storage.foldername(text) returns text[] language sql as $$ select string_to_array($1,'/') $$;`);
  const path =
    "supabase/migrations/" +
    readdirSync("supabase/migrations").find((p) => p.endsWith(".sql"));
  await db.exec(readFileSync(path, "utf8"));
  await db.exec(
    `insert into auth.users values('${admin}'),('${other}');insert into portfolio_admins values('${admin}');`,
  );
}, 20000);
afterAll(() => db.close());
async function asUser(id: string, sql: string) {
  await db.exec(
    `set role authenticated;select set_config('request.jwt.claim.sub','${id}',false);`,
  );
  try {
    return await db.query(sql);
  } finally {
    await db.exec("reset role;");
  }
}
it("keeps draft reads and writes private for non-admin users", async () => {
  expect(
    (await asUser(other, "select * from portfolio_draft")).rows,
  ).toHaveLength(0);
  await expect(
    asUser(other, `select save_portfolio('{"test":1}',0,true)`),
  ).rejects.toThrow();
});
it("atomically publishes while later drafts stay private", async () => {
  await asUser(admin, `select save_portfolio('{"name":"Public"}',0,true)`);
  await asUser(admin, `select save_portfolio('{"name":"Private"}',1,false)`);
  await db.exec("set role anon;");
  try {
    expect(
      (
        await db.query<{ data: { name: string } }>(
          "select data from portfolio_published",
        )
      ).rows[0].data.name,
    ).toBe("Public");
    await expect(db.query("select * from portfolio_draft")).rejects.toThrow();
  } finally {
    await db.exec("reset role;");
  }
});
it("rejects stale writes instead of overwriting another edit", async () => {
  await expect(
    asUser(admin, `select save_portfolio('{"name":"Stale"}',0,true)`),
  ).rejects.toThrow("REVISION_CONFLICT");
  expect(
    (
      await db.query<{ revision: number }>(
        "select revision from portfolio_draft",
      )
    ).rows[0].revision,
  ).toBe(2);
});
it("prevents self-enrollment as an administrator", async () => {
  await expect(
    asUser(other, `insert into portfolio_admins values('${other}')`),
  ).rejects.toThrow();
});
