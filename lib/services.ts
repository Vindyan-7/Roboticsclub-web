import { supabase, isSupabaseConfigured } from "./supabase"
import { 
  Project, DbProject, 
  LeadershipMember, DbLeadershipProfile, 
  SemesterGoal, DbSemesterGoal, 
  LeaderboardMember, DbLeaderboardMember,
  Member, DbMember,
  Task, DbTask,
  Activity, DbActivity,
  Competition, DbCompetition,
  Badge, DbBadge, BadgeAward, DbBadgeAward,
  ClubEvent, DbClubEvent, Announcement, DbAnnouncement
} from "@/types"
import { 
  PROJECTS_DATA, 
  LEADERSHIP_DATA, 
  GOALS_DATA, 
  LEADERBOARD_DATA,
  MOCK_MEMBERS_DATA,
  MOCK_TASKS_DATA,
  MOCK_ACTIVITIES_DATA,
  MOCK_COMPETITIONS_DATA,
  MOCK_PARTICIPATION_DATA,
  MOCK_TRANSACTIONS_DATA,
  MOCK_BADGES_DATA,
  MOCK_BADGE_AWARDS,
  MOCK_EVENTS_DATA,
  MOCK_ANNOUNCEMENTS_DATA
} from "./data"

// ==========================================
// Data Mapping Helpers
// ==========================================

const mapProject = (db: DbProject): Project => ({
  id: db.id,
  title: db.title,
  category: db.category,
  description: db.description,
  status: db.status,
  imageUrl: db.image_url || undefined,
  tags: db.tags
})

const mapProfile = (db: DbLeadershipProfile): LeadershipMember => ({
  id: db.id,
  name: db.name,
  role: db.role,
  major: db.major,
  year: db.year,
  bio: db.bio,
  imageUrl: db.avatar_url || undefined,
  githubUrl: db.github_url || undefined,
  linkedinUrl: db.linkedin_url || undefined,
  email: db.email || undefined
})

const mapGoal = (db: DbSemesterGoal): SemesterGoal => ({
  id: db.id,
  title: db.title,
  description: db.description,
  status: db.status,
  icon: db.icon
})

const mapLeaderboard = (db: DbLeaderboardMember): LeaderboardMember => ({
  id: db.id,
  name: db.name,
  score: db.score,
  loggedHours: db.logged_hours,
  activeProject: db.active_project,
  rank: db.rank,
  imageUrl: db.avatar_url || undefined
})

// ==========================================
// Database Query Services
// ==========================================

/**
 * Fetches all active/completed robotics club projects.
 */
export async function getProjects(): Promise<Project[]> {
  if (!isSupabaseConfigured || !supabase) {
    console.info("Supabase is not configured. Falling back to local static project data.")
    return PROJECTS_DATA
  }

  try {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("display_order", { ascending: true })

    if (error) throw error
    if (!data || data.length === 0) {
      console.warn("No projects found in database. Falling back to local mock data.")
      return PROJECTS_DATA
    }

    return (data as DbProject[]).map(mapProject)
  } catch (error) {
    console.error("Error fetching projects from Supabase. Falling back to static data:", error)
    return PROJECTS_DATA
  }
}

/**
 * Fetches all leadership profiles.
 */
export async function getLeadershipProfiles(): Promise<LeadershipMember[]> {
  if (!isSupabaseConfigured || !supabase) {
    console.info("Supabase is not configured. Falling back to local static leadership data.")
    return LEADERSHIP_DATA
  }

  try {
    const { data, error } = await supabase
      .from("leadership_profiles")
      .select("*")
      .order("display_order", { ascending: true })

    if (error) throw error
    if (!data || data.length === 0) {
      console.warn("No leadership profiles found in database. Falling back to local mock data.")
      return LEADERSHIP_DATA
    }

    return (data as DbLeadershipProfile[]).map(mapProfile)
  } catch (error) {
    console.error("Error fetching leadership profiles from Supabase. Falling back to static data:", error)
    return LEADERSHIP_DATA
  }
}

/**
 * Fetches current semester roadmaps and goals.
 */
export async function getSemesterGoals(): Promise<SemesterGoal[]> {
  if (!isSupabaseConfigured || !supabase) {
    console.info("Supabase is not configured. Falling back to local static goals data.")
    return GOALS_DATA
  }

  try {
    const { data, error } = await supabase
      .from("semester_goals")
      .select("*")
      .order("display_order", { ascending: true })

    if (error) throw error
    if (!data || data.length === 0) {
      console.warn("No semester goals found in database. Falling back to local mock data.")
      return GOALS_DATA
    }

    return (data as DbSemesterGoal[]).map(mapGoal)
  } catch (error) {
    console.error("Error fetching semester goals from Supabase. Falling back to static data:", error)
    return GOALS_DATA
  }
}

