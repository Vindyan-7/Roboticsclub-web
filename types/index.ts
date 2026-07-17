export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  status: 'Active' | 'Completed' | 'Upcoming';
  imageUrl?: string;
  tags: string[];
}

export interface LeadershipMember {
  id: string;
  name: string;
  role: string;
  major: string;
  year: 'Freshman' | 'Sophomore' | 'Junior' | 'Senior' | 'Graduate';
  bio: string;
  imageUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  email?: string;
}

export interface SemesterGoal {
  id: string;
  title: string;
  description: string;
  status: 'Not Started' | 'In Progress' | 'On Track' | 'Completed';
  icon: string; // Name of Lucide icon to render dynamically
}

export interface LeaderboardMember {
  id: string;
  name: string;
  score: number;
  loggedHours: number;
  activeProject: string;
  rank: number;
  imageUrl?: string;
}

// ==========================================
// Database Raw Row Types (Supabase Schema Map)
// ==========================================

export interface DbProject {
  id: string;
  created_at: string;
  title: string;
  category: string;
  description: string;
  status: 'Active' | 'Completed' | 'Upcoming';
  tags: string[];
  image_url: string | null;
  display_order: number;
}

export interface DbLeadershipProfile {
  id: string;
  created_at: string;
  name: string;
  role: string;
  major: string;
  year: 'Freshman' | 'Sophomore' | 'Junior' | 'Senior' | 'Graduate';
  bio: string;
  avatar_url: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  email: string | null;
  display_order: number;
}

export interface DbSemesterGoal {
  id: string;
  created_at: string;
  title: string;
  description: string;
  status: 'Not Started' | 'In Progress' | 'On Track' | 'Completed';
  icon: string;
  display_order: number;
}

export interface DbLeaderboardMember {
  id: string;
  created_at: string;
  name: string;
  score: number;
  logged_hours: number;
  active_project: string;
  rank: number;
  avatar_url: string | null;
}

export interface Member {
  id: string;
  memberId: string;
  name: string;
  email?: string;
  major?: string;
  year?: 'Freshman' | 'Sophomore' | 'Junior' | 'Senior' | 'Graduate';
  imageUrl?: string;
  activeProjectId?: string;
  userId?: string;
}

export interface DbMember {
  id: string;
  created_at: string;
  member_id: string;
  name: string;
  email: string | null;
  major: string | null;
  year: 'Freshman' | 'Sophomore' | 'Junior' | 'Senior' | 'Graduate' | null;
  avatar_url: string | null;
  active_project_id: string | null;
  user_id: string | null;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  points: number;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  category?: string;
}

export interface DbTask {
  id: string;
  created_at: string;
  title: string;
  description: string;
  points: number;
  difficulty: 'Easy' | 'Medium' | 'Hard' | null;
  category: string | null;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  activityType: 'Workshop' | 'Meeting' | 'Lab Session' | 'Outreach' | 'Other';
  eventDate: string;
  defaultPoints: number;
}

export interface DbActivity {
  id: string;
  created_at: string;
  title: string;
  description: string;
  activity_type: 'Workshop' | 'Meeting' | 'Lab Session' | 'Outreach' | 'Other';
  event_date: string;
  default_points: number;
}

export interface Competition {
  id: string;
  title: string;
  description: string;
  eventDate: string;
  location?: string;
  status: 'Upcoming' | 'Completed' | 'Cancelled';
}

export interface DbCompetition {
  id: string;
  created_at: string;
  title: string;
  description: string;
  event_date: string;
  location: string | null;
  status: 'Upcoming' | 'Completed' | 'Cancelled';
}

export interface ParticipationRecord {
  id: string;
  memberId: string;
  activityId?: string;
  competitionId?: string;
  taskId?: string;
  recordType: 'Activity' | 'Competition' | 'Task';
  role?: string;
  performanceNotes?: string;
  pointsAwarded: number;
  loggedHours: number;
}

export interface DbParticipationRecord {
  id: string;
  created_at: string;
  member_id: string;
  activity_id: string | null;
  competition_id: string | null;
  task_id: string | null;
  record_type: 'Activity' | 'Competition' | 'Task';
  role: string | null;
  performance_notes: string | null;
  points_awarded: number;
  logged_hours: number;
}

export interface PointsTransaction {
  id: string;
  memberId: string;
  amount: number;
  transactionType: 'Task Completion' | 'Event Participation' | 'Competition Participation' | 'Adjustment' | 'Manual Award';
  description: string;
  participationRecordId?: string;
  createdAt: string;
}

export interface DbPointsTransaction {
  id: string;
  created_at: string;
  member_id: string;
  amount: number;
  transaction_type: 'Task Completion' | 'Event Participation' | 'Competition Participation' | 'Adjustment' | 'Manual Award';
  description: string;
  participation_record_id: string | null;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  badgeType: 'Manual' | 'Milestone';
  milestoneRequirement?: {
    metric: 'score' | 'hours';
    value: number;
  } | null;
}

export interface DbBadge {
  id: string;
  created_at: string;
  title: string;
  description: string;
  icon: string;
  badge_type: 'Manual' | 'Milestone';
  milestone_requirement: { metric: 'score' | 'hours'; value: number } | null;
}

export interface BadgeAward {
  id: string;
  memberId: string;
  badgeId: string;
  awardedBy?: string;
  awardNotes?: string;
  createdAt: string;
  badge?: Badge;
}

export interface DbBadgeAward {
  id: string;
  created_at: string;
  member_id: string;
  badge_id: string;
  awarded_by: string | null;
  award_notes: string | null;
}

export interface ClubEvent {
  id: string;
  title: string;
  description: string;
  eventDate: string;
  location: string;
  eventType: 'Workshop' | 'Meeting' | 'Lab Session' | 'Competition' | 'Other';
  isPublic: boolean;
}

export interface DbClubEvent {
  id: string;
  created_at: string;
  title: string;
  description: string;
  event_date: string;
  location: string;
  event_type: 'Workshop' | 'Meeting' | 'Lab Session' | 'Competition' | 'Other';
  is_public: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  publishedDate: string;
  authorName: string;
  category: 'General' | 'Urgent' | 'Workshop' | 'Competition';
  isPinned: boolean;
}

export interface DbAnnouncement {
  id: string;
  created_at: string;
  title: string;
  content: string;
  published_date: string;
  author_name: string;
  category: 'General' | 'Urgent' | 'Workshop' | 'Competition';
  is_pinned: boolean;
}
