import * as React from "react"
import { Compass } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { getMemberProfileByUserId } from "@/lib/services"
import { HistoryClient } from "./history-client"

export default async function MemberPortalHistoryPage() {
  const supabase = await createClient()

  // Get current user session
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

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0B192C]">
          History & Points Ledger
        </h1>
        <p className="mt-1.5 text-sm text-[#64748B] font-body leading-relaxed">
          Review your chronological participation entries and inspect details of points adjustments.
        </p>
      </div>

      {/* Interactive Logs Manager */}
      <HistoryClient memberId={member.id} />
    </div>
  )
}
