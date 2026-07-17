"use client"

import * as React from "react"
import { Plus, Edit2, Trash2, X, RefreshCw } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { isSupabaseConfigured } from "@/lib/supabase"
import { LeaderboardMember, DbLeaderboardMember } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/admin/form-components"
import { LEADERBOARD_DATA } from "@/lib/data"

export default function LeaderboardManagerPage() {
  const supabase = createClient()
  const [members, setMembers] = React.useState<LeaderboardMember[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMsg, setErrorMsg] = React.useState("")
  const [successMsg, setSuccessMsg] = React.useState("")
  const [refreshTrigger, setRefreshTrigger] = React.useState(0)

  // Form State
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [name, setName] = React.useState("")
  const [score, setScore] = React.useState("0")
  const [loggedHours, setLoggedHours] = React.useState("0")
  const [activeProject, setActiveProject] = React.useState("")
  const [rank, setRank] = React.useState("1")

  // Load leaderboard rankings reactively
  React.useEffect(() => {
    let active = true

    const fetchLeaderboard = async () => {
      if (!isSupabaseConfigured) {
        setMembers(LEADERBOARD_DATA)
        setIsLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from("leaderboard_members")
          .select("*")
          .order("rank", { ascending: true })

        if (error) throw error
        
        if (active) {
          const mapped = (data || []).map((db: DbLeaderboardMember) => ({
            id: db.id,
            name: db.name,
            score: db.score,
            loggedHours: db.logged_hours,
            activeProject: db.active_project,
            rank: db.rank,
            imageUrl: db.avatar_url || undefined
          }))
          setMembers(mapped)
        }
      } catch (err: unknown) {
        const error = err as Error
        if (active) {
          setErrorMsg("Failed to load leaderboard data: " + error.message)
          setMembers(LEADERBOARD_DATA)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    fetchLeaderboard()

    return () => {
      active = false
    }
  }, [supabase, refreshTrigger])

  const triggerRefresh = () => {
    setIsLoading(true)
    setRefreshTrigger((prev) => prev + 1)
  }

  const resetForm = () => {
    setName("")
    setScore("0")
    setLoggedHours("0")
    setActiveProject("")
    setRank("1")
    setEditingId(null)
    setIsFormOpen(false)
  }

  const handleEdit = (member: LeaderboardMember) => {
    setName(member.name)
    setScore(member.score.toString())
    setLoggedHours(member.loggedHours.toString())
    setActiveProject(member.activeProject)
    setRank(member.rank.toString())
    setEditingId(member.id)
    setIsFormOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    setSuccessMsg("")

    if (!name || !activeProject) {
      setErrorMsg("Name and Active Project are required.")
      return
    }

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    const payload = {
      name,
      score: parseInt(score) || 0,
      logged_hours: parseInt(loggedHours) || 0,
      active_project: activeProject,
      rank: parseInt(rank) || 1
    }

    setIsLoading(true)

    try {
      if (editingId) {
        const { error } = await supabase
          .from("leaderboard_members")
          .update(payload)
          .eq("id", editingId)
        if (error) throw error
        setSuccessMsg("Leaderboard record updated successfully.")
      } else {
        const { error } = await supabase
          .from("leaderboard_members")
          .insert([payload])
        if (error) throw error
        setSuccessMsg("Leaderboard record created successfully.")
      }
      resetForm()
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to save record: " + error.message)
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this leaderboard record?")) return
    setErrorMsg("")
    setSuccessMsg("")

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase
        .from("leaderboard_members")
        .delete()
        .eq("id", id)

      if (error) throw error
      setSuccessMsg("Record deleted successfully.")
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to delete record: " + error.message)
      setIsLoading(false)
    }
  }

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0B192C]">
            Manage Leaderboard
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] font-body leading-relaxed">
            Create, edit, or delete the member standings and logged task hours shown on the public leaderboard.
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={triggerRefresh} className="gap-1.5 h-9">
            <RefreshCw className="w-4 h-4" /> Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsFormOpen(true)} className="gap-1.5 h-9">
            <Plus className="w-4 h-4" /> New Record
          </Button>
        </div>
      </div>

      {/* Demo Warning Badge */}
      {!isSupabaseConfigured && (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-[4px] text-sm">
          <p className="font-semibold flex items-center gap-2">
            <span>Demo Mode Active</span>
          </p>
          <p className="mt-1 text-xs text-amber-700">
            Supabase is not configured. Displaying local static leaderboard content. Data updates are disabled.
          </p>
        </div>
      )}

      {/* Status Messages */}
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

      {/* Creation/Edit Form Overlay */}
      {isFormOpen && (
        <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.12)] p-6">
          <div className="flex items-center justify-between border-b border-[rgba(11,25,44,0.08)] pb-4 mb-6">
            <h2 className="font-display font-bold text-lg text-[#0B192C]">
              {editingId ? "Edit Leaderboard Record" : "Create New Leaderboard Record"}
            </h2>
            <button onClick={resetForm} className="text-[#64748B] hover:text-[#0B192C]" aria-label="Close form">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Member Name"
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Marcus Wong"
              />
              <Input
                label="Active Project"
                id="activeProject"
                required
                value={activeProject}
                onChange={(e) => setActiveProject(e.target.value)}
                placeholder="Autonomous Arm Alpha"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input
                label="Score (Points)"
                id="score"
                type="number"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                placeholder="100"
              />
              <Input
                label="Logged Lab Hours"
                id="loggedHours"
                type="number"
                value={loggedHours}
                onChange={(e) => setLoggedHours(e.target.value)}
                placeholder="10"
              />
              <Input
                label="Standing Rank"
                id="rank"
                type="number"
                value={rank}
                onChange={(e) => setRank(e.target.value)}
                placeholder="1"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(11,25,44,0.08)]">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading || !isSupabaseConfigured}>
                {editingId ? "Update Record" : "Save Record"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Leaderboard List Table */}
      <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6 w-16 text-center">Rank</th>
                <th className="py-3 px-6">Name</th>
                <th className="py-3 px-6">Active Project</th>
                <th className="py-3 px-6 text-center">Logged Hours</th>
                <th className="py-3 px-6 text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
              {isLoading && members.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    Loading leaderboard records...
                  </td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    No leaderboard records found. Click &quot;New Record&quot; to add one.
                  </td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 text-center font-semibold font-mono text-[#0B192C]">
                      #{member.rank}
                    </td>
                    <td className="py-4 px-6 font-semibold text-[#0B192C]">{member.name}</td>
                    <td className="py-4 px-6 text-[#1E293B]">{member.activeProject}</td>
                    <td className="py-4 px-6 text-center font-mono text-[#64748B]">
                      {member.loggedHours} hrs
                    </td>
                    <td className="py-4 px-6 text-right font-mono font-bold text-[#0B192C]">
                      {member.score.toLocaleString()}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(member)}
                          className="p-1 text-[#64748B] hover:text-[#1E515A] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A]"
                          aria-label={`Edit ${member.name}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(member.id)}
                          className="p-1 text-[#64748B] hover:text-red-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                          aria-label={`Delete ${member.name}`}
                          disabled={!isSupabaseConfigured}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
