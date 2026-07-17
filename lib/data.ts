import { Project, LeadershipMember, SemesterGoal, LeaderboardMember, Member, Task, Activity, Competition, ParticipationRecord, PointsTransaction, Badge, BadgeAward, ClubEvent, Announcement } from "@/types"

export const PROJECTS_DATA: Project[] = [
  {
    id: "proj_arm_alpha",
    title: "Autonomous Arm Alpha",
    category: "Mechatronics",
    description: "6-axis robotic arm with computer vision sorting capabilities. First place winner at the Regional Mechatronics Summit.",
    status: "Active",
    tags: ["C++", "ROS2", "SolidWorks", "OpenCV"],
  },
  {
    id: "proj_rover_beta",
    title: "Auton Rover Beta",
    category: "Autonomous Systems",
    description: "Four-wheeled planetary rover platform designed for obstacle avoidance and pathfinding in GPS-denied environments.",
    status: "Active",
    tags: ["Python", "TensorFlow", "ROS2", "LiDAR"],
  },
  {
    id: "proj_aero_drone",
    title: "Aero-Drone Quad",
    category: "Aerodynamics",
    description: "Custom quadcopter utilizing PX4 autopilot systems for autonomous search-and-rescue mock trials.",
    status: "Completed",
    tags: ["C", "PX4", "STMicroelectronics", "SDR"],
  }
]

export const LEADERSHIP_DATA: LeadershipMember[] = [
  {
    id: "lead_pres",
    name: "Alex Chen",
    role: "Club President",
    major: "Mechanical Engineering",
    year: "Senior",
    bio: "Oversees club administration, coordinates with faculty sponsors, and guides the hardware engineering team's strategic direction.",
    githubUrl: "https://github.com/placeholder-alex",
    linkedinUrl: "https://linkedin.com/in/placeholder-alex",
    email: "alex.chen@university.edu"
  },
  {
    id: "lead_vp",
    name: "Sarah Jenkins",
    role: "Vice President",
    major: "Computer Science",
    year: "Junior",
    bio: "Coordinates software architecture across active projects, manages recruitment workshops, and plans external competition entries.",
    githubUrl: "https://github.com/placeholder-sarah",
    linkedinUrl: "https://linkedin.com/in/placeholder-sarah",
    email: "sarah.jenkins@university.edu"
  }
]

export const GOALS_DATA: SemesterGoal[] = [
  {
    id: "goal_workshops",
    title: "Weekly Workshops",
    description: "Hands-on training in ROS2, CAD modeling, and soldering basics for new recruits.",
    status: "On Track",
    icon: "Wrench"
  },
  {
    id: "goal_comp",
    title: "National Challenge",
    description: "Complete manufacturing and calibration of the Auton Rover for the upcoming Spring Competition.",
    status: "In Progress",
    icon: "Trophy"
  },
  {
    id: "goal_internal",
    title: "Internal Systems",
    description: "Deploy secondary microcontroller firmware to enhance real-time sensor processing.",
    status: "On Track",
    icon: "Cpu"
  },
  {
    id: "goal_cad",
    title: "CAD Bootcamps",
    description: "Graduate at least 15 new members through our advanced SolidWorks assembly curriculum.",
    status: "Completed",
    icon: "Layers"
  },
  {
    id: "goal_collab",
    title: "Joint Ventures",
    description: "Partner with the Aerospace club to design custom telemetry modules for the Aero-Drone.",
    status: "In Progress",
    icon: "Users"
  },
  {
    id: "goal_showcase",
    title: "Public Showcase",
    description: "Organize the end-of-semester Robotics Exhibition in the student union commons.",
    status: "Not Started",
    icon: "Eye"
  }
]

export const LEADERBOARD_DATA: LeaderboardMember[] = [
  {
    id: "mem_1",
    name: "Marcus Wong",
    score: 1240,
    loggedHours: 112,
    activeProject: "Autonomous Arm Alpha",
    rank: 1
  },
  {
    id: "mem_2",
    name: "Elena Rodriguez",
    score: 1180,
    loggedHours: 98,
    activeProject: "Auton Rover Beta",
    rank: 2
  },
  {
    id: "mem_3",
    name: "David Kim",
    score: 950,
    loggedHours: 85,
    activeProject: "Aero-Drone Quad",
    rank: 3
  },
  {
    id: "mem_4",
    name: "Samantha Lee",
    score: 820,
    loggedHours: 72,
    activeProject: "Autonomous Arm Alpha",
    rank: 4
  },
  {
    id: "mem_5",
    name: "James O'Connor",
    score: 700,
    loggedHours: 60,
    activeProject: "Aero-Drone Quad",
    rank: 5
  }
]

