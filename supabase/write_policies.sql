-- ==========================================
-- Robotics Club Database Migrations: Auth & Write Policies
-- Phase 4 Scaffolding: Enable authenticated user inserts, updates, and deletes
-- ==========================================

-- ------------------------------------------
-- 1. Projects Write Policies
-- ------------------------------------------
DROP POLICY IF EXISTS "Allow authenticated insert to projects" ON public.projects;
CREATE POLICY "Allow authenticated insert to projects" ON public.projects
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated update to projects" ON public.projects;
CREATE POLICY "Allow authenticated update to projects" ON public.projects
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated delete to projects" ON public.projects;
CREATE POLICY "Allow authenticated delete to projects" ON public.projects
  FOR DELETE TO authenticated USING (true);

-- ------------------------------------------
-- 2. Leadership Profiles Write Policies
-- ------------------------------------------
DROP POLICY IF EXISTS "Allow authenticated insert to profiles" ON public.leadership_profiles;
CREATE POLICY "Allow authenticated insert to profiles" ON public.leadership_profiles
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated update to profiles" ON public.leadership_profiles;
CREATE POLICY "Allow authenticated update to profiles" ON public.leadership_profiles
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated delete to profiles" ON public.leadership_profiles;
CREATE POLICY "Allow authenticated delete to profiles" ON public.leadership_profiles
  FOR DELETE TO authenticated USING (true);

-- ------------------------------------------
-- 3. Semester Goals Write Policies
-- ------------------------------------------
DROP POLICY IF EXISTS "Allow authenticated insert to goals" ON public.semester_goals;
CREATE POLICY "Allow authenticated insert to goals" ON public.semester_goals
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated update to goals" ON public.semester_goals;
CREATE POLICY "Allow authenticated update to goals" ON public.semester_goals
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated delete to goals" ON public.semester_goals;
CREATE POLICY "Allow authenticated delete to goals" ON public.semester_goals
  FOR DELETE TO authenticated USING (true);

-- ------------------------------------------
-- 4. Leaderboard Members Write Policies
-- ------------------------------------------
DROP POLICY IF EXISTS "Allow authenticated insert to leaderboard" ON public.leaderboard_members;
CREATE POLICY "Allow authenticated insert to leaderboard" ON public.leaderboard_members
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated update to leaderboard" ON public.leaderboard_members;
CREATE POLICY "Allow authenticated update to leaderboard" ON public.leaderboard_members
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated delete to leaderboard" ON public.leaderboard_members;
CREATE POLICY "Allow authenticated delete to leaderboard" ON public.leaderboard_members
  FOR DELETE TO authenticated USING (true);
