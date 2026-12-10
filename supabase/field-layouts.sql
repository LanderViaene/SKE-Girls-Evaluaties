-- SKE Girls: veld- en kleedkamerindeling per datum
-- Volledig los van de speelster-evaluaties.

create table if not exists public.field_layouts (
  id uuid primary key default gen_random_uuid(),
  layout_date date not null unique,
  teams jsonb not null default '[]'::jsonb,
  field_assignments jsonb not null default '{}'::jsonb,
  room_assignments jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.field_layouts enable row level security;

grant select, insert, update, delete on public.field_layouts to authenticated;

drop policy if exists "Administrators can view field layouts" on public.field_layouts;
create policy "Administrators can view field layouts"
on public.field_layouts for select to authenticated
using (
  exists (
    select 1 from public.coaches c
    where c.id = auth.uid() and c.role = 'admin'
  )
);

drop policy if exists "Administrators can create field layouts" on public.field_layouts;
create policy "Administrators can create field layouts"
on public.field_layouts for insert to authenticated
with check (
  exists (
    select 1 from public.coaches c
    where c.id = auth.uid() and c.role = 'admin'
  )
  and updated_by = auth.uid()
);

drop policy if exists "Administrators can update field layouts" on public.field_layouts;
create policy "Administrators can update field layouts"
on public.field_layouts for update to authenticated
using (
  exists (
    select 1 from public.coaches c
    where c.id = auth.uid() and c.role = 'admin'
  )
)
with check (
  exists (
    select 1 from public.coaches c
    where c.id = auth.uid() and c.role = 'admin'
  )
  and updated_by = auth.uid()
);

drop policy if exists "Administrators can delete field layouts" on public.field_layouts;
create policy "Administrators can delete field layouts"
on public.field_layouts for delete to authenticated
using (
  exists (
    select 1 from public.coaches c
    where c.id = auth.uid() and c.role = 'admin'
  )
);

-- Bewaart per terrein of het volledig, in twee helften of in vier kwartvelden wordt verdeeld.
alter table public.field_layouts
  add column if not exists field_divisions jsonb not null default '{}'::jsonb;
