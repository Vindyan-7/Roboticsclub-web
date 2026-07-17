-- ==========================================
-- SQL Migration: Fix SELECT RLS Policies for Authenticated Users
-- ==========================================

-- 1. Projects
DROP POLICY IF EXISTS "Allow public read access to projects" ON public.projects;
CREATE POLICY "Allow public read access to projects" ON public.projects
  FOR SELECT TO anon, authenticated USING (true);

-- 2. Leadership Profiles
DROP POLICY IF EXISTS "Allow public read access to profiles" ON public.leadership_profiles;
CREATE POLICY "Allow public read access to profiles" ON public.leadership_profiles
  FOR SELECT TO anon, authenticated USING (true);

-- 3. Semester Goals
DROP POLICY IF EXISTS "Allow public read access to goals" ON public.semester_goals;
CREATE POLICY "Allow public read access to goals" ON public.semester_goals
  FOR SELECT TO anon, authenticated USING (true);

-- 4. Leaderboard Members
DROP POLICY IF EXISTS "Allow public read access to leaderboard" ON public.leaderboard_members;
CREATE POLICY "Allow public read access to leaderboard" ON public.leaderboard_members
  FOR SELECT TO anon, authenticated USING (true);

-- 5. Members
DROP POLICY IF EXISTS "Allow public read access to members" ON public.members;
CREATE POLICY "Allow public read access to members" ON public.members
  FOR SELECT TO anon, authenticated USING (true);

-- 6. Tasks
DROP POLICY IF EXISTS "Allow public read access to tasks" ON public.tasks;
CREATE POLICY "Allow public read access to tasks" ON public.tasks
  FOR SELECT TO anon, authenticated USING (true);

-- 7. Activities
DROP POLICY IF EXISTS "Allow public read access to activities" ON public.activities;
CREATE POLICY "Allow public read access to activities" ON public.activities
  FOR SELECT TO anon, authenticated USING (true);

-- 8. Competitions
DROP POLICY IF EXISTS "Allow public read access to competitions" ON public.competitions;
CREATE POLICY "Allow public read access to competitions" ON public.competitions
  FOR SELECT TO anon, authenticated USING (true);

-- 9. Participation Records
DROP POLICY IF EXISTS "Allow public read access to participation_records" ON public.participation_records;
CREATE POLICY "Allow public read access to participation_records" ON public.participation_records
  FOR SELECT TO anon, authenticated USING (true);

-- 10. Points Transactions
DROP POLICY IF EXISTS "Allow public read access to points_transactions" ON public.points_transactions;
CREATE POLICY "Allow public read access to points_transactions" ON public.points_transactions
  FOR SELECT TO anon, authenticated USING (true);

-- Reload schema cache to apply changes instantly
NOTIFY pgrst, 'reload schema';
