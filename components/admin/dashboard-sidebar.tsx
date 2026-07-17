"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import { LayoutDashboard, FolderKanban, Users, UserCheck, Milestone, CheckSquare, Calendar, Trophy, LogOut, Award, Megaphone } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

const MENU_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban },
  { label: "Members", href: "/admin/members", icon: Users },
  { label: "Tasks", href: "/admin/tasks", icon: CheckSquare },
  { label: "Activities", href: "/admin/activities", icon: Calendar },
  { label: "Competitions", href: "/admin/competitions", icon: Trophy },
  { label: "Badges", href: "/admin/badges", icon: Award },
  { label: "Events", href: "/admin/events", icon: Calendar },
  { label: "Announcements", href: "/admin/announcements", icon: Megaphone },
  { label: "Leadership", href: "/admin/leadership", icon: UserCheck },
  { label: "Goals", href: "/admin/goals", icon: Milestone },
]

export const DashboardSidebar: React.FC = () => {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.refresh()
  }

  return (
    <aside className="w-64 bg-[#0B192C] text-slate-300 flex flex-col border-r border-[rgba(255,255,255,0.05)] h-screen sticky top-0">
      {/* Brand Header */}
      <div className="h-16 border-b border-[rgba(255,255,255,0.05)] flex items-center px-6 gap-2">
        <span className="font-display font-bold text-lg text-white tracking-tight">
          RoboClub
        </span>
        <span className="text-[9px] uppercase font-mono tracking-widest px-1.5 py-0.5 rounded-[2px] bg-teal-500/10 text-teal-400 border border-teal-500/20">
          Admin
        </span>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 py-6 px-4 flex flex-col gap-1.5">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-[4px] text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400",
                {
                  "bg-[#1E515A] text-white": isActive,
                  "hover:bg-[rgba(255,255,255,0.03)] text-slate-400 hover:text-slate-100": !isActive,
                }
              )}
            >
              <Icon className="w-4.5 h-4.5" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Footer / Logout */}
      <div className="p-4 border-t border-[rgba(255,255,255,0.05)]">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-[4px] text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/5 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
        >
          <LogOut className="w-4.5 h-4.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
