"use client"

import * as React from "react"
import { Milestone, FileText, RefreshCw } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { isSupabaseConfigured } from "@/lib/supabase"
import { PointsTransaction, ParticipationRecord, DbPointsTransaction } from "@/types"
import { 
  MOCK_TRANSACTIONS_DATA, MOCK_PARTICIPATION_DATA, 
  MOCK_TASKS_DATA, MOCK_ACTIVITIES_DATA, MOCK_COMPETITIONS_DATA 
} from "@/lib/data"

interface HistoryClientProps {
  memberId: string
}

interface JoinedParticipationRecord {
  id: string
  member_id: string
  activity_id: string | null
  competition_id: string | null
  task_id: string | null
  record_type: "Task" | "Activity" | "Competition"
  role: string | null
  performance_notes: string | null
  points_awarded: number
  logged_hours: number
  activities?: { title: string } | null
  competitions?: { title: string } | null
  tasks?: { title: string } | null
}

export const HistoryClient: React.FC<HistoryClientProps> = ({ memberId }) => {
  const supabase = createClient()
  const [activeTab, setActiveTab] = React.useState<"participation" | "ledger">("participation")
  const [transactions, setTransactions] = React.useState<PointsTransaction[]>([])
  const [participations, setParticipations] = React.useState<(ParticipationRecord & { referenceTitle?: string })[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMsg, setErrorMsg] = React.useState("")
  const [refreshTrigger, setRefreshTrigger] = React.useState(0)

  React.useEffect(() => {
    let active = true

    const loadLogs = async () => {
      if (!isSupabaseConfigured) {
        // Fallback local mock filtered logs
        const matchTxs = MOCK_TRANSACTIONS_DATA.filter((t) => t.memberId === memberId)
        setTransactions(matchTxs)

        const matchPrs = MOCK_PARTICIPATION_DATA.filter((p) => p.memberId === memberId)
        const mapped = matchPrs.map((pr) => {
          let refTitle = "Task Completed"
          if (pr.recordType === "Task") {
            const match = MOCK_TASKS_DATA.find((t) => t.id === pr.taskId)
            refTitle = match ? match.title : "Task Completed"
          } else if (pr.recordType === "Activity") {
            const match = MOCK_ACTIVITIES_DATA.find((a) => a.id === pr.activityId)
            refTitle = match ? match.title : "Event Attended"
          } else if (pr.recordType === "Competition") {
            const match = MOCK_COMPETITIONS_DATA.find((c) => c.id === pr.competitionId)
            refTitle = match ? match.title : "Competition Attended"
          }
          return { ...pr, referenceTitle: refTitle }
        })
        setParticipations(mapped)
        setIsLoading(false)
        return
      }

      try {
        const [txRes, prRes] = await Promise.all([
          supabase.from("points_transactions").select("*").eq("member_id", memberId).order("created_at", { ascending: false }),
          supabase.from("participation_records").select("*, activities(title), competitions(title), tasks(title)").eq("member_id", memberId).order("created_at", { ascending: false })
        ])

        if (txRes.error) throw txRes.error
        if (prRes.error) throw prRes.error

        if (active) {
          const mappedTxs = (txRes.data || []).map((t: DbPointsTransaction) => ({
            id: t.id,
            memberId: t.member_id,
            amount: t.amount,
            transactionType: t.transaction_type,
            description: t.description,
            participationRecordId: t.participation_record_id || undefined,
            createdAt: t.created_at
          }))
          setTransactions(mappedTxs)

          const mappedPrs = (prRes.data || []).map((pr: JoinedParticipationRecord) => {
            let refTitle = "Points Modification"
            if (pr.record_type === "Task") {
              refTitle = pr.tasks?.title || "Task Completed"
            } else if (pr.record_type === "Activity") {
              refTitle = pr.activities?.title || "Event Attended"
            } else if (pr.record_type === "Competition") {
              refTitle = pr.competitions?.title || "Competition Attended"
            }

            return {
              id: pr.id,
              memberId: pr.member_id,
              activityId: pr.activity_id || undefined,
              competitionId: pr.competition_id || undefined,
              taskId: pr.task_id || undefined,
              recordType: pr.record_type,
              role: pr.role || undefined,
              performanceNotes: pr.performance_notes || undefined,
              pointsAwarded: pr.points_awarded,
              loggedHours: Number(pr.logged_hours) || 0,
              referenceTitle: refTitle
            }
          })
          setParticipations(mappedPrs)
        }
      } catch (err: unknown) {
        const error = err as Error
        if (active) {
          setErrorMsg("Failed to query histories: " + error.message)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadLogs()

    return () => {
      active = false
    }
  }, [supabase, memberId, refreshTrigger])

  const triggerRefresh = () => {
    setIsLoading(true)
    setRefreshTrigger((prev) => prev + 1)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Action buttons */}
      <div className="flex justify-between items-center">
        <div className="border-b border-[rgba(11,25,44,0.08)] flex gap-6 flex-1">
          <button
            onClick={() => setActiveTab("participation")}
            className={`pb-3 text-sm font-semibold border-b-2 transition-all focus:outline-none ${
              activeTab === "participation"
                ? "border-[#1E515A] text-[#1E515A]"
                : "border-transparent text-[#64748B] hover:text-[#0B192C]"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Milestone className="w-4 h-4" /> Participation Logs ({participations.length})
            </span>
          </button>
          <button
            onClick={() => setActiveTab("ledger")}
            className={`pb-3 text-sm font-semibold border-b-2 transition-all focus:outline-none ${
              activeTab === "ledger"
                ? "border-[#1E515A] text-[#1E515A]"
                : "border-transparent text-[#64748B] hover:text-[#0B192C]"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <FileText className="w-4 h-4" /> Score Ledger ({transactions.length})
            </span>
          </button>
        </div>

        <button
          onClick={triggerRefresh}
          className="ml-4 p-1.5 text-[#64748B] hover:text-[#0B192C] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A]"
          aria-label="Refresh Logs"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-[2px] text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {/* Tab 1 content: Participation Logs */}
      {activeTab === "participation" && (
        <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
          <div className="overflow-x-auto w-full">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                  <th className="py-3 px-6">Type</th>
                  <th className="py-3 px-6">Item Description</th>
                  <th className="py-3 px-6">Role</th>
                  <th className="py-3 px-6 text-center">Hours</th>
                  <th className="py-3 px-6 text-right">Points Earned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
                {isLoading && participations.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                      Loading participation history...
                    </td>
                  </tr>
                ) : participations.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                      No participation logs recorded.
                    </td>
                  </tr>
                ) : (
                  participations.map((pr) => (
                    <tr key={pr.id} className="hover:bg-slate-50/50">
                      <td className="py-4 px-6 font-mono text-[10px] uppercase font-bold text-[#1E515A]">
                        {pr.recordType}
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-semibold text-[#0B192C]">{pr.referenceTitle}</span>
                        {pr.performanceNotes && (
                          <span className="block text-xs text-[#64748B] mt-0.5 italic">
                            {pr.performanceNotes}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-[#1E293B]">{pr.role || "-"}</td>
                      <td className="py-4 px-6 text-center font-mono text-[#64748B]">
                        {pr.loggedHours} hrs
                      </td>
                      <td className="py-4 px-6 text-right font-mono font-bold text-teal-600">
                        +{pr.pointsAwarded}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2 content: Score Ledger */}
      {activeTab === "ledger" && (
        <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
          <div className="overflow-x-auto w-full">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                  <th className="py-3 px-6">Date</th>
                  <th className="py-3 px-6">Type</th>
                  <th className="py-3 px-6">Description / Transaction</th>
                  <th className="py-3 px-6 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
                {isLoading && transactions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-[#64748B]">
                      Loading ledger transactions...
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-[#64748B]">
                      No ledger transactions found.
                    </td>
                  </tr>
                ) : (
                  transactions.map((tx) => {
                    const isPositive = tx.amount >= 0
                    return (
                      <tr key={tx.id} className="hover:bg-slate-50/50">
                        <td className="py-4 px-6 font-mono text-xs text-[#64748B]">
                          {new Date(tx.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-6 text-[#1E293B]">
                          <span className="text-[10px] uppercase font-mono tracking-wider font-bold px-1.5 py-0.5 rounded-[2px] bg-slate-100 border text-slate-700">
                            {tx.transactionType}
                          </span>
                        </td>
                        <td className="py-4 px-6 font-semibold text-[#0B192C]">{tx.description}</td>
                        <td className={`py-4 px-6 text-right font-mono font-bold ${
                          isPositive ? "text-teal-600" : "text-red-600"
                        }`}>
                          {isPositive ? `+${tx.amount}` : tx.amount}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
