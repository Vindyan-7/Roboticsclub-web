import * as React from "react"
import { Compass, Award, Clock, Milestone, Trophy, Star, Zap, Shield, Heart } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { getMemberProfileByUserId, getMemberScoreDetails, getMemberBadges } from "@/lib/services"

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

export default async function MemberPortalDashboardPage() {
  const supabase = await createClient()

  // Get user session
  const { data: { user } } = await supabase.auth.getUser()
  const userId = user?.id || "fallback"
  const member = await getMemberProfileByUserId(userId)

  if (!member) {
    return (
      <div className="p-8 text-center text-sm text-[#64748B] min-h-screen flex flex-col items-center justify-center">
        <Compass className="w-12 h-12 text-slate-300 mb-3" />
        <p className="font-semibold text-slate-700">Roster profile not mapped</p>
        <p className="mt-1 text-xs text-slate-500 max-w-sm text-center">
          No club member roster profile matched to this account email ({user?.email || "anonymous"}). Please contact a club administrator.
        </p>
      </div>
    )
  }

  // Get score details from db view
  const { score, loggedHours } = await getMemberScoreDetails(member.id)

  // Fetch project context
  let projectTitle = "General"
  try {
    const { data: projData } = await supabase
      .from("projects")
      .select("title")
      .eq("id", member.activeProjectId || "")
      .maybeSingle()

    if (projData) {
      projectTitle = projData.title
    }
  } catch {
    // Ignore and fallback
  }

  // Fetch member badges
  const badges = await getMemberBadges(member.id)

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Welcome Banner */}
      <div>
        <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0B192C]">
          Welcome Back, {member.name}!
        </h1>
        <p className="mt-1 text-sm text-[#64748B] font-body leading-relaxed">
          Track your points progress, project allocations, and lab involvement.
        </p>
      </div>

      {/* Member Identity Card */}
      <div className="bg-gradient-to-br from-[#0B192C] to-[#1E515A] rounded-[4px] p-6 md:p-8 text-white relative overflow-hidden shadow-md">
        {/* Decorative Grid Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.05),transparent)] pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-full bg-white/10 border border-white/10 flex items-center justify-center font-mono text-xl font-bold text-white uppercase">
              {member.name.split(" ").map(n => n[0]).join("")}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-xl md:text-2xl text-white">
                  {member.name}
                </span>
                <span className="text-[10px] font-mono font-bold bg-white/20 text-white px-2 py-0.5 rounded-[2px] border border-white/10">
                  {member.memberId}
                </span>
              </div>
              <p className="text-sm text-slate-300 font-body mt-1">
                {member.major || "Major Not Configured"} &bull; {member.year || "Year Not Configured"}
              </p>
              <p className="text-xs font-mono text-slate-400 mt-2 flex items-center gap-1.5">
                <Milestone className="w-3.5 h-3.5 text-teal-400" />
                Active Project Assignment: <span className="text-white font-semibold">{projectTitle}</span>
              </p>
            </div>
          </div>

          {/* Stats Badges Grid */}
          <div className="flex gap-8 border-t md:border-t-0 border-white/10 pt-6 md:pt-0">
            <div className="text-center">
              <span className="block text-[9px] uppercase font-mono text-slate-300 tracking-wider flex items-center justify-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-400" /> Total Points
              </span>
              <span className="text-4xl font-bold font-display text-amber-400 mt-1 block">
                {score}
              </span>
            </div>
            <div className="w-px bg-white/15 self-stretch" />
            <div className="text-center">
              <span className="block text-[9px] uppercase font-mono text-slate-300 tracking-wider flex items-center justify-center gap-1">
                <Clock className="w-3.5 h-3.5 text-teal-400" /> Logged Lab Hours
              </span>
              <span className="text-4xl font-bold font-display text-white mt-1 block">
                {loggedHours} <span className="text-xs text-slate-400 font-normal">hrs</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Earned Achievements Inventory */}
      {badges.length > 0 && (
        <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] p-6 shadow-sm">
          <h2 className="font-display font-bold text-lg text-[#0B192C] mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-[#1E515A]" /> Earned Badges & Achievements
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {badges.map((aw) => {
              if (!aw.badge) return null
              const IconComp = getBadgeIcon(aw.badge.icon)
              return (
                <div key={aw.id} className="p-4 rounded-[4px] border border-[rgba(11,25,44,0.06)] bg-slate-50/50 flex items-start gap-3">
                  <div className="p-2 bg-[#1E515A]/5 border border-[#1E515A]/10 text-[#1E515A] rounded-[4px] mt-0.5">
                    <IconComp className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-xs text-[#0B192C] block">{aw.badge.title}</span>
                    <span className="text-[10px] text-[#64748B] block mt-0.5 leading-relaxed">{aw.badge.description}</span>
                    {aw.awardNotes && (
                      <span className="text-[9px] text-[#1E515A] block mt-1.5 bg-[#1E515A]/5 px-2 py-0.5 rounded-[2px] border border-[#1E515A]/10 italic">
                        &quot;{aw.awardNotes}&quot;
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Portal Self-Service Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] p-6 shadow-sm">
          <h2 className="font-display font-bold text-lg text-[#0B192C]">
            How to Earn Points
          </h2>
          <p className="mt-2 text-sm text-[#64748B] font-body leading-relaxed">
            Attend General Body Meetings (GBMs), workshop tutorials, and log lab hours while working on club projects. Check the **Tasks Backlog** tab in the sidebar to inspect open development goals and point multipliers.
          </p>
        </div>

        <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] p-6 shadow-sm">
          <h2 className="font-display font-bold text-lg text-[#0B192C]">
            Profile Security & Verification
          </h2>
          <p className="mt-2 text-sm text-[#64748B] font-body leading-relaxed font-normal">
            Your member profile and ledger are linked to your university email. Point allocations are audited via ledger adjustments. If you notice any point discrepancy, contact an administrator.
          </p>
        </div>
      </div>
    </div>
  )
}
