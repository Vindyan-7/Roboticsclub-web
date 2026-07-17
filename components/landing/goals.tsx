import * as React from "react"
import { Wrench, Trophy, Cpu, Layers, Users, Eye } from "lucide-react"
import { SemesterGoal } from "@/types"
import { SectionHeader } from "@/components/ui/section-header"
import { cn } from "@/lib/utils"

// Icon resolver map for dynamic rendering
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Wrench,
  Trophy,
  Cpu,
  Layers,
  Users,
  Eye
}

export interface GoalsProps {
  goals: SemesterGoal[]
}

export const Goals: React.FC<GoalsProps> = ({ goals }) => {
  return (
    <section id="goals" className="py-16 md:py-24 bg-white border-b border-[rgba(11,25,44,0.08)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          tagline="ROADMAP"
          title="Semester Goals"
          description="Targets we are aiming for during the current academic term."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal) => {
            const GoalIcon = ICON_MAP[goal.icon] || Cpu

            return (
              <div
                key={goal.id}
                className="bg-[#F8F9FA] rounded-[4px] border border-[rgba(11,25,44,0.08)] p-5 flex flex-col justify-between transition-all duration-200 hover:border-[#1E515A]/20 hover:shadow-[0_4px_15px_rgba(11,25,44,0.015)]"
              >
                <div>
                  {/* Top Bar with Icon and Status */}
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className="p-2 rounded-[4px] bg-[#1E515A]/5 border border-[#1E515A]/10 text-[#1E515A]"
                      aria-hidden="true"
                    >
                      <GoalIcon className="w-5 h-5" />
                    </div>

                    {/* Status Badge */}
                    <span
                      className={cn(
                        "text-[9px] uppercase font-mono tracking-wider font-bold px-2 py-0.5 rounded-[2px] border",
                        {
                          "bg-[#1E515A]/10 text-[#1E515A] border-[#1E515A]/20": goal.status === "On Track",
                          "bg-[#D97706]/10 text-[#D97706] border-[#D97706]/20": goal.status === "In Progress",
                          "bg-[#0B192C]/5 text-[#0B192C] border-[#0B192C]/10": goal.status === "Completed",
                          "bg-slate-100 text-slate-500 border-slate-200": goal.status === "Not Started",
                        }
                      )}
                    >
                      {goal.status}
                    </span>
                  </div>

                  {/* Goal Content */}
                  <h3 className="font-display font-bold text-base text-[#0B192C] leading-snug">
                    {goal.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#64748B] font-body leading-relaxed">
                    {goal.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
