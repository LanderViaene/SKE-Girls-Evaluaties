-- SKE Girls: registreer welke trainer een gedeelde evaluatie heeft bewaard/aangepast
create table if not exists public.evaluation_contributors (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.evaluations(id) on delete cascade,
  coach_user_id uuid not null references auth.users(id) on delete cascade,
  coach_name text not null,
  saved_at timestamptz not null default now(),
  unique (evaluation_id, coach_user_id)
);

alter table public.evaluation_contributors enable row level security;

grant select, insert, update on public.evaluation_contributors to authenticated;

drop policy if exists "Coaches can view contributors for accessible evaluations" on public.evaluation_contributors;
create policy "Coaches can view contributors for accessible evaluations"
on public.evaluation_contributors for select to authenticated
using (
  exists (
    select 1 from public.evaluations e
    where e.id = evaluation_id
      and public.can_access_player(e.player_id)
  )
);

drop policy if exists "Assigned coaches can register their contribution" on public.evaluation_contributors;
create policy "Assigned coaches can register their contribution"
on public.evaluation_contributors for insert to authenticated
with check (
  coach_user_id = auth.uid()
  and exists (
    select 1 from public.evaluations e
    where e.id = evaluation_id
      and public.can_access_player(e.player_id)
  )
);

drop policy if exists "Assigned coaches can update their contribution" on public.evaluation_contributors;
create policy "Assigned coaches can update their contribution"
on public.evaluation_contributors for update to authenticated
using (coach_user_id = auth.uid())
with check (
  coach_user_id = auth.uid()
  and exists (
    select 1 from public.evaluations e
    where e.id = evaluation_id
      and public.can_access_player(e.player_id)
  )
);
