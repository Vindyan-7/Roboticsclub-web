-- ==========================================
-- Operations & Leaderboard Seed Data
-- Run this in your Supabase SQL Editor to populate members and points
-- ==========================================

-- Seed Projects (if not already seeded)
INSERT INTO public.projects (id, title, category, description, status, tags, display_order) VALUES
('b1990176-0f04-4c80-be31-e12eb0498711', 'Autonomous Arm Alpha', 'Mechatronics', '6-axis robotic arm with computer vision sorting capabilities.', 'Active', ARRAY['C++', 'ROS2'], 1),
('b1990176-0f04-4c80-be31-e12eb0498712', 'Auton Rover Beta', 'Autonomous Systems', 'Four-wheeled planetary rover platform.', 'Active', ARRAY['Python', 'LiDAR'], 2)
ON CONFLICT DO NOTHING;

-- Seed Members
INSERT INTO public.members (id, member_id, name, email, major, year, active_project_id) VALUES
('a2990176-0f04-4c80-be31-e12eb0498721', 'RC-2026-001', 'Marcus Wong', 'marcus@example.com', 'Mechanical Engineering', 'Senior', 'b1990176-0f04-4c80-be31-e12eb0498711'),
('a2990176-0f04-4c80-be31-e12eb0498722', 'RC-2026-002', 'Elena Rodriguez', 'elena@example.com', 'Computer Science', 'Junior', 'b1990176-0f04-4c80-be31-e12eb0498712'),
('a2990176-0f04-4c80-be31-e12eb0498723', 'RC-2026-003', 'David Kim', 'david@example.com', 'Electrical Engineering', 'Sophomore', 'b1990176-0f04-4c80-be31-e12eb0498711')
ON CONFLICT (id) DO NOTHING;

-- Seed Participation Records (for hours)
INSERT INTO public.participation_records (id, member_id, record_type, role, logged_hours) VALUES
('c3990176-0f04-4c80-be31-e12eb0498731', 'a2990176-0f04-4c80-be31-e12eb0498721', 'Task', 'Lead', 112.5),
('c3990176-0f04-4c80-be31-e12eb0498732', 'a2990176-0f04-4c80-be31-e12eb0498722', 'Activity', 'Participant', 98.0),
('c3990176-0f04-4c80-be31-e12eb0498733', 'a2990176-0f04-4c80-be31-e12eb0498723', 'Task', 'Assistant', 85.0)
ON CONFLICT (id) DO NOTHING;

-- Seed Points Transactions
INSERT INTO public.points_transactions (id, member_id, amount, transaction_type, description) VALUES
('d4990176-0f04-4c80-be31-e12eb0498741', 'a2990176-0f04-4c80-be31-e12eb0498721', 1240, 'Manual Award', 'Semester contribution'),
('d4990176-0f04-4c80-be31-e12eb0498742', 'a2990176-0f04-4c80-be31-e12eb0498722', 1180, 'Task Completion', 'Completed Rover chassis'),
('d4990176-0f04-4c80-be31-e12eb0498743', 'a2990176-0f04-4c80-be31-e12eb0498723', 950, 'Event Participation', 'Attended advanced workshops')
ON CONFLICT (id) DO NOTHING;

-- Synchronize member ID sequence to prevent skipped sequences after manual seeds
SELECT setval('public.member_id_seq', COALESCE((SELECT MAX(SUBSTRING(member_id FROM '[0-9]+$')::int) FROM public.members), 1));
