begin;
create schema if not exists portfolio_private;
revoke all on schema portfolio_private from public;
grant usage on schema portfolio_private to authenticated;
create table public.portfolio_admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.portfolio_admins enable row level security;
revoke all on public.portfolio_admins from anon, authenticated;
grant select on public.portfolio_admins to authenticated;
create policy own_membership on public.portfolio_admins for select to authenticated using(user_id=(select auth.uid()));

create function portfolio_private.is_portfolio_admin() returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.portfolio_admins where user_id=(select auth.uid()));
$$;
revoke all on function portfolio_private.is_portfolio_admin() from public;
grant execute on function portfolio_private.is_portfolio_admin() to authenticated;

create table public.portfolio_draft (
  id smallint primary key default 1 check(id=1), data jsonb,
  revision integer not null default 0 check(revision>=0), updated_at timestamptz not null default now()
);
create table public.portfolio_published (
  id smallint primary key default 1 check(id=1), data jsonb not null,
  revision integer not null, published_at timestamptz not null default now()
);
alter table public.portfolio_draft enable row level security;
alter table public.portfolio_published enable row level security;
revoke all on public.portfolio_draft,public.portfolio_published from anon,authenticated;
grant select,insert,update on public.portfolio_draft,public.portfolio_published to authenticated;
grant select on public.portfolio_published to anon;
create policy draft_admin on public.portfolio_draft for all to authenticated using((select portfolio_private.is_portfolio_admin())) with check((select portfolio_private.is_portfolio_admin()));
create policy published_read on public.portfolio_published for select to anon,authenticated using(true);
create policy published_admin_insert on public.portfolio_published for insert to authenticated with check((select portfolio_private.is_portfolio_admin()));
create policy published_admin_update on public.portfolio_published for update to authenticated using((select portfolio_private.is_portfolio_admin())) with check((select portfolio_private.is_portfolio_admin()));
insert into public.portfolio_draft(id) values(1);

create function public.save_portfolio(p_data jsonb,p_expected_revision integer,p_publish boolean default false)
returns integer language plpgsql security invoker set search_path='' as $$
declare new_revision integer;
begin
  if not portfolio_private.is_portfolio_admin() then raise exception 'Administrator access required' using errcode='42501'; end if;
  if jsonb_typeof(p_data)<>'object' or octet_length(p_data::text)>500000 then raise exception 'Invalid document'; end if;
  update public.portfolio_draft set data=p_data,revision=revision+1,updated_at=now()
    where id=1 and revision=p_expected_revision returning revision into new_revision;
  if new_revision is null then raise exception 'REVISION_CONFLICT' using errcode='40001'; end if;
  if p_publish then
    insert into public.portfolio_published(id,data,revision,published_at) values(1,p_data,new_revision,now())
    on conflict(id) do update set data=excluded.data,revision=excluded.revision,published_at=excluded.published_at;
  end if;
  return new_revision;
end;
$$;
revoke all on function public.save_portfolio(jsonb,integer,boolean) from public;
grant execute on function public.save_portfolio(jsonb,integer,boolean) to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('portfolio-media','portfolio-media',true,2097152,array['image/webp','image/jpeg','image/png']);
create policy portfolio_media_read on storage.objects for select to authenticated
  using(bucket_id='portfolio-media' and (select portfolio_private.is_portfolio_admin()));
create policy portfolio_media_upload on storage.objects for insert to authenticated
  with check(bucket_id='portfolio-media' and (select portfolio_private.is_portfolio_admin()) and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy portfolio_media_delete on storage.objects for delete to authenticated
  using(bucket_id='portfolio-media' and (select portfolio_private.is_portfolio_admin()) and (storage.foldername(name))[1]=(select auth.uid())::text);
commit;
