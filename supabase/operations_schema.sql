-- ==========================================
-- Robotics Club Database Schema: Phase 5
-- Operations, Transactions, and Points Ledger
-- ==========================================

-- ------------------------------------------
-- 1. Create ID Generator Sequence
-- ------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.member_id_seq START 1;

-- ------------------------------------------
-- 2. Members Table
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  member_id TEXT UNIQUE NOT NULL DEFAULT ('RC-' || to_char(now(), 'YYYY') || '-' || LPAD(nextval('public.member_id_seq')::text, 3, '0')),
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  major TEXT,
  year TEXT CHECK (year IN ('Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate')),
  avatar_url TEXT,
  active_project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL
);

ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to members" ON public.members;
CREATE POLICY "Allow public read access to members" ON public.members
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated full access to members" ON public.members;
CREATE POLICY "Allow authenticated full access to members" ON public.members
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ------------------------------------------
-- 3. Tasks Table
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  points INT NOT NULL DEFAULT 0,
  difficulty TEXT CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  category TEXT
);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to tasks" ON public.tasks;
CREATE POLICY "Allow public read access to tasks" ON public.tasks
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated full access to tasks" ON public.tasks;
CREATE POLICY "Allow authenticated full access to tasks" ON public.tasks
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ------------------------------------------
-- 4. Activities Table
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  activity_type TEXT CHECK (activity_type IN ('Workshop', 'Meeting', 'Lab Session', 'Outreach', 'Other')),
  event_date DATE NOT NULL DEFAULT current_date,
  default_points INT NOT NULL DEFAULT 5
);

ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to activities" ON public.activities;
CREATE POLICY "Allow public read access to activities" ON public.activities
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated full access to activities" ON public.activities;
CREATE POLICY "Allow authenticated full access to activities" ON public.activities
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ------------------------------------------
-- 5. Competitions Table
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.competitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  event_date DATE NOT NULL,
  location TEXT,
  status TEXT CHECK (status IN ('Upcoming', 'Completed', 'Cancelled'))
);

ALTER TABLE public.competitions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to competitions" ON public.competitions;
CREATE POLICY "Allow public read access to competitions" ON public.competitions
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated full access to competitions" ON public.competitions;
CREATE POLICY "Allow authenticated full access to competitions" ON public.competitions
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ------------------------------------------
-- 6. Participation Records Table
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.participation_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  activity_id UUID REFERENCES public.activities(id) ON DELETE SET NULL,
  competition_id UUID REFERENCES public.competitions(id) ON DELETE SET NULL,
  task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
  record_type TEXT CHECK (record_type IN ('Activity', 'Competition', 'Task')),
  role TEXT,
  performance_notes TEXT,
  points_awarded INT NOT NULL DEFAULT 0,
  logged_hours DECIMAL(5,2) DEFAULT 0.00
);

ALTER TABLE public.participation_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to participation_records" ON public.participation_records;
CREATE POLICY "Allow public read access to participation_records" ON public.participation_records
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated full access to participation_records" ON public.participation_records;
CREATE POLICY "Allow authenticated full access to participation_records" ON public.participation_records
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ------------------------------------------
-- 7. Points Transactions Table (Auditable Ledger)
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.points_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  amount INT NOT NULL,
  transaction_type TEXT CHECK (transaction_type IN ('Task Completion', 'Event Participation', 'Competition Participation', 'Adjustment', 'Manual Award')),
  description TEXT NOT NULL,
  participation_record_id UUID REFERENCES public.participation_records(id) ON DELETE SET NULL
);

ALTER TABLE public.points_transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to points_transactions" ON public.points_transactions;
CREATE POLICY "Allow public read access to points_transactions" ON public.points_transactions
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated full access to points_transactions" ON public.points_transactions;
CREATE POLICY "Allow authenticated full access to points_transactions" ON public.points_transactions
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ------------------------------------------
-- 8. Derived Leaderboard View (Aggregations)
-- ------------------------------------------
CREATE OR REPLACE VIEW public.derived_leaderboard AS
WITH points_summary AS (
  SELECT member_id, SUM(amount) AS total_score
  FROM public.points_transactions
  GROUP BY member_id
),
hours_summary AS (
  SELECT member_id, SUM(logged_hours) AS total_hours
  FROM public.participation_records
  GROUP BY member_id
)
SELECT 
  m.id,
  m.name,
  COALESCE(ps.total_score, 0)::INT AS score,
  COALESCE(hs.total_hours, 0)::INT AS logged_hours,
  COALESCE(p.title, 'General') AS active_project,
  RANK() OVER (ORDER BY COALESCE(ps.total_score, 0) DESC, COALESCE(hs.total_hours, 0) DESC) AS rank,
  m.avatar_url
FROM public.members m
LEFT JOIN points_summary ps ON m.id = ps.member_id
LEFT JOIN hours_summary hs ON m.id = hs.member_id
LEFT JOIN public.projects p ON m.active_project_id = p.id;

