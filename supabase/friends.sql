-- 跑跑小咩：朋友功能（v3.0）
-- 4 張表：profiles 名片、friends 朋友關係、feed 每天一行動態、cheers 加油／戳一下
-- 每張表都開了 RLS：只有自己和朋友讀得到；只能寫自己的資料。

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '小咩' check (char_length(name) between 1 and 20),
  color text not null default 'pink' check (color in ('pink','mint','butter','lav','peach','tomato')),
  code text not null unique default upper(substr(md5(gen_random_uuid()::text), 1, 6)),
  updated_at timestamptz not null default now()
);

create table if not exists public.friends (
  a uuid not null references public.profiles(id) on delete cascade,
  b uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (a, b),
  check (a <> b)
);

create table if not exists public.feed (
  user_id uuid not null references public.profiles(id) on delete cascade,
  d date not null,
  sport text not null check (char_length(sport) <= 20),
  label text not null check (char_length(label) <= 40),
  mins int not null default 0 check (mins between 0 and 1440),
  updated_at timestamptz not null default now(),
  primary key (user_id, d)
);

create table if not exists public.cheers (
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  d date not null,
  kind text not null check (kind in ('cheer','poke')),
  created_at timestamptz not null default now(),
  primary key (from_id, to_id, d, kind)
);

-- 是不是我的朋友（security definer：避免 RLS 互相查詢打轉）
create or replace function public.is_friend(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.friends where a = auth.uid() and b = other);
$$;

alter table public.profiles enable row level security;
alter table public.friends  enable row level security;
alter table public.feed     enable row level security;
alter table public.cheers   enable row level security;

create policy profiles_read   on public.profiles for select to authenticated using (id = auth.uid() or public.is_friend(id));
create policy profiles_insert on public.profiles for insert to authenticated with check (id = auth.uid());
create policy profiles_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy friends_read on public.friends for select to authenticated using (a = auth.uid());

create policy feed_read   on public.feed for select to authenticated using (user_id = auth.uid() or public.is_friend(user_id));
create policy feed_insert on public.feed for insert to authenticated with check (user_id = auth.uid());
create policy feed_update on public.feed for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy feed_delete on public.feed for delete to authenticated using (user_id = auth.uid());

create policy cheers_read   on public.cheers for select to authenticated using (from_id = auth.uid() or to_id = auth.uid() or public.is_friend(to_id));
create policy cheers_insert on public.cheers for insert to authenticated with check (from_id = auth.uid() and public.is_friend(to_id));

-- 用邀請碼加朋友（兩邊互相加）
create or replace function public.add_friend(p_code text) returns json
language plpgsql security definer set search_path = public as $$
declare f public.profiles;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if not exists (select 1 from public.profiles where id = auth.uid()) then raise exception 'no profile'; end if;
  select * into f from public.profiles where code = upper(trim(p_code));
  if f.id is null then raise exception 'code not found'; end if;
  if f.id = auth.uid() then raise exception 'own code'; end if;
  insert into public.friends(a, b) values (auth.uid(), f.id), (f.id, auth.uid()) on conflict do nothing;
  return json_build_object('id', f.id, 'name', f.name);
end $$;

-- 移除朋友（兩邊一起移除）
create or replace function public.remove_friend(p_id uuid) returns void
language sql security definer set search_path = public as $$
  delete from public.friends where (a = auth.uid() and b = p_id) or (a = p_id and b = auth.uid());
$$;

revoke execute on function public.is_friend(uuid), public.add_friend(text), public.remove_friend(uuid) from public, anon;
grant execute on function public.is_friend(uuid), public.add_friend(text), public.remove_friend(uuid) to authenticated;

-- 這個專案不會自動開表權限，要明確授權給登入的人（實際能讀寫哪幾行仍由上面的 RLS 決定）
grant select, insert, update on public.profiles to authenticated;
grant select on public.friends to authenticated;
grant select, insert, update, delete on public.feed to authenticated;
grant select, insert on public.cheers to authenticated;
-- 收回 Supabase 預設多給的權限（清空整張表等）
revoke truncate, trigger, references on public.profiles, public.friends, public.feed, public.cheers from anon, authenticated;