export const MOCK_MEMBERS_DATA: Member[] = [
  {
    id: "mem_1",
    memberId: "RC-2026-001",
    name: "Marcus Wong",
    email: "marcus.wong@university.edu",
    major: "Electrical Engineering",
    year: "Junior",
    activeProjectId: "proj_arm_alpha",
  },
  {
    id: "mem_2",
    memberId: "RC-2026-002",
    name: "Elena Rodriguez",
    email: "elena.rodriguez@university.edu",
    major: "Computer Science",
    year: "Senior",
    activeProjectId: "proj_rover_beta",
  },
  {
    id: "mem_3",
    memberId: "RC-2026-003",
    name: "David Kim",
    email: "david.kim@university.edu",
    major: "Mechanical Engineering",
    year: "Junior",
    activeProjectId: "proj_aero_drone",
  },
  {
    id: "mem_4",
    memberId: "RC-2026-004",
    name: "Samantha Lee",
    email: "samantha.lee@university.edu",
    major: "Robotics Engineering",
    year: "Sophomore",
    activeProjectId: "proj_arm_alpha",
  },
  {
    id: "mem_5",
    memberId: "RC-2026-005",
    name: "James O'Connor",
    email: "james.oconnor@university.edu",
    major: "Aerospace Engineering",
    year: "Senior",
    activeProjectId: "proj_aero_drone",
  }
]

export const MOCK_TASKS_DATA: Task[] = [
  {
    id: "task_1",
    title: "Chassis Assembly",
    description: "Assemble the rover chassis, mount motors, and wire basic power system.",
    points: 150,
    difficulty: "Medium",
    category: "Hardware",
  },
  {
    id: "task_2",
    title: "ROS2 Node Pathfinding",
    description: "Write pathfinding node utilizing LiDAR scans for mapping and obstacle avoidance.",
    points: 250,
    difficulty: "Hard",
    category: "Software",
  },
  {
    id: "task_3",
    title: "Telemetry Setup",
    description: "Install telemetry transmitter and confirm data feeds on ground control station.",
    points: 100,
    difficulty: "Easy",
    category: "Software",
  }
]

export const MOCK_ACTIVITIES_DATA: Activity[] = [
  {
    id: "act_1",
    title: "ROS2 & Nav2 Bootcamp",
    description: "Hands-on session setting up coordinate systems (URDF) and nav stacks.",
    activityType: "Workshop",
    eventDate: "2026-04-12",
    defaultPoints: 30,
  },
  {
    id: "act_2",
    title: "Rover Wheel Test Run",
    description: "Lab test run for physical validation of wheel tread and gear ratio.",
    activityType: "Lab Session",
    eventDate: "2026-04-18",
    defaultPoints: 20,
  }
]

export const MOCK_COMPETITIONS_DATA: Competition[] = [
  {
    id: "comp_1",
    title: "Spring Rover Challenge",
    description: "Annual university rover competition hosted at the state desert research lab.",
    eventDate: "2026-05-15",
    location: "State Desert Lab",
    status: "Upcoming",
  }
]

export const MOCK_PARTICIPATION_DATA: ParticipationRecord[] = [
  {
    id: "pr_1",
    memberId: "mem_1",
    taskId: "task_1",
    recordType: "Task",
    role: "Mechanic",
    performanceNotes: "Completed chassis mounting and motor alignment on schedule.",
    pointsAwarded: 150,
    loggedHours: 12.5,
  },
  {
    id: "pr_2",
    memberId: "mem_2",
    taskId: "task_2",
    recordType: "Task",
    role: "Software Lead",
    performanceNotes: "Implemented and successfully simulated LiDAR pathfinding logic.",
    pointsAwarded: 250,
    loggedHours: 20.0,
  }
]

