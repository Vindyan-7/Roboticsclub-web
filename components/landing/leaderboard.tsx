"use client"

import * as React from "react"
import { Trophy, Clock, Target, Shield, Award, Star, Zap, Heart } from "lucide-react"
import { LeaderboardMember, Badge } from "@/types"
import { SectionHeader } from "@/components/ui/section-header"
import { cn } from "@/lib/utils"

export interface LeaderboardProps {
  members: LeaderboardMember[]
  memberBadges?: Record<string, Badge[]>
}

const getBadgeIcon = (iconName: string) => {
  switch (iconName) {
    case "Trophy": return Trophy
    case "Star": return Star
    case "Zap": return Zap
    case "Shield": return Shield
    case "Heart": return Heart
    default: return Award
  }
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ members, memberBadges }) => {
  const [activeTab, setActiveTab] = React.useState<"all" | "monthly" | "events">("all")

  return (
    <section id="leaderboard" className="py-16 md:py-24 bg-[#F8F9FA] border-b border-[rgba(11,25,44,0.08)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header and Segmented Filters */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-14">
          <SectionHeader
            tagline="LEAGUE"
            title="Member Leaderboard"
            description="Recognizing top contributors based on logged lab hours, task completion, and event participation."
            align="left"
            className="mb-0"
          />

          {/* Segmented Filter Control */}
          <div
            role="tablist"
            aria-label="Leaderboard Filters"
            className="inline-flex bg-slate-200/50 p-1 rounded-[4px] border border-[rgba(11,25,44,0.08)] self-start md:self-auto"
          >
            {(["all", "monthly", "events"] as const).map((tab) => (
              <button
                key={tab}
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded-[2px] transition-all cursor-pointer capitalize focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A]",
                  {
                    "bg-white text-[#0B192C] shadow-sm border border-[rgba(11,25,44,0.04)]": activeTab === tab,
                    "text-[#64748B] hover:text-[#0B192C]": activeTab !== tab,
                  }
                )}
              >
                {tab === "all" ? "All Time" : tab}
              </button>
            ))}
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
          <div className="overflow-x-auto w-full -webkit-overflow-scrolling-touch">
            <table className="w-full border-collapse text-left text-sm min-w-[500px] sm:min-w-0">
              <thead>
                <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                  <th className="py-3 px-6 w-16 text-center">Rank</th>
                  <th className="py-3 px-6">Member</th>
                  <th className="py-3 px-6 hidden sm:table-cell">Active Project</th>
                  <th className="py-3 px-6 hidden md:table-cell text-center">Logged Hours</th>
                  <th className="py-3 px-6 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
                {members.map((row) => {
                  const isFirst = row.rank === 1
                  const isSecond = row.rank === 2
                  const isThird = row.rank === 3

                  return (
                    <tr
                      key={row.id}
                      className={cn(
                        "transition-colors hover:bg-slate-50/50",
                        {
                          "bg-[#D97706]/[0.02] border-l-4 border-l-[#D97706]": isFirst,
                          "border-l-4 border-l-slate-400": isSecond,
                          "border-l-4 border-l-amber-700": isThird,
                        }
                      )}
                    >
                      {/* Rank Column */}
                      <td className="py-4 px-6 text-center font-bold">
                        <div className="flex items-center justify-center">
                          {isFirst ? (
                            <Trophy className="w-5 h-5 text-[#D97706]" aria-label="First Place Trophy" />
                          ) : isSecond ? (
                            <Shield className="w-5 h-5 text-slate-400" aria-label="Second Place Medal" />
                          ) : isThird ? (
                            <Shield className="w-5 h-5 text-amber-700" aria-label="Third Place Medal" />
                          ) : (
                            <span className="text-slate-500 font-mono" aria-label={`Rank ${row.rank}`}>
                              #{row.rank}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Member Info */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          {/* Avatar Placeholder */}
                          <div className="w-8 h-8 rounded-full bg-[#0B192C]/5 border border-[rgba(11,25,44,0.05)] flex items-center justify-center font-mono text-xs font-bold text-[#1E515A]" aria-hidden="true">
                            {row.name.split(" ").map(n => n[0]).join("")}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-[#0B192C]">{row.name}</span>
                              {((memberBadges?.[row.id]) || []).slice(0, 3).map((badge) => {
                                const IconComp = getBadgeIcon(badge.icon)
                                return (
                                  <div
                                    key={badge.id}
                                    className="p-0.5 bg-[#1E515A]/5 border border-[#1E515A]/10 text-[#1E515A] rounded-[2px] cursor-help"
                                    title={`${badge.title}: ${badge.description}`}
                                  >
                                    <IconComp className="w-2.5 h-2.5" />
                                  </div>
                                )
                              })}
                            </div>
                            <span className="block text-[10px] text-[#64748B] sm:hidden font-mono mt-0.5">
                              {row.activeProject}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Active Project (Hidden on Mobile) */}
                      <td className="py-4 px-6 hidden sm:table-cell text-[#1E293B]">
                        <div className="flex items-center gap-2">
                          <Target className="w-3.5 h-3.5 text-[#1E515A]" aria-hidden="true" />
                          <span>{row.activeProject}</span>
                        </div>
                      </td>

                      {/* Logged Hours (Hidden on Mobile/Tablet) */}
                      <td className="py-4 px-6 hidden md:table-cell text-center font-mono text-[#1E293B]">
                        <div className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                          <span>{row.loggedHours} hrs</span>
                        </div>
                      </td>

                      {/* Points */}
                      <td className="py-4 px-6 text-right font-mono font-bold text-[#0B192C]">
                        {row.score.toLocaleString()}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
