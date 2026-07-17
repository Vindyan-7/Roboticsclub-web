"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, Award, Activity as ActivityIcon, Plus, RefreshCw, Milestone, FileText, X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { isSupabaseConfigured } from "@/lib/supabase"
import { 
  Member, Task, Activity, Competition, 
  ParticipationRecord, PointsTransaction, DbPointsTransaction, DbParticipationRecord,
  Badge, BadgeAward
} from "@/types"
import { Button } from "@/components/ui/button"
import { Input, TextArea, Select } from "@/components/admin/form-components"
import { 
  MOCK_MEMBERS_DATA, PROJECTS_DATA, MOCK_TASKS_DATA, 
  MOCK_ACTIVITIES_DATA, MOCK_COMPETITIONS_DATA, 
  MOCK_PARTICIPATION_DATA, MOCK_TRANSACTIONS_DATA,
  MOCK_BADGES_DATA, MOCK_BADGE_AWARDS
} from "@/lib/data"
import { getBadges, getMemberBadges, awardBadgeManually, checkAndAwardMilestones } from "@/lib/services"
import { getBadgeIcon } from "../../badges/page"

interface ClientProps {
  id: string
}

interface JoinedParticipationRecord extends DbParticipationRecord {
  activities?: { title: string } | null
  competitions?: { title: string } | null
  tasks?: { title: string } | null
}

