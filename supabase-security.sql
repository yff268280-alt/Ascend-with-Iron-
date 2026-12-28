-- Run once in Supabase > SQL Editor.
alter table public.workouts
  add constraint workouts_limits check (weight between 0 and 500 and reps between 1 and 100) not valid;

alter table public.workouts enable row level security;
create policy awi_own_workouts on public.workouts for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table public.weight_history enable row level security;
create policy awi_own_weight on public.weight_history for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Review the result: remove any other policy that lets users touch others' rows,
-- and make sure users cannot update profiles.rank_points directly.
select tablename, policyname, cmd, qual, with_check from pg_policies where schemaname = 'public';