/**
 * Fetches leaderboard rankings derived dynamically from points ledger.
 */
export async function getLeaderboard(): Promise<LeaderboardMember[]> {
  if (!isSupabaseConfigured || !supabase) {
    console.info("Supabase is not configured. Falling back to local static leaderboard data.")
    return LEADERBOARD_DATA
  }

  try {
    const { data, error } = await supabase
      .from("derived_leaderboard")
      .select("*")
      .order("rank", { ascending: true })

    if (error) throw error
    if (!data || data.length === 0) {
      console.warn("No leaderboard records found in database. Falling back to local mock data.")
      return LEADERBOARD_DATA
    }

    return (data as DbLeaderboardMember[]).map(mapLeaderboard)
  } catch (error) {
    console.error("Error fetching leaderboard data from Supabase. Falling back to static data:", error)
    return LEADERBOARD_DATA
  }
}

/**
 * Fetches all members from the club database.
 */
export async function getMembers(): Promise<Member[]> {
  if (!isSupabaseConfigured || !supabase) {
    return MOCK_MEMBERS_DATA
  }

  try {
    const { data, error } = await supabase
      .from("members")
      .select("*")
      .order("name", { ascending: true })

    if (error) throw error
    if (!data || data.length === 0) return MOCK_MEMBERS_DATA

    return (data as DbMember[]).map((db) => ({
      id: db.id,
      memberId: db.member_id,
      name: db.name,
      email: db.email || undefined,
      major: db.major || undefined,
      year: db.year || undefined,
      imageUrl: db.avatar_url || undefined,
      activeProjectId: db.active_project_id || undefined
    }))
  } catch (error) {
    console.error("Error fetching members:", error)
    return MOCK_MEMBERS_DATA
  }
}

/**
 * Fetches all point tasks.
 */
export async function getTasks(): Promise<Task[]> {
  if (!isSupabaseConfigured || !supabase) {
    return MOCK_TASKS_DATA
  }

  try {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("points", { ascending: false })

    if (error) throw error
    if (!data || data.length === 0) return MOCK_TASKS_DATA

    return (data as DbTask[]).map((db) => ({
      id: db.id,
      title: db.title,
      description: db.description,
      points: db.points,
      difficulty: db.difficulty || undefined,
      category: db.category || undefined
    }))
  } catch (error) {
    console.error("Error fetching tasks:", error)
    return MOCK_TASKS_DATA
  }
}

/**
 * Fetches all events/activities.
 */
export async function getActivities(): Promise<Activity[]> {
  if (!isSupabaseConfigured || !supabase) {
    return MOCK_ACTIVITIES_DATA
  }

  try {
    const { data, error } = await supabase
      .from("activities")
      .select("*")
      .order("event_date", { ascending: false })

    if (error) throw error
    if (!data || data.length === 0) return MOCK_ACTIVITIES_DATA

    return (data as DbActivity[]).map((db) => ({
      id: db.id,
      title: db.title,
      description: db.description,
      activityType: db.activity_type,
      eventDate: db.event_date,
      defaultPoints: db.default_points
    }))
  } catch (error) {
    console.error("Error fetching activities:", error)
    return MOCK_ACTIVITIES_DATA
  }
}

/**
 * Fetches all competitions.
 */
export async function getCompetitions(): Promise<Competition[]> {
  if (!isSupabaseConfigured || !supabase) {
    return MOCK_COMPETITIONS_DATA
  }

  try {
    const { data, error } = await supabase
      .from("competitions")
      .select("*")
      .order("event_date", { ascending: false })

    if (error) throw error
    if (!data || data.length === 0) return MOCK_COMPETITIONS_DATA

    return (data as DbCompetition[]).map((db) => ({
      id: db.id,
      title: db.title,
      description: db.description,
      eventDate: db.event_date,
      location: db.location || undefined,
      status: db.status
    }))
  } catch (error) {
    console.error("Error fetching competitions:", error)
    return MOCK_COMPETITIONS_DATA
  }
}

/**
 * Fetches a member profile associated with a Supabase auth user_id.
 */