export const MemberDetailsClient: React.FC<ClientProps> = ({ id }) => {
  const supabase = createClient()
  
  // Data State
  const [member, setMember] = React.useState<Member | null>(null)
  const [activeProjectTitle, setActiveProjectTitle] = React.useState("General")
  const [score, setScore] = React.useState(0)
  const [hours, setHours] = React.useState(0)
  const [transactions, setTransactions] = React.useState<PointsTransaction[]>([])
  const [participations, setParticipations] = React.useState<(ParticipationRecord & { referenceTitle?: string })[]>([])
  const [memberBadges, setMemberBadges] = React.useState<BadgeAward[]>([])
  const [allBadges, setAllBadges] = React.useState<Badge[]>([])
  
  // Selector Dropdowns lists
  const [tasks, setTasks] = React.useState<Task[]>([])
  const [activities, setActivities] = React.useState<Activity[]>([])
  const [competitions, setCompetitions] = React.useState<Competition[]>([])
  
  // Page UI State
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMsg, setErrorMsg] = React.useState("")
  const [successMsg, setSuccessMsg] = React.useState("")
  const [refreshTrigger, setRefreshTrigger] = React.useState(0)
  const [activeTab, setActiveTab] = React.useState<"participation" | "ledger">("participation")
  
  // Forms State
  const [isLogOpen, setIsLogOpen] = React.useState(false)
  const [isAdjustmentOpen, setIsAdjustmentOpen] = React.useState(false)
  const [isAwardOpen, setIsAwardOpen] = React.useState(false)
  
  // Log Participation Form Inputs
  const [recordType, setRecordType] = React.useState<"Task" | "Activity" | "Competition">("Task")
  const [referenceId, setReferenceId] = React.useState("")
  const [role, setRole] = React.useState("")
  const [loggedHoursInput, setLoggedHoursInput] = React.useState("0")
  const [performanceNotes, setPerformanceNotes] = React.useState("")
  
  // Manual Adjustment Form Inputs
  const [adjAmount, setAdjAmount] = React.useState("")
  const [adjDescription, setAdjDescription] = React.useState("")
  const [adjType, setAdjType] = React.useState<"Adjustment" | "Manual Award">("Manual Award")

  // Award Badge Form Inputs
  const [selectedBadgeId, setSelectedBadgeId] = React.useState("")
  const [awardNotes, setAwardNotes] = React.useState("")

  React.useEffect(() => {
    let active = true

    const loadData = async () => {
      setErrorMsg("")
      if (!isSupabaseConfigured) {
        // Fallback Local mock evaluations
        const matchMem = MOCK_MEMBERS_DATA.find((m) => m.id === id)
        if (!matchMem) {
          setErrorMsg("Member not found.")
          setIsLoading(false)
          return
        }
        setMember(matchMem)

        const matchProj = PROJECTS_DATA.find((p) => p.id === matchMem.activeProjectId)
        setActiveProjectTitle(matchProj ? matchProj.title : "General")

        // Filter mock ledger and participation
        const matchTxs = MOCK_TRANSACTIONS_DATA.filter((tx) => tx.memberId === id)
        setTransactions(matchTxs)
        setScore(matchTxs.reduce((sum, tx) => sum + tx.amount, 0))

        const matchPrs = MOCK_PARTICIPATION_DATA.filter((pr) => pr.memberId === id)
        setHours(matchPrs.reduce((sum, pr) => sum + pr.loggedHours, 0))

        const mappedPrs = matchPrs.map((pr) => {
          let refTitle = "Unknown Task"
          if (pr.recordType === "Task") {
            const tMatch = MOCK_TASKS_DATA.find((t) => t.id === pr.taskId)
            refTitle = tMatch ? tMatch.title : "Task Completed"
          } else if (pr.recordType === "Activity") {
            const aMatch = MOCK_ACTIVITIES_DATA.find((a) => a.id === pr.activityId)
            refTitle = aMatch ? aMatch.title : "Event Attended"
          } else if (pr.recordType === "Competition") {
            const cMatch = MOCK_COMPETITIONS_DATA.find((c) => c.id === pr.competitionId)
            refTitle = cMatch ? cMatch.title : "Competition Attended"
          }
          return { ...pr, referenceTitle: refTitle }
        })
        setParticipations(mappedPrs)

        // Mock Badges
        const mBadges = MOCK_BADGE_AWARDS.filter((ba) => ba.memberId === id)
        setMemberBadges(mBadges)
        setAllBadges(MOCK_BADGES_DATA)

        setTasks(MOCK_TASKS_DATA)
        setActivities(MOCK_ACTIVITIES_DATA)
        setCompetitions(MOCK_COMPETITIONS_DATA)
        setIsLoading(false)
        return
      }

      try {
        const [
          memberRes,
          leaderboardRes,
          projectsRes,
          txRes,
          prRes,
          tasksRes,
          actsRes,
          compsRes,
          memberBadgesList,
          allBadgesList
        ] = await Promise.all([
          supabase.from("members").select("*").eq("id", id).maybeSingle(),
          supabase.from("derived_leaderboard").select("score, logged_hours").eq("id", id).maybeSingle(),
          supabase.from("projects").select("id, title"),
          supabase.from("points_transactions").select("*").eq("member_id", id).order("created_at", { ascending: false }),
          supabase.from("participation_records").select("*, activities(title), competitions(title), tasks(title)").eq("member_id", id).order("created_at", { ascending: false }),
          supabase.from("tasks").select("*"),
          supabase.from("activities").select("*"),
          supabase.from("competitions").select("*"),
          getMemberBadges(id),
          getBadges()
        ])

        if (memberRes.error) throw memberRes.error
        if (txRes.error) throw txRes.error
        if (prRes.error) throw prRes.error

        if (active) {
          if (!memberRes.data) {
            setErrorMsg("Member profile not found in Supabase.")
            return
          }

          const dbMem = memberRes.data
          setMember({
            id: dbMem.id,
            memberId: dbMem.member_id,
            name: dbMem.name,
            email: dbMem.email || undefined,
            major: dbMem.major || undefined,
            year: dbMem.year || undefined,
            imageUrl: dbMem.avatar_url || undefined,
            activeProjectId: dbMem.active_project_id || undefined
          })
          const projMatch = (projectsRes.data as { id: string; title: string }[] || []).find((p) => p.id === dbMem.active_project_id)
          setActiveProjectTitle(projMatch ? projMatch.title : "General")

          if (leaderboardRes.data) {
            setScore(leaderboardRes.data.score)
            setHours(leaderboardRes.data.logged_hours)
          } else {
            setScore(0)
            setHours(0)
          }

          // Map transactions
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

          // Map participation records
          const mappedPrs = (prRes.data || []).map((pr: JoinedParticipationRecord) => {
            let refTitle = "Manual points adjustment"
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

          // Badges Lists
          setMemberBadges(memberBadgesList)
          setAllBadges(allBadgesList)

          // Selector references
          setTasks(tasksRes.data || [])
          setActivities(actsRes.data || [])
          setCompetitions(compsRes.data || [])
        }
      } catch (err: unknown) {
        const error = err as Error
        if (active) {
          setErrorMsg("Failed to query details: " + error.message)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [supabase, id, refreshTrigger])

  const triggerRefresh = () => {
    setIsLoading(true)
    setRefreshTrigger((prev) => prev + 1)
  }

  // Prepopulate points dynamically during render
  const derivedPointsAwarded = React.useMemo(() => {
    if (recordType === "Task" && referenceId) {
      const match = tasks.find((t) => t.id === referenceId)
      return match ? match.points.toString() : "0"
    } else if (recordType === "Activity" && referenceId) {
      const match = activities.find((a) => a.id === referenceId)
      return match ? match.defaultPoints.toString() : "5"
    } else if (recordType === "Competition") {
      return "50" // Default points for competitions
    }
    return "0"
  }, [recordType, referenceId, tasks, activities])

  const handleRecordParticipation = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    setSuccessMsg("")

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    if (!referenceId && recordType !== "Competition") {
      setErrorMsg("Please select a target task or activity.")
      return
    }

    setIsLoading(true)

    try {
      const taskId = recordType === "Task" ? referenceId : null
      const activityId = recordType === "Activity" ? referenceId : null
      const competitionId = recordType === "Competition" ? referenceId : null
      const pts = parseInt(derivedPointsAwarded) || 0
      const hrsVal = parseFloat(loggedHoursInput) || 0.0

      // 1. Insert Participation Record
      const { data: prData, error: prErr } = await supabase
        .from("participation_records")
        .insert([{
          member_id: id,
          activity_id: activityId,
          competition_id: competitionId,
          task_id: taskId,
          record_type: recordType,
          role: role || null,
          performance_notes: performanceNotes || null,
          points_awarded: pts,
          logged_hours: hrsVal
        }])
        .select()
        .single()

      if (prErr) throw prErr

      // 2. Insert Points Ledger Transaction referencing the participation record
      let desc = ""
      if (recordType === "Task") {
        const match = tasks.find((t) => t.id === taskId)
        desc = `Completed Task: ${match ? match.title : "Robotics Task"}`
      } else if (recordType === "Activity") {
        const match = activities.find((a) => a.id === activityId)
        desc = `Attended Activity: ${match ? match.title : "Robotics Event"}`
      } else {
        const match = competitions.find((c) => c.id === competitionId)
        desc = `Participated in Competition: ${match ? match.title : "National Competition"}`
      }

      const { error: txErr } = await supabase
        .from("points_transactions")
        .insert([{
          member_id: id,
          amount: pts,
          transaction_type: recordType === "Task" ? "Task Completion" : (recordType === "Activity" ? "Event Participation" : "Competition Participation"),
          description: desc,
          participation_record_id: prData.id
        }])

      if (txErr) throw txErr

      // Check automated milestones
      await checkAndAwardMilestones(id)

      setSuccessMsg("Participation and points ledger transaction successfully recorded.")
      setIsLogOpen(false)
      
      // Clear Form
      setReferenceId("")
      setRole("")
      setLoggedHoursInput("0")
      setPerformanceNotes("")
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to record participation: " + error.message)
      setIsLoading(false)
    }
  }

  const handleManualAdjustment = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    setSuccessMsg("")

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    const amt = parseInt(adjAmount)
    if (isNaN(amt)) {
      setErrorMsg("Please enter a valid numeric points value.")
      return
    }

    if (!adjDescription) {
      setErrorMsg("Please enter a description for the ledger adjustment.")
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase
        .from("points_transactions")
        .insert([{
          member_id: id,
          amount: amt,
          transaction_type: adjType,
          description: adjDescription
        }])

      if (error) throw error

      // Check automated milestones
      await checkAndAwardMilestones(id)

      setSuccessMsg("Points ledger adjusted successfully.")
      setIsAdjustmentOpen(false)
      setAdjAmount("")
      setAdjDescription("")
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to record adjustment: " + error.message)
      setIsLoading(false)
    }
  }

  const handleAwardBadge = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    setSuccessMsg("")

    if (!selectedBadgeId) {
      setErrorMsg("Please select a badge to award.")
      return
    }

    setIsLoading(true)

    try {
      const { data: userData } = await supabase.auth.getUser()
      const adminUserId = userData?.user?.id
      
      const success = await awardBadgeManually(id, selectedBadgeId, awardNotes, adminUserId)
      if (!success) throw new Error("Database insert failed.")

      setSuccessMsg("Badge awarded successfully.")
      setIsAwardOpen(false)
      setSelectedBadgeId("")
      setAwardNotes("")
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to award badge: " + error.message)
      setIsLoading(false)
    }
  }

  const handleRecordTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRecordType(e.target.value as "Task" | "Activity" | "Competition")
    setReferenceId("")
  }

  const handleAdjTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setAdjType(e.target.value as "Adjustment" | "Manual Award")
  }

  if (isLoading && !member) {
    return (
      <div className="p-8 text-center text-sm text-[#64748B]">
        Loading member record details...
      </div>
    )
  }

  if (!member) {
    return (
      <div className="p-8 text-center text-sm text-red-600">
        Member not found.
      </div>
    )
  }

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Return Navigation */}
      <div>
        <Link
          href="/admin/members"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E515A] hover:underline uppercase tracking-wider"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Members
        </Link>
      </div>

      {/* Member Profile Banner */}
      <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-full bg-[#0B192C]/5 border flex items-center justify-center font-mono text-xl font-bold text-[#1E515A]">
            {member.name.split(" ").map(n => n[0]).join("")}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-2xl text-[#0B192C]">
                {member.name}
              </h1>
              <span className="text-[10px] font-mono font-bold bg-[#1E515A]/10 text-[#1E515A] px-2 py-0.5 rounded-[2px]">
                {member.memberId}
              </span>
            </div>
            <p className="text-sm text-[#64748B] font-body mt-1">
              {member.major || "No Major Specified"} &bull; {member.year || "No Year Specified"}
            </p>
            <p className="text-xs font-mono text-slate-400 mt-1">
              Active Project: <span className="text-[#1E293B] font-semibold">{activeProjectTitle}</span>
            </p>
            
            {/* Display Earned Badges chips */}
            {memberBadges.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {memberBadges.map((aw) => {
                  if (!aw.badge) return null
                  const IconComp = getBadgeIcon(aw.badge.icon)
                  return (
                    <div 
                      key={aw.id} 
                      className="inline-flex items-center gap-1 px-2 py-1 bg-[#1E515A]/5 border border-[#1E515A]/10 rounded-[4px] text-[10px] text-[#1E515A] font-semibold cursor-help"
                      title={`${aw.badge.title}: ${aw.badge.description} (${aw.badge.badgeType})`}
                    >
                      <IconComp className="w-3 h-3" />
                      <span>{aw.badge.title}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="flex gap-6 border-t md:border-t-0 border-[rgba(11,25,44,0.08)] pt-4 md:pt-0">
          <div className="text-center">
            <span className="block text-[10px] uppercase font-mono text-[#64748B] tracking-wider">
              Total Score
            </span>
            <span className="text-3xl font-bold font-display text-[#D97706] mt-0.5 block">
              {score}
            </span>
          </div>
          <div className="w-px bg-[rgba(11,25,44,0.08)] self-stretch" />
          <div className="text-center">
            <span className="block text-[10px] uppercase font-mono text-[#64748B] tracking-wider">
              Lab Hours
            </span>
            <span className="text-3xl font-bold font-display text-[#0B192C] mt-0.5 block">
              {hours} hrs
            </span>
          </div>
        </div>
      </div>

      {/* Demo Warning Badge */}
      {!isSupabaseConfigured && (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-[4px] text-sm">
          <p className="font-semibold flex items-center gap-2">
            <span>Demo Mode Active</span>
          </p>
          <p className="mt-1 text-xs text-amber-700">
            Supabase is not configured. Log operations and ledger adjustments are simulation-only and will not persist.
          </p>
        </div>
      )}

      {/* Action triggers */}
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" onClick={() => setIsLogOpen(true)} className="gap-1.5 h-9">
          <Plus className="w-4 h-4" /> Log Participation
        </Button>
        <Button variant="outline" onClick={() => setIsAdjustmentOpen(true)} className="gap-1.5 h-9">
          <Award className="w-4 h-4" /> Adjust Score Ledger
        </Button>
        <Button variant="secondary" onClick={() => setIsAwardOpen(true)} className="gap-1.5 h-9">
          <Award className="w-4 h-4" /> Award Badge
        </Button>
        <Button variant="secondary" onClick={triggerRefresh} className="ml-auto gap-1.5 h-9">
          <RefreshCw className="w-4 h-4" /> Refresh
        </Button>
      </div>

      {/* status messages */}
      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-[2px] text-xs font-medium">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="p-3 bg-teal-50 border border-teal-200 text-teal-700 rounded-[2px] text-xs font-medium">
          {successMsg}
        </div>
      )}

      {/* WORKFLOW 1: LOG PARTICIPATION PANEL */}
      {isLogOpen && (
        <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.12)] p-6">
          <div className="flex items-center justify-between border-b border-[rgba(11,25,44,0.08)] pb-4 mb-6">
            <h2 className="font-display font-bold text-lg text-[#0B192C] flex items-center gap-2">
              <ActivityIcon className="w-5 h-5 text-[#1E515A]" /> Record Activity or Task Completion
            </h2>
            <button onClick={() => setIsLogOpen(false)} className="text-[#64748B] hover:text-[#0B192C]" aria-label="Close form">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleRecordParticipation} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select
                label="Involvement Type"
                id="recordType"
                value={recordType}
                onChange={handleRecordTypeChange}
                options={[
                  { value: "Task", label: "Completed Task" },
                  { value: "Activity", label: "Attended Club Activity" },
                  { value: "Competition", label: "Participated in Competition" }
                ]}
              />

              {recordType === "Task" && (
                <Select
                  label="Select Task Completed"
                  id="taskSelect"
                  value={referenceId}
                  onChange={(e) => setReferenceId(e.target.value)}
                  options={[
                    { value: "", label: "Choose task..." },
                    ...tasks.map((t) => ({ value: t.id, label: `${t.title} (${t.points} pts)` }))
                  ]}
                />
              )}

              {recordType === "Activity" && (
                <Select
                  label="Select Activity Attended"
                  id="actSelect"
                  value={referenceId}
                  onChange={(e) => setReferenceId(e.target.value)}
                  options={[
                    { value: "", label: "Choose activity..." },
                    ...activities.map((a) => ({ value: a.id, label: `${a.title} (${a.defaultPoints} pts)` }))
                  ]}
                />
              )}

              {recordType === "Competition" && (
                <Select
                  label="Select Competition"
                  id="compSelect"
                  value={referenceId}
                  onChange={(e) => setReferenceId(e.target.value)}
                  options={[
                    { value: "", label: "Choose competition..." },
                    ...competitions.map((c) => ({ value: c.id, label: c.title }))
                  ]}
                />
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input
                label="Role Assumed"
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Developer, Driver, Presenter..."
              />
              <Input
                label="Hours Spent Logged"
                id="loggedHours"
                type="number"
                step="0.5"
                value={loggedHoursInput}
                onChange={(e) => setLoggedHoursInput(e.target.value)}
              />
              <Input
                label="Points to Award (Read-Only)"
                id="ptsAwarded"
                readOnly
                value={derivedPointsAwarded}
                onChange={() => {}}
                className="bg-slate-50 text-[#64748B] font-semibold"
              />
            </div>

            <TextArea
              label="Performance Log Notes"
              id="notes"
              value={performanceNotes}
              onChange={(e) => setPerformanceNotes(e.target.value)}
              placeholder="Completed motor calibrations, presented navigation algorithms, etc..."
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(11,25,44,0.08)]">
              <Button type="button" variant="outline" onClick={() => setIsLogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading || !isSupabaseConfigured}>
                Record & Grant Points
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* WORKFLOW 2: MANUAL ADJUSTMENT PANEL */}
      {isAdjustmentOpen && (
        <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.12)] p-6">
          <div className="flex items-center justify-between border-b border-[rgba(11,25,44,0.08)] pb-4 mb-6">
            <h2 className="font-display font-bold text-lg text-[#0B192C] flex items-center gap-2">
              <Award className="w-5 h-5 text-[#D97706]" /> Adjust Points Ledger (Audit Trail entry)
            </h2>
            <button onClick={() => setIsAdjustmentOpen(false)} className="text-[#64748B] hover:text-[#0B192C]" aria-label="Close form">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleManualAdjustment} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input
                label="Score Amount Adjustment (pos/neg)"
                id="adjAmt"
                required
                type="number"
                value={adjAmount}
                onChange={(e) => setAdjAmount(e.target.value)}
                placeholder="+50 or -20"
              />
              <Select
                label="Transaction Type"
                id="adjType"
                value={adjType}
                onChange={handleAdjTypeChange}
                options={[
                  { value: "Manual Award", label: "Manual Award (Credit)" },
                  { value: "Adjustment", label: "Ledger Adjustment (General)" }
                ]}
              />
            </div>

            <TextArea
              label="Reason / Description for Adjustment"
              id="adjDesc"
              required
              value={adjDescription}
              onChange={(e) => setAdjDescription(e.target.value)}
              placeholder="Reason for manual point modifications (e.g. Outreach workshop mentoring)..."
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(11,25,44,0.08)]">
              <Button type="button" variant="outline" onClick={() => setIsAdjustmentOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading || !isSupabaseConfigured}>
                Post Adjustment
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* WORKFLOW 3: AWARD BADGE MODAL */}
      {isAwardOpen && (
        <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.12)] p-6">
          <div className="flex items-center justify-between border-b border-[rgba(11,25,44,0.08)] pb-4 mb-6">
            <h2 className="font-display font-bold text-lg text-[#0B192C] flex items-center gap-2">
              <Award className="w-5 h-5 text-[#1E515A]" /> Grant Recognition Badge
            </h2>
            <button onClick={() => setIsAwardOpen(false)} className="text-[#64748B] hover:text-[#0B192C]" aria-label="Close form">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleAwardBadge} className="flex flex-col gap-5">
            <Select
              label="Select Badge definition"
              id="selectedBadgeId"
              value={selectedBadgeId}
              onChange={(e) => setSelectedBadgeId(e.target.value)}
              options={[
                { value: "", label: "Choose badge..." },
                ...allBadges.map((b) => ({ value: b.id, label: `${b.title} (${b.badgeType})` }))
              ]}
            />

            <TextArea
              label="Audit Award Notes / Details"
              id="awardNotes"
              value={awardNotes}
              onChange={(e) => setAwardNotes(e.target.value)}
              placeholder="E.g., Mentored students at the Autonomous Rover showcase..."
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(11,25,44,0.08)]">
              <Button type="button" variant="outline" onClick={() => setIsAwardOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading || !isSupabaseConfigured}>
                Award Badge
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Tab controls */}
      <div className="border-b border-[rgba(11,25,44,0.08)] flex gap-6">
        <button
          onClick={() => setActiveTab("participation")}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all focus:outline-none ${
            activeTab === "participation"
              ? "border-[#1E515A] text-[#1E515A]"
              : "border-transparent text-[#64748B] hover:text-[#0B192C]"
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Milestone className="w-4 h-4" /> Participation History ({participations.length})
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
            <FileText className="w-4 h-4" /> Auditable Points Ledger ({transactions.length})
          </span>
        </button>
      </div>

      {/* Tab 1 content: Participation History */}
      {activeTab === "participation" && (
        <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
          <div className="overflow-x-auto w-full">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                  <th className="py-3 px-6">Type</th>
                  <th className="py-3 px-6">Item</th>
                  <th className="py-3 px-6">Role</th>
                  <th className="py-3 px-6 text-center">Hours</th>
                  <th className="py-3 px-6 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
                {participations.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                      No participation records logged for this member.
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

      {/* Tab 2 content: Auditable Points Ledger */}
      {activeTab === "ledger" && (
        <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
          <div className="overflow-x-auto w-full">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                  <th className="py-3 px-6">Date</th>
                  <th className="py-3 px-6">Type</th>
                  <th className="py-3 px-6">Reason / Log</th>
                  <th className="py-3 px-6 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-[#64748B]">
                      No ledger transactions posted for this member.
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
