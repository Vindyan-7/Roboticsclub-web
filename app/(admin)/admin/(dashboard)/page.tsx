import * as React from "react"
import Link from "next/link"
import { ArrowRight, FolderKanban, Users, Milestone, Trophy } from "lucide-react"
import { getProjects, getLeadershipProfiles, getSemesterGoals, getLeaderboard } from "@/lib/services"

export default async function AdminDashboardPage() {
  // Fetch summaries
  const [projects, leadership, goals, leaderboard] = await Promise.all([
    getProjects(),
    getLeadershipProfiles(),
    getSemesterGoals(),
    getLeaderboard()
  ])

  const stats = [
    { label: "Active Projects", count: projects.length, icon: FolderKanban, href: "/admin/projects", color: "text-[#D97706] bg-[#D97706]/5" },
    { label: "Leadership Roles", count: leadership.length, icon: Users, href: "/admin/leadership", color: "text-sky-500 bg-sky-500/5" },
    { label: "Semester Goals", count: goals.length, icon: Milestone, href: "/admin/goals", color: "text-[#1E515A] bg-[#1E515A]/5" },
    { label: "Leaderboard Standings", count: leaderboard.length, icon: Trophy, href: "/admin/leaderboard", color: "text-[#D97706] bg-[#D97706]/5" },
  ]

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Welcome header */}
      <div>
        <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0B192C]">
          Dashboard Overview
        </h1>
        <p className="mt-1.5 text-sm text-[#64748B] font-body leading-relaxed">
          Welcome to the club management portal. Select a section to modify public landing page contents.
        </p>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] p-6 hover:shadow-[0_4px_20px_rgba(11,25,44,0.015)] transition-all flex flex-col justify-between group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A]"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#64748B] font-body">
                  {stat.label}
                </span>
                <div className={`p-2 rounded-[4px] ${stat.color} border border-black/5`}>
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
              </div>
              <div className="mt-6 flex items-baseline justify-between">
                <span className="text-3xl font-bold font-display text-[#0B192C]">
                  {stat.count}
                </span>
                <span className="text-xs font-semibold font-mono text-[#1E515A] group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  Manage <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          )
        })}
      </div>

      {/* Guide details */}
      <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] p-6 flex flex-col gap-4">
        <h2 className="font-display font-bold text-lg text-[#0B192C]">
          System Integration Guide
        </h2>
        <p className="text-sm text-[#64748B] font-body leading-relaxed">
          Updates made in this dashboard write directly to your Supabase PostgreSQL instance. RLS policies safeguard the tables so anonymous visitors can only inspect/view entries while edit permissions are restricted to authenticated administrator accounts.
        </p>
      </div>
    </div>
  )
}