export async function getMemberProfileByUserId(userId: string): Promise<Member | null> {
  if (!isSupabaseConfigured || !supabase) {
    // Return first mock member as demo auth fallback
    return MOCK_MEMBERS_DATA[0]
  }

  try {
    const { data, error } = await supabase
      .from("members")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle()

    if (error) throw error
    if (!data) return null

    const db = data as DbMember
    return {
      id: db.id,
      memberId: db.member_id,
      name: db.name,
      email: db.email || undefined,
      major: db.major || undefined,
      year: db.year || undefined,
      imageUrl: db.avatar_url || undefined,
      activeProjectId: db.active_project_id || undefined,
      userId: db.user_id || undefined
    }
  } catch (error) {
    console.error("Error fetching member profile by user ID:", error)
    return MOCK_MEMBERS_DATA[0]
  }
}

/**
 * Fetches a member's aggregate score details.
 */
export async function getMemberScoreDetails(memberId: string): Promise<{ score: number; loggedHours: number }> {
  if (!isSupabaseConfigured || !supabase) {
    // Pre-calculate mock totals
    const matchTxs = MOCK_TRANSACTIONS_DATA.filter((tx) => tx.memberId === memberId)
    const matchPrs = MOCK_PARTICIPATION_DATA.filter((pr) => pr.memberId === memberId)
    return {
      score: matchTxs.reduce((sum, tx) => sum + tx.amount, 0),
      loggedHours: matchPrs.reduce((sum, pr) => sum + pr.loggedHours, 0)
    }
  }

  try {
    const { data, error } = await supabase
      .from("derived_leaderboard")
      .select("score, logged_hours")
      .eq("id", memberId)
      .maybeSingle()

    if (error) throw error
    if (!data) return { score: 0, loggedHours: 0 }

    return {
      score: data.score,
      loggedHours: data.logged_hours
    }
  } catch (error) {
    console.error("Error fetching member score details:", error)
    return { score: 0, loggedHours: 0 }
  }
}

/**
 * Fetches all badge definitions.
 */
export async function getBadges(): Promise<Badge[]> {
  if (!isSupabaseConfigured || !supabase) {
    return MOCK_BADGES_DATA
  }

  try {
    const { data, error } = await supabase
      .from("badges")
      .select("*")
      .order("created_at", { ascending: true })

    if (error) throw error
    if (!data || data.length === 0) return MOCK_BADGES_DATA

    return (data as DbBadge[]).map((b) => ({
      id: b.id,
      title: b.title,
      description: b.description,
      icon: b.icon,
      badgeType: b.badge_type,
      milestoneRequirement: b.milestone_requirement
    }))
  } catch (error) {
    console.error("Error fetching badges:", error)
    return MOCK_BADGES_DATA
  }
}

/**
 * Fetches badges awarded to a member.
 */
export async function getMemberBadges(memberId: string): Promise<BadgeAward[]> {
  if (!isSupabaseConfigured || !supabase) {
    return MOCK_BADGE_AWARDS.filter((ba) => ba.memberId === memberId)
  }

  try {
    const { data, error } = await supabase
      .from("badge_awards")
      .select("*, badges(*)")
      .eq("member_id", memberId)
      .order("created_at", { ascending: false })

    if (error) throw error
    if (!data) return []

    interface JoinedBadgeAward extends DbBadgeAward {
      badges: DbBadge | null
    }

    return (data as unknown as JoinedBadgeAward[]).map((ba) => {
      const b = ba.badges
      const badgeObj: Badge | undefined = b ? {
        id: b.id,
        title: b.title,
        description: b.description,
        icon: b.icon,
        badgeType: b.badge_type,
        milestoneRequirement: b.milestone_requirement
      } : undefined

      return {
        id: ba.id,
        memberId: ba.member_id,
        badgeId: ba.badge_id,
        awardedBy: ba.awarded_by || undefined,
        awardNotes: ba.award_notes || undefined,
        createdAt: ba.created_at,
        badge: badgeObj
      }
    })
  } catch (error) {
    console.error("Error fetching member badges:", error)
    return MOCK_BADGE_AWARDS.filter((ba) => ba.memberId === memberId)
  }
}

/**
 * Manually awards a badge to a member.
 */
export async function awardBadgeManually(
  memberId: string,
  badgeId: string,
  notes: string,
  adminUserId?: string
): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) {
    console.log("Mock Manual Award:", memberId, badgeId, notes)
    return true
  }

  try {
    const { error } = await supabase
      .from("badge_awards")
      .insert([{
        member_id: memberId,
        badge_id: badgeId,
        awarded_by: adminUserId || null,
        award_notes: notes || "Manually awarded by administrator."
      }])

    if (error) throw error
    return true
  } catch (error) {
    console.error("Error manually awarding badge:", error)
    return false
  }
}

/**
 * Evaluates member points/hours totals and automatically awards qualifying milestone badges.
 */
