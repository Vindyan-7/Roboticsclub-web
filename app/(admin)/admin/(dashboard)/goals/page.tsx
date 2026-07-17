"use client"

import * as React from "react"
import { Plus, Edit2, Trash2, X, RefreshCw } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { isSupabaseConfigured } from "@/lib/supabase"
import { SemesterGoal, DbSemesterGoal } from "@/types"
import { Button } from "@/components/ui/button"
import { Input, TextArea, Select } from "@/components/admin/form-components"
import { GOALS_DATA } from "@/lib/data"

export default function GoalsManagerPage() {
  const supabase = createClient()
  const [goals, setGoals] = React.useState<SemesterGoal[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMsg, setErrorMsg] = React.useState("")
  const [successMsg, setSuccessMsg] = React.useState("")
  const [refreshTrigger, setRefreshTrigger] = React.useState(0)

  // Form State
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [status, setStatus] = React.useState<"Not Started" | "In Progress" | "On Track" | "Completed">("On Track")
  const [icon, setIcon] = React.useState("Wrench")
  const [displayOrder, setDisplayOrder] = React.useState("0")

  // Load semester goals reactively
  React.useEffect(() => {
    let active = true

    const fetchGoals = async () => {
      if (!isSupabaseConfigured) {
        setGoals(GOALS_DATA)
        setIsLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from("semester_goals")
          .select("*")
          .order("display_order", { ascending: true })

        if (error) throw error
        
        if (active) {
          const mapped = (data || []).map((db: DbSemesterGoal) => ({
            id: db.id,
            title: db.title,
            description: db.description,
            status: db.status,
            icon: db.icon
          }))
          setGoals(mapped)
        }
      } catch (err: unknown) {
        const error = err as Error
        if (active) {
          setErrorMsg("Failed to load goals: " + error.message)
          setGoals(GOALS_DATA)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    fetchGoals()

    return () => {
      active = false
    }
  }, [supabase, refreshTrigger])

  const triggerRefresh = () => {
    setIsLoading(true)
    setRefreshTrigger((prev) => prev + 1)
  }

  const resetForm = () => {
    setTitle("")
    setDescription("")
    setStatus("On Track")
    setIcon("Wrench")
    setDisplayOrder("0")
    setEditingId(null)
    setIsFormOpen(false)
  }

  const handleEdit = (goal: SemesterGoal) => {
    setTitle(goal.title)
    setDescription(goal.description)
    setStatus(goal.status)
    setIcon(goal.icon)
    setDisplayOrder("0")
    setEditingId(goal.id)
    setIsFormOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    setSuccessMsg("")

    if (!title || !description) {
      setErrorMsg("Title and Description are required.")
      return
    }

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    const payload = {
      title,
      description,
      status,
      icon,
      display_order: parseInt(displayOrder) || 0
    }

    setIsLoading(true)

    try {
      if (editingId) {
        const { error } = await supabase
          .from("semester_goals")
          .update(payload)
          .eq("id", editingId)
        if (error) throw error
        setSuccessMsg("Goal updated successfully.")
      } else {
        const { error } = await supabase
          .from("semester_goals")
          .insert([payload])
        if (error) throw error
        setSuccessMsg("Goal created successfully.")
      }
      resetForm()
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to save goal: " + error.message)
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this goal?")) return
    setErrorMsg("")
    setSuccessMsg("")

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase
        .from("semester_goals")
        .delete()
        .eq("id", id)

      if (error) throw error
      setSuccessMsg("Goal deleted successfully.")
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to delete goal: " + error.message)
      setIsLoading(false)
    }
  }

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatus(e.target.value as "Not Started" | "In Progress" | "On Track" | "Completed")
  }

  const handleIconChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setIcon(e.target.value)
  }

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0B192C]">
            Manage Goals
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] font-body leading-relaxed">
            Create, edit, or delete the targets and milestones shown in the semester goals section.
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={triggerRefresh} className="gap-1.5 h-9">
            <RefreshCw className="w-4 h-4" /> Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsFormOpen(true)} className="gap-1.5 h-9">
            <Plus className="w-4 h-4" /> New Goal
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
            Supabase is not configured. Displaying local static goals content. Data updates are disabled.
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
              {editingId ? "Edit Goal" : "Create New Goal"}
            </h2>
            <button onClick={resetForm} className="text-[#64748B] hover:text-[#0B192C]" aria-label="Close form">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Goal Title"
                id="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Weekly Workshops"
              />
              <Select
                label="Action Icon"
                id="icon"
                value={icon}
                onChange={handleIconChange}
                options={[
                  { value: "Wrench", label: "Wrench" },
                  { value: "Trophy", label: "Trophy" },
                  { value: "Cpu", label: "Cpu" },
                  { value: "Layers", label: "Layers" },
                  { value: "Users", label: "Users" },
                  { value: "Eye", label: "Eye" }
                ]}
              />
            </div>

            <TextArea
              label="Description"
              id="description"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a detailed description of what this goal implies..."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select
                label="Roadmap Status"
                id="status"
                value={status}
                onChange={handleStatusChange}
                options={[
                  { value: "Not Started", label: "Not Started" },
                  { value: "In Progress", label: "In Progress" },
                  { value: "On Track", label: "On Track" },
                  { value: "Completed", label: "Completed" }
                ]}
              />
              <Input
                label="Display Order (priority)"
                id="displayOrder"
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                placeholder="0"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(11,25,44,0.08)]">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading || !isSupabaseConfigured}>
                {editingId ? "Update Goal" : "Save Goal"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Goals List Table */}
      <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6">Title</th>
                <th className="py-3 px-6">Icon</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6">Description</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
              {isLoading && goals.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    Loading goals...
                  </td>
                </tr>
              ) : goals.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    No goals found. Click &quot;New Goal&quot; to add one.
                  </td>
                </tr>
              ) : (
                goals.map((goal) => (
                  <tr key={goal.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 font-semibold text-[#0B192C]">{goal.title}</td>
                    <td className="py-4 px-6 font-mono text-xs text-[#1E515A]">{goal.icon}</td>
                    <td className="py-4 px-6">
                      <span className="text-[9px] uppercase font-mono tracking-wider font-bold px-2 py-0.5 rounded-[2px] bg-slate-100 text-slate-700 border">
                        {goal.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-500 max-w-xs truncate">{goal.description}</td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(goal)}
                          className="p-1 text-[#64748B] hover:text-[#1E515A] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A]"
                          aria-label={`Edit ${goal.title}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(goal.id)}
                          className="p-1 text-[#64748B] hover:text-red-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                          aria-label={`Delete ${goal.title}`}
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
