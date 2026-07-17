-- ==========================================
-- Phase 8 Seed Data
-- Run this in your Supabase SQL Editor to populate the events and announcements
-- ==========================================

-- Seed Events
INSERT INTO public.events (id, title, description, event_date, location, event_type, is_public) VALUES
('e5990176-0f04-4c80-be31-e12eb0498751', 'Intro to Robotics Workshop', 'Learn the basics of building and programming simple robots using Arduino and basic circuitry. Great for beginners!', now() + interval '3 days', 'Engineering Hall Room 101', 'Workshop', true),
('e5990176-0f04-4c80-be31-e12eb0498752', 'Regional Robo-Brawl Preparation', 'Final testing, tuning, and strategy session before the regional combat robotics competition.', now() + interval '14 days', 'Main Robotics Lab', 'Competition', true),
('e5990176-0f04-4c80-be31-e12eb0498753', 'Weekly General Meeting', 'Discussing club progress, upcoming events, and receiving updates from all project team leads.', now() + interval '5 days', 'Student Union Room 205', 'Meeting', true),
('e5990176-0f04-4c80-be31-e12eb0498754', 'Advanced ROS2 Seminar', 'Deep dive into Robot Operating System 2 architecture and node communication. Familiarity with Linux required.', now() + interval '10 days', 'Computer Lab 3', 'Lab Session', true)
ON CONFLICT (id) DO NOTHING;

-- Seed Announcements
INSERT INTO public.announcements (id, title, content, published_date, author_name, category, is_pinned) VALUES
('f6990176-0f04-4c80-be31-e12eb0498761', 'Welcome to the Fall Semester!', 'We are excited to kick off another amazing year of robotics. Make sure to attend our first general meeting and join our Discord server for real-time updates.', now(), 'Alex Chen', 'General', true),
('f6990176-0f04-4c80-be31-e12eb0498762', 'Lab Safety Training Mandatory', 'All members must complete the online lab safety training module before accessing the workspace. Reach out to a lab manager if you have questions.', now() - interval '1 day', 'Sarah Jenkins', 'Urgent', true),
('f6990176-0f04-4c80-be31-e12eb0498763', 'Call for Project Proposals', 'Have an idea for a new robot or subsystem? Submit your project proposals by the end of the month via the member portal.', now() - interval '4 days', 'Alex Chen', 'General', false),
('f6990176-0f04-4c80-be31-e12eb0498764', 'Competition Team Tryouts', 'Tryouts for the competitive autonomous racing team will be held next weekend. Please review the rulebook before attending.', now() - interval '2 days', 'Sarah Jenkins', 'Competition', false)
ON CONFLICT (id) DO NOTHING;