export async function checkAndAwardMilestones(memberId: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    console.log("Skipping milestone check - Supabase is not configured.")
    return
  }

  try {
    // 1. Fetch current totals from leaderboard view
    const { data: totals, error: errTotals } = await supabase
      .from("derived_leaderboard")
      .select("score, logged_hours")
      .eq("id", memberId)
      .maybeSingle()

    if (errTotals || !totals) return

    const score = totals.score || 0
    const hours = Number(totals.logged_hours) || 0

    // 2. Fetch all badges
    const { data: allBadges, error: errBadges } = await supabase
      .from("badges")
      .select("*")
      .eq("badge_type", "Milestone")

    if (errBadges || !allBadges) return

    // 3. Fetch already awarded badges for this member to prevent duplicate insertions
    const { data: existingAwards, error: errAwards } = await supabase
      .from("badge_awards")
      .select("badge_id")
      .eq("member_id", memberId)

    if (errAwards || !existingAwards) return

    const awardedBadgeIds = new Set(existingAwards.map((a) => a.badge_id))

    // 4. Check each milestone badge condition
    for (const b of allBadges) {
      if (awardedBadgeIds.has(b.id)) continue // Already awarded

      const req = b.milestone_requirement
      if (!req) continue

      let qualifies = false
      if (req.metric === "score" && score >= (req.value || 0)) {
        qualifies = true
      } else if (req.metric === "hours" && hours >= (req.value || 0)) {
        qualifies = true
      }

      if (qualifies) {
        // Award the badge
        await supabase
          .from("badge_awards")
          .insert([{
            member_id: memberId,
            badge_id: b.id,
            award_notes: `Automatically awarded for reaching ${req.value} ${req.metric === "score" ? "points" : "lab hours"}.`
          }])
      }
    }
  } catch (error) {
    console.error("Error checking/awarding milestone badges:", error)
  }
}

/**
 * Fetches all awarded badges grouped by member_id for display on the leaderboard.
 */
export async function getLeaderboardMembersBadges(): Promise<Record<string, Badge[]>> {
  if (!isSupabaseConfigured || !supabase) {
    // Map mock badges to mock member IDs
    return {
      "mem_1": [MOCK_BADGES_DATA[1], MOCK_BADGES_DATA[3]],
      "mem_2": [MOCK_BADGES_DATA[0], MOCK_BADGES_DATA[2]]
    }
  }

  try {
    const { data, error } = await supabase
      .from("badge_awards")
      .select("member_id, badges(*)")

    if (error) throw error
    if (!data) return {}

    interface LeaderboardBadgeAward {
      member_id: string
      badges: DbBadge | null
    }

    const result: Record<string, Badge[]> = {}
    for (const row of data as unknown as LeaderboardBadgeAward[]) {
      if (!row.member_id || !row.badges) continue
      const b = row.badges
      if (!result[row.member_id]) {
        result[row.member_id] = []
      }
      result[row.member_id].push({
        id: b.id,
        title: b.title,
        description: b.description,
        icon: b.icon,
        badgeType: b.badge_type,
        milestoneRequirement: b.milestone_requirement
      })
    }
    return result
  } catch (error) {
    console.error("Error fetching leaderboard member badges:", error)
    return {}
  }
}

/**
 * Fetches upcoming public events.
 */
export async function getEvents(): Promise<ClubEvent[]> {
  if (!isSupabaseConfigured || !supabase) {
    return MOCK_EVENTS_DATA
  }

  try {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("is_public", true)
      .order("event_date", { ascending: true })

    if (error) throw error
    if (!data || data.length === 0) return MOCK_EVENTS_DATA

    return (data as DbClubEvent[]).map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description,
      eventDate: e.event_date,
      location: e.location,
      eventType: e.event_type,
      isPublic: e.is_public
    }))
  } catch (error) {
    console.error("Error fetching events:", error)
    return MOCK_EVENTS_DATA
  }
}

/**
 * Fetches latest announcements.
 */
export async function getAnnouncements(): Promise<Announcement[]> {
  if (!isSupabaseConfigured || !supabase) {
    return MOCK_ANNOUNCEMENTS_DATA
  }

  try {
    const { data, error } = await supabase
      .from("announcements")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("published_date", { ascending: false })

    if (error) throw error
    if (!data || data.length === 0) return MOCK_ANNOUNCEMENTS_DATA

    return (data as DbAnnouncement[]).map((a) => ({
      id: a.id,
      title: a.title,
      content: a.content,
      publishedDate: a.published_date,
      authorName: a.author_name,
      category: a.category,
      isPinned: a.is_pinned
    }))
  } catch (error) {
    console.error("Error fetching announcements:", error)
    return MOCK_ANNOUNCEMENTS_DATA
  }
}
