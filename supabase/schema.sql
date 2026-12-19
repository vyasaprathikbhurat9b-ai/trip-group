-- Trip Group database setup.
-- Run this ONCE in the Supabase SQL Editor (instructions below the code).
-- Money is stored in paise (integers), so ₹450.50 is 45050. This avoids rounding bugs.

-- 1. TABLES ----------------------------------------------------------------

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  invite_code text not null unique,
  created_at timestamptz not null default now()
);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  created_at timestamptz not null default now(),
  unique (group_id, user_id)
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  description text not null check (char_length(description) between 1 and 120),
  amount_paise bigint not null check (amount_paise between 1 and 100000000),
  paid_by uuid not null references public.members(id),
  created_by uuid not null references public.members(id),
  expense_date date not null default current_date,
  receipt_url text,
  is_flagged boolean not null default false,
  created_at timestamptz not null default now()
);

-- One row per person included in an expense, with their share in paise.
create table public.expense_splits (
  expense_id uuid not null references public.expenses(id) on delete cascade,
  member_id uuid not null references public.members(id),
  share_paise bigint not null check (share_paise >= 0),
  primary key (expense_id, member_id)
);

create index members_group_idx on public.members (group_id);
create index members_user_idx on public.members (user_id);
create index expenses_group_date_idx on public.expenses (group_id, expense_date);
create index splits_member_idx on public.expense_splits (member_id);

-- 2. HELPER: is the current user a member of this group? --------------------

create function public.is_member(gid uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.members
    where group_id = gid and user_id = auth.uid()
  );
$$;

revoke execute on function public.is_member(uuid) from public, anon;
grant execute on function public.is_member(uuid) to authenticated;

-- 3. SECURITY: row level security -------------------------------------------
-- Nobody can read anything unless a policy below allows it.

alter table public.groups enable row level security;
alter table public.members enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_splits enable row level security;

create policy "members can see their groups"
  on public.groups for select to authenticated
  using (public.is_member(id));

create policy "members can see fellow members"
  on public.members for select to authenticated
  using (public.is_member(group_id));

create policy "people can rename themselves"
  on public.members for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "members can see expenses"
  on public.expenses for select to authenticated
  using (public.is_member(group_id));

create policy "members can flag expenses"
  on public.expenses for update to authenticated
  using (public.is_member(group_id))
  with check (public.is_member(group_id));

create policy "only the creator can delete an expense"
  on public.expenses for delete to authenticated
  using (exists (
    select 1 from public.members m
    where m.id = expenses.created_by and m.user_id = (select auth.uid())
  ));

create policy "members can see splits"
  on public.expense_splits for select to authenticated
  using (exists (
    select 1 from public.expenses e
    where e.id = expense_splits.expense_id and public.is_member(e.group_id)
  ));

-- Strict table permissions: reading is open to members (via the policies above),
-- but writing only happens through the functions in section 4.
revoke all on public.groups, public.members, public.expenses, public.expense_splits
  from anon, authenticated;
grant select on public.groups, public.members, public.expense_splits to authenticated;
grant select, delete on public.expenses to authenticated;
grant update (is_flagged) on public.expenses to authenticated;
grant update (name) on public.members to authenticated;

-- 4. FUNCTIONS the app calls ------------------------------------------------

-- Start a new group. Returns the group id and its invite code.
create function public.create_group(p_group_name text, p_member_name text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_group_id uuid;
  v_code text;
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;

  v_code := substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);

  insert into groups (name, invite_code)
  values (trim(p_group_name), v_code)
  returning id into v_group_id;

  insert into members (group_id, user_id, name)
  values (v_group_id, auth.uid(), trim(p_member_name));

  return json_build_object('group_id', v_group_id, 'invite_code', v_code);
end;
$$;

