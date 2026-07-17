"use client"

import * as React from "react"
import { Plus, Edit2, Trash2, X, RefreshCw } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { isSupabaseConfigured } from "@/lib/supabase"
import { Activity, DbActivity } from "@/types"
import { Button } from "@/components/ui/button"
import { Input, TextArea, Select } from "@/components/admin/form-components"
import { MOCK_ACTIVITIES_DATA } from "@/lib/data"

export default function ActivitiesManagerPage() {
  const supabase = createClient()
  const [activities, setActivities] = React.useState<Activity[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMsg, setErrorMsg] = React.useState("")
  const [successMsg, setSuccessMsg] = React.useState("")
  const [refreshTrigger, setRefreshTrigger] = React.useState(0)

  // Form State
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [activityType, setActivityType] = React.useState<"Workshop" | "Meeting" | "Lab Session" | "Outreach" | "Other">("Workshop")
  const [eventDate, setEventDate] = React.useState("")
  const [defaultPoints, setDefaultPoints] = React.useState("20")

  React.useEffect(() => {
    let active = true

    const fetchActivities = async () => {
      if (!isSupabaseConfigured) {
        setActivities(MOCK_ACTIVITIES_DATA)
        setIsLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from("activities")
          .select("*")
          .order("event_date", { ascending: false })

        if (error) throw error

        if (active) {
          const mapped = (data || []).map((db: DbActivity) => ({
            id: db.id,
            title: db.title,
            description: db.description,
            activityType: db.activity_type,
            eventDate: db.event_date,
            defaultPoints: db.default_points
          }))
          setActivities(mapped)
        }
      } catch (err: unknown) {
        const error = err as Error
        if (active) {
          setErrorMsg("Failed to load activities: " + error.message)
          setActivities(MOCK_ACTIVITIES_DATA)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    fetchActivities()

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
    setActivityType("Workshop")
    setEventDate("")
    setDefaultPoints("20")
    setEditingId(null)
    setIsFormOpen(false)
  }

  const handleEdit = (act: Activity) => {
    setTitle(act.title)
    setDescription(act.description)
    setActivityType(act.activityType)
    setEventDate(act.eventDate)
    setDefaultPoints(act.defaultPoints.toString())
    setEditingId(act.id)
    setIsFormOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    setSuccessMsg("")

    if (!title || !description || !eventDate) {
      setErrorMsg("Title, Description, and Event Date are required.")
      return
    }

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    const payload = {
      title,
      description,
      activity_type: activityType,
      event_date: eventDate,
      default_points: parseInt(defaultPoints) || 0
    }

    setIsLoading(true)

    try {
      if (editingId) {
        const { error } = await supabase
          .from("activities")
          .update(payload)
          .eq("id", editingId)
        if (error) throw error
        setSuccessMsg("Activity updated successfully.")
      } else {
        const { error } = await supabase
          .from("activities")
          .insert([payload])
        if (error) throw error
        setSuccessMsg("Activity created successfully.")
      }
      resetForm()
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to save activity: " + error.message)
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this activity?")) return
    setErrorMsg("")
    setSuccessMsg("")

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase
        .from("activities")
        .delete()
        .eq("id", id)

      if (error) throw error
      setSuccessMsg("Activity deleted successfully.")
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to delete activity: " + error.message)
      setIsLoading(false)
    }
  }

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setActivityType(e.target.value as "Workshop" | "Meeting" | "Lab Session" | "Outreach" | "Other")
  }

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0B192C]">
            Manage Activities
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] font-body leading-relaxed">
            Record workshops, general body meetings, lab sessions, and outreach events.
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={triggerRefresh} className="gap-1.5 h-9">
            <RefreshCw className="w-4 h-4" /> Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsFormOpen(true)} className="gap-1.5 h-9">
            <Plus className="w-4 h-4" /> New Activity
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
            Supabase is not configured. Displaying local static activity records. Data updates are disabled.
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
              {editingId ? "Edit Activity Details" : "Create New Activity"}
            </h2>
            <button onClick={resetForm} className="text-[#64748B] hover:text-[#0B192C]" aria-label="Close form">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Activity Title"
                id="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ROS2 & Nav2 Bootcamp"
              />
              <Select
                label="Activity Type"
                id="activityType"
                value={activityType}
                onChange={handleTypeChange}
                options={[
                  { value: "Workshop", label: "Workshop" },
                  { value: "Meeting", label: "General Meeting" },
                  { value: "Lab Session", label: "Lab Session" },
                  { value: "Outreach", label: "Outreach Event" },
                  { value: "Other", label: "Other Activity" }
                ]}
              />
            </div>

            <TextArea
              label="Activity Description"
              id="description"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline event topics, lab objectives, or presentation highlights..."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Event Date"
                id="eventDate"
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
              />
              <Input
                label="Default Point Value"
                id="defaultPoints"
                type="number"
                value={defaultPoints}
                onChange={(e) => setDefaultPoints(e.target.value)}
                placeholder="20"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(11,25,44,0.08)]">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading || !isSupabaseConfigured}>
                {editingId ? "Update Activity" : "Save Activity"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Activities List Table */}
      <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6">Event Date</th>
                <th className="py-3 px-6">Activity</th>
                <th className="py-3 px-6">Type</th>
                <th className="py-3 px-6 text-right">Default points</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
              {isLoading && activities.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    Loading activity records...
                  </td>
                </tr>
              ) : activities.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    No activity logs found. Click &quot;New Activity&quot; to log.
                  </td>
                </tr>
              ) : (
                activities.map((act) => (
                  <tr key={act.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 font-mono text-xs text-[#64748B]">
                      {new Date(act.eventDate).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6">
                      <span className="font-semibold text-[#0B192C] block">{act.title}</span>
                      <span className="text-xs text-[#64748B] line-clamp-1 mt-0.5">{act.description}</span>
                    </td>
                    <td className="py-4 px-6 text-[#1E293B] font-medium">
                      {act.activityType}
                    </td>
                    <td className="py-4 px-6 text-right font-mono font-bold text-teal-600">
                      +{act.defaultPoints} pts
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(act)}
                          className="p-1 text-[#64748B] hover:text-[#1E515A] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A]"
                          aria-label={`Edit ${act.title}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(act.id)}
                          className="p-1 text-[#64748B] hover:text-red-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                          aria-label={`Delete ${act.title}`}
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
