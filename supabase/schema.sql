-- ==========================================
-- Robotics Club Database Schema
-- Phase 3 Scaffolding: Public Data Models & RLS
-- ==========================================

-- ------------------------------------------
-- 1. Projects Table
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Active', 'Completed', 'Upcoming')),
  tags TEXT[] NOT NULL DEFAULT '{}',
  image_url TEXT,
  display_order INT NOT NULL DEFAULT 0
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Anonymous Select Policy
DROP POLICY IF EXISTS "Allow public read access to projects" ON public.projects;
CREATE POLICY "Allow public read access to projects" ON public.projects
  FOR SELECT TO anon, authenticated USING (true);

-- ------------------------------------------
-- 2. Leadership Profiles Table
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.leadership_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  major TEXT NOT NULL,
  year TEXT NOT NULL CHECK (year IN ('Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate')),
  bio TEXT NOT NULL,
  avatar_url TEXT,
  github_url TEXT,
  linkedin_url TEXT,
  email TEXT,
  display_order INT NOT NULL DEFAULT 0
);

-- Enable RLS
ALTER TABLE public.leadership_profiles ENABLE ROW LEVEL SECURITY;

-- Anonymous Select Policy
DROP POLICY IF EXISTS "Allow public read access to profiles" ON public.leadership_profiles;
CREATE POLICY "Allow public read access to profiles" ON public.leadership_profiles
  FOR SELECT TO anon, authenticated USING (true);

-- ------------------------------------------
-- 3. Semester Goals Table
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.semester_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Not Started', 'In Progress', 'On Track', 'Completed')),
  icon TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0
);

-- Enable RLS
ALTER TABLE public.semester_goals ENABLE ROW LEVEL SECURITY;

-- Anonymous Select Policy
DROP POLICY IF EXISTS "Allow public read access to goals" ON public.semester_goals;
CREATE POLICY "Allow public read access to goals" ON public.semester_goals
  FOR SELECT TO anon, authenticated USING (true);

-- ------------------------------------------
-- 4. Leaderboard Members Table
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS public.leaderboard_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  name TEXT NOT NULL,
  score INT NOT NULL DEFAULT 0,
  logged_hours INT NOT NULL DEFAULT 0,
  active_project TEXT NOT NULL,
  rank INT NOT NULL,
  avatar_url TEXT
);

-- Enable RLS
ALTER TABLE public.leaderboard_members ENABLE ROW LEVEL SECURITY;

-- Anonymous Select Policy
DROP POLICY IF EXISTS "Allow public read access to leaderboard" ON public.leaderboard_members;
CREATE POLICY "Allow public read access to leaderboard" ON public.leaderboard_members
  FOR SELECT TO anon, authenticated USING (true);

-- ------------------------------------------
-- Indexes for Optimized Query Performance
-- ------------------------------------------
CREATE INDEX IF NOT EXISTS idx_projects_order ON public.projects(display_order);
CREATE INDEX IF NOT EXISTS idx_profiles_order ON public.leadership_profiles(display_order);
CREATE INDEX IF NOT EXISTS idx_goals_order ON public.semester_goals(display_order);
CREATE INDEX IF NOT EXISTS idx_leaderboard_rank ON public.leaderboard_members(rank ASC);

-- ------------------------------------------
-- Implementation Guide: Seeding Initial Placeholder Data
-- ------------------------------------------
/*
-- Copy and run these SQL statements in your Supabase SQL Editor to seed the database with current placeholder values:

-- Seed Projects:
INSERT INTO public.projects (title, category, description, status, tags, display_order) VALUES
('Autonomous Arm Alpha', 'Mechatronics', '6-axis robotic arm with computer vision sorting capabilities. First place winner at the Regional Mechatronics Summit.', 'Active', ARRAY['C++', 'ROS2', 'SolidWorks', 'OpenCV'], 1),
('Auton Rover Beta', 'Autonomous Systems', 'Four-wheeled planetary rover platform designed for obstacle avoidance and pathfinding in GPS-denied environments.', 'Active', ARRAY['Python', 'TensorFlow', 'ROS2', 'LiDAR'], 2),
('Aero-Drone Quad', 'Aerodynamics', 'Custom quadcopter utilizing PX4 autopilot systems for autonomous search-and-rescue mock trials.', 'Completed', ARRAY['C', 'PX4', 'STMicroelectronics', 'SDR'], 3);

-- Seed Leadership Profiles:
INSERT INTO public.leadership_profiles (name, role, major, year, bio, github_url, linkedin_url, email, display_order) VALUES
('Alex Chen', 'Club President', 'Mechanical Engineering', 'Senior', 'Oversees club administration, coordinates with faculty sponsors, and guides the hardware engineering team''s strategic direction.', 'https://github.com/placeholder-alex', 'https://linkedin.com/in/placeholder-alex', 'alex.chen@university.edu', 1),
('Sarah Jenkins', 'Vice President', 'Computer Science', 'Junior', 'Coordinates software architecture across active projects, manages recruitment workshops, and plans external competition entries.', 'https://github.com/placeholder-sarah', 'https://linkedin.com/in/placeholder-sarah', 'sarah.jenkins@university.edu', 2);

-- Seed Semester Goals:
INSERT INTO public.semester_goals (title, description, status, icon, display_order) VALUES
('Weekly Workshops', 'Hands-on training in ROS2, CAD modeling, and soldering basics for new recruits.', 'On Track', 'Wrench', 1),
('National Challenge', 'Complete manufacturing and calibration of the Auton Rover for the upcoming Spring Competition.', 'In Progress', 'Trophy', 2),
('Internal Systems', 'Deploy secondary microcontroller firmware to enhance real-time sensor processing.', 'On Track', 'Cpu', 3),
('CAD Bootcamps', 'Graduate at least 15 new members through our advanced SolidWorks assembly curriculum.', 'Completed', 'Layers', 4),
('Joint Ventures', 'Partner with the Aerospace club to design custom telemetry modules for the Aero-Drone.', 'In Progress', 'Users', 5),
('Public Showcase', 'Organize the end-of-semester Robotics Exhibition in the student union commons.', 'Not Started', 'Eye', 6);

-- Seed Leaderboard Members:
INSERT INTO public.leaderboard_members (name, score, logged_hours, active_project, rank) VALUES
('Marcus Wong', 1240, 112, 'Autonomous Arm Alpha', 1),
('Elena Rodriguez', 1180, 98, 'Auton Rover Beta', 2),
('David Kim', 950, 85, 'Aero-Drone Quad', 3),
('Samantha Lee', 820, 72, 'Autonomous Arm Alpha', 4),
('James O''Connor', 700, 60, 'Aero-Drone Quad', 5);
*/