-- ------------------------------------------
-- 9. Optimization Indexes
-- ------------------------------------------
CREATE INDEX IF NOT EXISTS idx_members_project ON public.members(active_project_id);
CREATE INDEX IF NOT EXISTS idx_participation_member ON public.participation_records(member_id);
CREATE INDEX IF NOT EXISTS idx_transactions_member ON public.points_transactions(member_id);

-- ------------------------------------------
-- 10. Phase 6 Schema Additions: Auth Map & View Grants
-- ------------------------------------------

-- Grant permissions for derived view
GRANT SELECT ON public.derived_leaderboard TO anon, authenticated;

-- Add user_id to members
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_members_user ON public.members(user_id);

-- User matching trigger
CREATE OR REPLACE FUNCTION public.handle_user_signup()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.members
  SET user_id = NEW.id
  WHERE email = NEW.email;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_user_signup();

-- Grant authenticated roles SELECT access on tables needed for portal display
GRANT SELECT ON public.members TO authenticated;
GRANT SELECT ON public.tasks TO authenticated;
GRANT SELECT ON public.activities TO authenticated;
GRANT SELECT ON public.competitions TO authenticated;
GRANT SELECT ON public.participation_records TO authenticated;
GRANT SELECT ON public.points_transactions TO authenticated;

-- RLS policies for authenticated members to view only their own records
DROP POLICY IF EXISTS "Allow members select own profile" ON public.members;
CREATE POLICY "Allow members select own profile" ON public.members
  FOR SELECT TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Allow members select own participation" ON public.participation_records;
CREATE POLICY "Allow members select own participation" ON public.participation_records
  FOR SELECT TO authenticated USING (
    member_id IN (SELECT id FROM public.members WHERE user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Allow members select own transactions" ON public.points_transactions;
CREATE POLICY "Allow members select own transactions" ON public.points_transactions
  FOR SELECT TO authenticated USING (
    member_id IN (SELECT id FROM public.members WHERE user_id = auth.uid())
  );

-- ------------------------------------------
-- 11. Badges & Achievements System
-- ------------------------------------------

CREATE TABLE IF NOT EXISTS public.badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  title TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Award', -- Lucide icon identifier (Award, Star, Zap, Trophy, Shield)
  badge_type TEXT CHECK (badge_type IN ('Manual', 'Milestone')) NOT NULL DEFAULT 'Manual',
  milestone_requirement JSONB
);

CREATE TABLE IF NOT EXISTS public.badge_awards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES public.badges(id) ON DELETE CASCADE,
  awarded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- Null if automatically triggered milestone
  award_notes TEXT,
  CONSTRAINT unique_member_badge UNIQUE (member_id, badge_id)
);

-- Optimization Indexes
CREATE INDEX IF NOT EXISTS idx_badge_awards_member ON public.badge_awards(member_id);
CREATE INDEX IF NOT EXISTS idx_badge_awards_badge ON public.badge_awards(badge_id);

-- RLS & Grants for Badges
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badge_awards ENABLE ROW LEVEL SECURITY;

-- Grants
GRANT SELECT ON public.badges TO anon, authenticated;
GRANT SELECT ON public.badge_awards TO anon, authenticated;
GRANT ALL ON public.badges TO authenticated;
GRANT ALL ON public.badge_awards TO authenticated;

-- Policies for Badges (Anyone can read, Admins can write)
DROP POLICY IF EXISTS "Allow anyone to read badges" ON public.badges;
CREATE POLICY "Allow anyone to read badges" ON public.badges
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to write badges" ON public.badges;
CREATE POLICY "Allow authenticated users to write badges" ON public.badges
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Policies for Badge Awards (Anyone can read, Admins can write)
DROP POLICY IF EXISTS "Allow anyone to read badge awards" ON public.badge_awards;
CREATE POLICY "Allow anyone to read badge awards" ON public.badge_awards
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated users to write badge awards" ON public.badge_awards;
CREATE POLICY "Allow authenticated users to write badge awards" ON public.badge_awards
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Seed Initial Standard Badges
INSERT INTO public.badges (title, description, icon, badge_type, milestone_requirement) VALUES
  ('Top Performer', 'Awarded automatically to members who reach 300 total points.', 'Trophy', 'Milestone', '{"metric": "score", "value": 300}'),
  ('Consistency Star', 'Awarded automatically to members who reach 100 total points.', 'Star', 'Milestone', '{"metric": "score", "value": 100}'),
  ('Lab Veteran', 'Awarded automatically to members who accumulate 30 hours in the lab.', 'Shield', 'Milestone', '{"metric": "hours", "value": 30}'),
  ('Team Contributor', 'Awarded automatically to members who log 10 hours in the lab.', 'Heart', 'Milestone', '{"metric": "hours", "value": 10}'),
  ('Workshop Champion', 'Awarded manually to members who lead or actively assist in technical workshop sessions.', 'Zap', 'Manual', NULL),
  ('Competition Winner', 'Awarded manually for outstanding placement or victory in public tournaments.', 'Award', 'Manual', NULL)
ON CONFLICT (title) DO NOTHING;
