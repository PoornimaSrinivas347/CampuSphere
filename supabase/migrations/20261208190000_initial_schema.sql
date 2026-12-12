create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  branch text,
  academic_year smallint check (academic_year between 1 and 8),
  section text,
  bio text,
  skills text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 2 and 120),
  description text not null default '',
  category text not null,
  exchange_type text not null check (exchange_type in ('lend', 'rent', 'donate')),
  status text not null default 'available' check (status in ('available', 'requested', 'borrowed', 'completed')),
  condition text,
  location text,
  available_until date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.resource_requests (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid not null references public.resources (id) on delete cascade,
  requester_id uuid not null references public.profiles (id) on delete cascade,
  message text not null default '',
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected', 'cancelled', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (resource_id, requester_id)
);

create table public.guidance_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 5 and 160),
  body text not null check (char_length(body) between 10 and 10000),
  category text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 5 and 180),
  body text not null check (char_length(body) between 5 and 10000),
  category text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 10000),
  is_accepted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.question_likes (
  question_id uuid not null references public.questions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (question_id, user_id)
);

create table public.answer_likes (
  answer_id uuid not null references public.answers (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (answer_id, user_id)
);

create index resources_category_status_idx on public.resources (category, status);
create index resources_owner_created_idx on public.resources (owner_id, created_at desc);
create index resource_requests_requester_idx on public.resource_requests (requester_id, created_at desc);
create index guidance_posts_category_created_idx on public.guidance_posts (category, created_at desc);
create index questions_category_created_idx on public.questions (category, created_at desc);
create index answers_question_created_idx on public.answers (question_id, created_at);

create or replace function public.enforce_bmsitm_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null or lower(split_part(new.email, '@', 2)) <> 'bmsit.in' then
    raise exception using
      errcode = '23514',
      message = 'Registration requires a valid @bmsit.in student email address.';
  end if;
  return new;
end;
$$;

create trigger enforce_bmsitm_email_before_auth_user_write
before insert or update on auth.users
for each row execute function public.enforce_bmsitm_email();

create or replace function public.create_student_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      split_part(new.email, '@', 1)
    )
  );
  return new;
end;
$$;

create trigger create_profile_after_auth_user_insert
after insert on auth.users
for each row execute function public.create_student_profile();

alter table public.profiles enable row level security;
alter table public.resources enable row level security;
alter table public.resource_requests enable row level security;
alter table public.guidance_posts enable row level security;
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.question_likes enable row level security;
alter table public.answer_likes enable row level security;

grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.resources to authenticated;
grant select, insert, update, delete on public.resource_requests to authenticated;
grant select, insert, update, delete on public.guidance_posts to authenticated;
grant select, insert, update, delete on public.questions to authenticated;
grant select, insert, update, delete on public.answers to authenticated;
grant select, insert, delete on public.question_likes to authenticated;
grant select, insert, delete on public.answer_likes to authenticated;

create policy "Students can view student profiles"
on public.profiles for select to authenticated
using (true);

create policy "Students can create their own profile"
on public.profiles for insert to authenticated
with check (id = (select auth.uid()));

create policy "Students can update their own profile"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy "Students can view resources"
on public.resources for select to authenticated
using (true);

create policy "Students can list their own resources"
on public.resources for insert to authenticated
with check (owner_id = (select auth.uid()));

create policy "Owners can update their resources"
on public.resources for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

create policy "Owners can remove their resources"
on public.resources for delete to authenticated
using (owner_id = (select auth.uid()));

create policy "Students can view requests they are involved in"
on public.resource_requests for select to authenticated
using (
  requester_id = (select auth.uid())
  or exists (
    select 1 from public.resources r
    where r.id = resource_id and r.owner_id = (select auth.uid())
  )
);

create policy "Students can request another student's available resource"
on public.resource_requests for insert to authenticated
with check (
  requester_id = (select auth.uid())
  and exists (
    select 1 from public.resources r
    where r.id = resource_id
      and r.owner_id <> (select auth.uid())
      and r.status = 'available'
  )
);

create policy "Resource owners can update requests"
on public.resource_requests for update to authenticated
using (
  exists (
    select 1 from public.resources r
    where r.id = resource_id and r.owner_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.resources r
    where r.id = resource_id and r.owner_id = (select auth.uid())
  )
);

create policy "Requesters can cancel their requests"
on public.resource_requests for delete to authenticated
using (requester_id = (select auth.uid()) and status = 'pending');

create policy "Students can read guidance posts"
on public.guidance_posts for select to authenticated
using (true);

create policy "Students can publish guidance posts"
on public.guidance_posts for insert to authenticated
with check (author_id = (select auth.uid()));

create policy "Authors can update guidance posts"
on public.guidance_posts for update to authenticated
using (author_id = (select auth.uid()))
with check (author_id = (select auth.uid()));

create policy "Authors can delete guidance posts"
on public.guidance_posts for delete to authenticated
using (author_id = (select auth.uid()));

create policy "Students can read questions"
on public.questions for select to authenticated
using (true);

create policy "Students can ask questions"
on public.questions for insert to authenticated
with check (author_id = (select auth.uid()));

create policy "Authors can update questions"
on public.questions for update to authenticated
using (author_id = (select auth.uid()))
with check (author_id = (select auth.uid()));

create policy "Authors can delete questions"
on public.questions for delete to authenticated
using (author_id = (select auth.uid()));

create policy "Students can read answers"
on public.answers for select to authenticated
using (true);

create policy "Students can answer questions"
on public.answers for insert to authenticated
with check (author_id = (select auth.uid()));

create policy "Authors can update answers"
on public.answers for update to authenticated
using (author_id = (select auth.uid()))
with check (author_id = (select auth.uid()));

create policy "Authors can delete answers"
on public.answers for delete to authenticated
using (author_id = (select auth.uid()));

create policy "Students can read question likes"
on public.question_likes for select to authenticated
using (true);

create policy "Students can like questions once"
on public.question_likes for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "Students can remove their question likes"
on public.question_likes for delete to authenticated
using (user_id = (select auth.uid()));

create policy "Students can read answer likes"
on public.answer_likes for select to authenticated
using (true);

create policy "Students can like answers once"
on public.answer_likes for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "Students can remove their answer likes"
on public.answer_likes for delete to authenticated
using (user_id = (select auth.uid()));
