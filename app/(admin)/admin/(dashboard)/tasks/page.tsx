"use client"

import * as React from "react"
import { Plus, Edit2, Trash2, X, RefreshCw } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { isSupabaseConfigured } from "@/lib/supabase"
import { Task, DbTask } from "@/types"
import { Button } from "@/components/ui/button"
import { Input, TextArea, Select } from "@/components/admin/form-components"
import { MOCK_TASKS_DATA } from "@/lib/data"

export default function TasksManagerPage() {
  const supabase = createClient()
  const [tasks, setTasks] = React.useState<Task[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMsg, setErrorMsg] = React.useState("")
  const [successMsg, setSuccessMsg] = React.useState("")
  const [refreshTrigger, setRefreshTrigger] = React.useState(0)

  // Form State
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [points, setPoints] = React.useState("50")
  const [difficulty, setDifficulty] = React.useState<"Easy" | "Medium" | "Hard">("Medium")
  const [category, setCategory] = React.useState("")

  React.useEffect(() => {
    let active = true

    const fetchTasks = async () => {
      if (!isSupabaseConfigured) {
        setTasks(MOCK_TASKS_DATA)
        setIsLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from("tasks")
          .select("*")
          .order("points", { ascending: false })

        if (error) throw error

        if (active) {
          const mapped = (data || []).map((db: DbTask) => ({
            id: db.id,
            title: db.title,
            description: db.description,
            points: db.points,
            difficulty: db.difficulty || undefined,
            category: db.category || undefined
          }))
          setTasks(mapped)
        }
      } catch (err: unknown) {
        const error = err as Error
        if (active) {
          setErrorMsg("Failed to load tasks: " + error.message)
          setTasks(MOCK_TASKS_DATA)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    fetchTasks()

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
    setPoints("50")
    setDifficulty("Medium")
    setCategory("")
    setEditingId(null)
    setIsFormOpen(false)
  }

  const handleEdit = (task: Task) => {
    setTitle(task.title)
    setDescription(task.description)
    setPoints(task.points.toString())
    setDifficulty(task.difficulty || "Medium")
    setCategory(task.category || "")
    setEditingId(task.id)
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
      points: parseInt(points) || 0,
      difficulty,
      category: category || null
    }

    setIsLoading(true)

    try {
      if (editingId) {
        const { error } = await supabase
          .from("tasks")
          .update(payload)
          .eq("id", editingId)
        if (error) throw error
        setSuccessMsg("Task updated successfully.")
      } else {
        const { error } = await supabase
          .from("tasks")
          .insert([payload])
        if (error) throw error
        setSuccessMsg("Task created successfully.")
      }
      resetForm()
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to save task: " + error.message)
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return
    setErrorMsg("")
    setSuccessMsg("")

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase
        .from("tasks")
        .delete()
        .eq("id", id)

      if (error) throw error
      setSuccessMsg("Task deleted successfully.")
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to delete task: " + error.message)
      setIsLoading(false)
    }
  }

  const handleDifficultyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setDifficulty(e.target.value as "Easy" | "Medium" | "Hard")
  }

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0B192C]">
            Manage Tasks
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] font-body leading-relaxed">
            Create tasks, define point values, and manage hardware/software backlogs.
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={triggerRefresh} className="gap-1.5 h-9">
            <RefreshCw className="w-4 h-4" /> Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsFormOpen(true)} className="gap-1.5 h-9">
            <Plus className="w-4 h-4" /> New Task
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
            Supabase is not configured. Displaying local static tasks backlog. Data updates are disabled.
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
              {editingId ? "Edit Task Details" : "Create New Task"}
            </h2>
            <button onClick={resetForm} className="text-[#64748B] hover:text-[#0B192C]" aria-label="Close form">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Task Title"
                id="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ROS2 NavStack Simulation"
              />
              <Input
                label="Task Category"
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Software, Mechanical, Electrical"
              />
            </div>

            <TextArea
              label="Task Description"
              id="description"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description of sub-tasks and acceptance criteria..."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Points Credit Value"
                id="points"
                type="number"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                placeholder="100"
              />
              <Select
                label="Difficulty Level"
                id="difficulty"
                value={difficulty}
                onChange={handleDifficultyChange}
                options={[
                  { value: "Easy", label: "Easy" },
                  { value: "Medium", label: "Medium" },
                  { value: "Hard", label: "Hard" }
                ]}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(11,25,44,0.08)]">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading || !isSupabaseConfigured}>
                {editingId ? "Update Task" : "Save Task"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Tasks List Table */}
      <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6">Task</th>
                <th className="py-3 px-6">Category</th>
                <th className="py-3 px-6 text-center">Difficulty</th>
                <th className="py-3 px-6 text-right">Points</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
              {isLoading && tasks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    Loading tasks backlog...
                  </td>
                </tr>
              ) : tasks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    No tasks found. Click &quot;New Task&quot; to add one.
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6">
                      <span className="font-semibold text-[#0B192C] block">{task.title}</span>
                      <span className="text-xs text-[#64748B] line-clamp-1 mt-0.5">{task.description}</span>
                    </td>
                    <td className="py-4 px-6 text-[#1E293B] font-medium">
                      {task.category || "-"}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className="text-[9px] uppercase font-mono tracking-wider font-bold px-2 py-0.5 rounded-[2px] bg-slate-100 text-slate-600 border">
                        {task.difficulty || "-"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right font-mono font-bold text-[#D97706]">
                      {task.points.toLocaleString()} pts
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(task)}
                          className="p-1 text-[#64748B] hover:text-[#1E515A] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A]"
                          aria-label={`Edit ${task.title}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(task.id)}
                          className="p-1 text-[#64748B] hover:text-red-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                          aria-label={`Delete ${task.title}`}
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