export const MOCK_TRANSACTIONS_DATA: PointsTransaction[] = [
  {
    id: "tx_1",
    memberId: "mem_1",
    amount: 150,
    transactionType: "Task Completion",
    description: "Completed Task: Chassis Assembly",
    participationRecordId: "pr_1",
    createdAt: "2026-04-10T14:30:00Z",
  },
  {
    id: "tx_2",
    memberId: "mem_2",
    amount: 250,
    transactionType: "Task Completion",
    description: "Completed Task: ROS2 Node Pathfinding",
    participationRecordId: "pr_2",
    createdAt: "2026-04-15T16:45:00Z",
  }
]

export const MOCK_BADGES_DATA: Badge[] = [
  { id: "badge_1", title: "Top Performer", description: "Awarded automatically to members who reach 300 total points.", icon: "Trophy", badgeType: "Milestone", milestoneRequirement: { metric: "score", value: 300 } },
  { id: "badge_2", title: "Consistency Star", description: "Awarded automatically to members who reach 100 total points.", icon: "Star", badgeType: "Milestone", milestoneRequirement: { metric: "score", value: 100 } },
  { id: "badge_3", title: "Lab Veteran", description: "Awarded automatically to members who accumulate 30 hours in the lab.", icon: "Shield", badgeType: "Milestone", milestoneRequirement: { metric: "hours", value: 30 } },
  { id: "badge_4", title: "Team Contributor", description: "Awarded automatically to members who log 10 hours in the lab.", icon: "Heart", badgeType: "Milestone", milestoneRequirement: { metric: "hours", value: 10 } },
  { id: "badge_5", title: "Workshop Champion", description: "Awarded manually to members who lead or actively assist in technical workshop sessions.", icon: "Zap", badgeType: "Manual" },
  { id: "badge_6", title: "Competition Winner", description: "Awarded manually for outstanding placement or victory in public tournaments.", icon: "Award", badgeType: "Manual" }
]

export const MOCK_BADGE_AWARDS: BadgeAward[] = [
  { id: "award_1", memberId: "mem_1", badgeId: "badge_2", createdAt: new Date().toISOString(), badge: MOCK_BADGES_DATA[1] },
  { id: "award_2", memberId: "mem_1", badgeId: "badge_4", createdAt: new Date().toISOString(), badge: MOCK_BADGES_DATA[3] }
]

export const MOCK_EVENTS_DATA: ClubEvent[] = [
  {
    id: "event_1",
    title: "ROS2 & LiDAR Sensor Fusion Workshop",
    description: "Hands-on lab detailing point cloud conversions, coordinate frame transforms, and navigation mapping nodes.",
    eventDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    location: "Campus Lab Wing 204",
    eventType: "Workshop",
    isPublic: true
  },
  {
    id: "event_2",
    title: "General Body Meeting & Project Pitches",
    description: "Review semester schedules, showcase current mechatronic builds, and recruit new developers for competitive tournaments.",
    eventDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    location: "Student Union Hall B",
    eventType: "Meeting",
    isPublic: true
  },
  {
    id: "event_3",
    title: "Autonomous Rover Speed Run Challenge",
    description: "Indoor navigation track racing. Competitors must autonomously pilot platforms avoiding dynamic obstacles.",
    eventDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
    location: "Engineering Courtyard",
    eventType: "Competition",
    isPublic: true
  }
]

export const MOCK_ANNOUNCEMENTS_DATA: Announcement[] = [
  {
    id: "ann_1",
    title: "Regional Mechatronics Design Cup - Registration Open!",
    content: "We are forming three design squads for the upcoming championship. Travel fees, parts budgets, and registrations are fully funded by the club. Submit your signup in the main lab by Friday.",
    publishedDate: new Date().toISOString(),
    authorName: "Sarah Jenkins (President)",
    category: "Competition",
    isPinned: true
  },
  {
    id: "ann_2",
    title: "New Jetson Orin Nano Developer Kits Available",
    content: "The mechatronics hardware inventory has been stocked with four new developer kits. Check out keys from the lab manager to test computer vision sorting models.",
    publishedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    authorName: "Dr. David Vance (Advisor)",
    category: "General",
    isPinned: false
  }
]