-- Join a group using its invite code. Returns the group id.
create function public.join_group(p_invite_code text, p_member_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_group_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;

  select id into v_group_id
  from groups
  where invite_code = lower(trim(p_invite_code));

  if v_group_id is null then
    raise exception 'Invalid invite code';
  end if;

  insert into members (group_id, user_id, name)
  values (v_group_id, auth.uid(), trim(p_member_name))
  on conflict (group_id, user_id) do update set name = excluded.name;

  return v_group_id;
end;
$$;

-- Add an expense split equally between the chosen people.
-- Any leftover paise (like 1 paisa from dividing 100 by 3) goes to the first people.
create function public.add_expense(
  p_group_id uuid,
  p_description text,
  p_amount_paise bigint,
  p_paid_by uuid,
  p_expense_date date,
  p_member_ids uuid[]
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_creator uuid;
  v_expense_id uuid;
  v_count int;
  v_base bigint;
  v_rem bigint;
begin
  select id into v_creator
  from members
  where group_id = p_group_id and user_id = auth.uid();

  if v_creator is null then
    raise exception 'You are not a member of this group';
  end if;

  if p_amount_paise is null or p_amount_paise <= 0 then
    raise exception 'Amount must be more than zero';
  end if;

  if coalesce(trim(p_description), '') = '' then
    raise exception 'Please say what the expense was for';
  end if;

  v_count := coalesce(array_length(p_member_ids, 1), 0);
  if v_count = 0 then
    raise exception 'Pick at least one person to split between';
  end if;

  if (select count(distinct x) from unnest(p_member_ids) as x) <> v_count then
    raise exception 'The same person is listed twice';
  end if;

  if not exists (
    select 1 from members where id = p_paid_by and group_id = p_group_id
  ) then
    raise exception 'The payer is not in this group';
  end if;

  if (
    select count(*) from members
    where group_id = p_group_id and id = any (p_member_ids)
  ) <> v_count then
    raise exception 'The split includes someone outside this group';
  end if;

  insert into expenses (
    group_id, description, amount_paise, paid_by, created_by, expense_date
  )
  values (
    p_group_id, trim(p_description), p_amount_paise, p_paid_by, v_creator,
    coalesce(p_expense_date, current_date)
  )
  returning id into v_expense_id;

  v_base := p_amount_paise / v_count;
  v_rem := p_amount_paise % v_count;

  insert into expense_splits (expense_id, member_id, share_paise)
  select
    v_expense_id,
    t.member_id,
    v_base + case when t.pos <= v_rem then 1 else 0 end
  from unnest(p_member_ids) with ordinality as t(member_id, pos);

  return v_expense_id;
end;
$$;

revoke execute on function public.create_group(text, text) from public, anon;
revoke execute on function public.join_group(text, text) from public, anon;
revoke execute on function public.add_expense(uuid, text, bigint, uuid, date, uuid[])
  from public, anon;
grant execute on function public.create_group(text, text) to authenticated;
grant execute on function public.join_group(text, text) to authenticated;
grant execute on function public.add_expense(uuid, text, bigint, uuid, date, uuid[])
  to authenticated;

-- 5. LIVE UPDATES ------------------------------------------------------------
-- Lets the app show new expenses to everyone in the group instantly.

alter publication supabase_realtime
  add table public.members, public.expenses, public.expense_splits;

-- 6. INVITE PREVIEW ----------------------------------------------------------
-- Lets someone holding an invite code see the trip name and who is in,
-- before they join. Returns nothing if the code is wrong.

create function public.preview_group(p_invite_code text)
returns json
language sql
security definer
stable
set search_path = public
as $$
  select json_build_object(
    'name', g.name,
    'members', coalesce(
      (select json_agg(m.name order by m.created_at)
       from public.members m
       where m.group_id = g.id),
      '[]'::json
    )
  )
  from public.groups g
  where g.invite_code = lower(trim(p_invite_code));
$$;

revoke execute on function public.preview_group(text) from public, anon;
grant execute on function public.preview_group(text) to authenticated;