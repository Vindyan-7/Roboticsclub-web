-- ------------------------------------------
-- Phase 8 Events and Announcements Schema
-- ------------------------------------------

-- 1. Events Table
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  event_date TIMESTAMPTZ NOT NULL,
  location TEXT NOT NULL,
  event_type TEXT CHECK (event_type IN ('Workshop', 'Meeting', 'Lab Session', 'Competition', 'Other')) NOT NULL DEFAULT 'Other',
  is_public BOOLEAN NOT NULL DEFAULT true
);

-- 2. Announcements Table
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  published_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  author_name TEXT NOT NULL,
  category TEXT CHECK (category IN ('General', 'Urgent', 'Workshop', 'Competition')) NOT NULL DEFAULT 'General',
  is_pinned BOOLEAN NOT NULL DEFAULT false
);

-- Optimization Indexes
CREATE INDEX IF NOT EXISTS idx_events_date ON public.events(event_date);
CREATE INDEX IF NOT EXISTS idx_announcements_pinned_date ON public.announcements(is_pinned, published_date DESC);

-- Enable RLS
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Grants
GRANT SELECT ON public.events TO anon, authenticated;
GRANT SELECT ON public.announcements TO anon, authenticated;
GRANT ALL ON public.events TO authenticated;
GRANT ALL ON public.announcements TO authenticated;

-- Policies for Events
DROP POLICY IF EXISTS "Allow anyone to read public events" ON public.events;
CREATE POLICY "Allow anyone to read public events" ON public.events
  FOR SELECT TO anon, authenticated USING (is_public = true);

DROP POLICY IF EXISTS "Allow authenticated full write on events" ON public.events;
CREATE POLICY "Allow authenticated full write on events" ON public.events
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Policies for Announcements
DROP POLICY IF EXISTS "Allow anyone to read announcements" ON public.announcements;
CREATE POLICY "Allow anyone to read announcements" ON public.announcements
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated full write on announcements" ON public.announcements;
CREATE POLICY "Allow authenticated full write on announcements" ON public.announcements
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
