"use client"

import * as React from "react"
import { Plus, Edit2, Trash2, X, RefreshCw } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { isSupabaseConfigured } from "@/lib/supabase"
import { Competition, DbCompetition } from "@/types"
import { Button } from "@/components/ui/button"
import { Input, TextArea, Select } from "@/components/admin/form-components"
import { MOCK_COMPETITIONS_DATA } from "@/lib/data"

export default function CompetitionsManagerPage() {
  const supabase = createClient()
  const [competitions, setCompetitions] = React.useState<Competition[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMsg, setErrorMsg] = React.useState("")
  const [successMsg, setSuccessMsg] = React.useState("")
  const [refreshTrigger, setRefreshTrigger] = React.useState(0)

  // Form State
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [eventDate, setEventDate] = React.useState("")
  const [location, setLocation] = React.useState("")
  const [status, setStatus] = React.useState<"Upcoming" | "Completed" | "Cancelled">("Upcoming")

  React.useEffect(() => {
    let active = true

    const fetchCompetitions = async () => {
      if (!isSupabaseConfigured) {
        setCompetitions(MOCK_COMPETITIONS_DATA)
        setIsLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from("competitions")
          .select("*")
          .order("event_date", { ascending: false })

        if (error) throw error

        if (active) {
          const mapped = (data || []).map((db: DbCompetition) => ({
            id: db.id,
            title: db.title,
            description: db.description,
            eventDate: db.event_date,
            location: db.location || undefined,
            status: db.status
          }))
          setCompetitions(mapped)
        }
      } catch (err: unknown) {
        const error = err as Error
        if (active) {
          setErrorMsg("Failed to load competitions: " + error.message)
          setCompetitions(MOCK_COMPETITIONS_DATA)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    fetchCompetitions()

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
    setEventDate("")
    setLocation("")
    setStatus("Upcoming")
    setEditingId(null)
    setIsFormOpen(false)
  }

  const handleEdit = (comp: Competition) => {
    setTitle(comp.title)
    setDescription(comp.description)
    setEventDate(comp.eventDate)
    setLocation(comp.location || "")
    setStatus(comp.status)
    setEditingId(comp.id)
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
      event_date: eventDate,
      location: location || null,
      status
    }

    setIsLoading(true)

    try {
      if (editingId) {
        const { error } = await supabase
          .from("competitions")
          .update(payload)
          .eq("id", editingId)
        if (error) throw error
        setSuccessMsg("Competition details updated successfully.")
      } else {
        const { error } = await supabase
          .from("competitions")
          .insert([payload])
        if (error) throw error
        setSuccessMsg("Competition created successfully.")
      }
      resetForm()
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to save competition: " + error.message)
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this competition?")) return
    setErrorMsg("")
    setSuccessMsg("")

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase
        .from("competitions")
        .delete()
        .eq("id", id)

      if (error) throw error
      setSuccessMsg("Competition deleted successfully.")
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to delete competition: " + error.message)
      setIsLoading(false)
    }
  }

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatus(e.target.value as "Upcoming" | "Completed" | "Cancelled")
  }

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0B192C]">
            Manage Competitions
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] font-body leading-relaxed">
            Record university championships, robotic design cups, and scheduling calendars.
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={triggerRefresh} className="gap-1.5 h-9">
            <RefreshCw className="w-4 h-4" /> Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsFormOpen(true)} className="gap-1.5 h-9">
            <Plus className="w-4 h-4" /> New Competition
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
            Supabase is not configured. Displaying local static competition records. Data updates are disabled.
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
              {editingId ? "Edit Competition Details" : "Schedule New Competition"}
            </h2>
            <button onClick={resetForm} className="text-[#64748B] hover:text-[#0B192C]" aria-label="Close form">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Competition Title"
                id="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Spring Rover Challenge"
              />
              <Input
                label="Location"
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="State Desert Lab, CA"
              />
            </div>

            <TextArea
              label="Competition Description"
              id="description"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline competition challenges, scoring criteria, and team configurations..."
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
              <Select
                label="Competition Status"
                id="status"
                value={status}
                onChange={handleStatusChange}
                options={[
                  { value: "Upcoming", label: "Upcoming" },
                  { value: "Completed", label: "Completed" },
                  { value: "Cancelled", label: "Cancelled" }
                ]}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(11,25,44,0.08)]">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading || !isSupabaseConfigured}>
                {editingId ? "Update Competition" : "Save Competition"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Competitions List Table */}
      <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6">Event Date</th>
                <th className="py-3 px-6">Competition</th>
                <th className="py-3 px-6">Location</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
              {isLoading && competitions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    Loading competitions roster...
                  </td>
                </tr>
              ) : competitions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    No competitions scheduled. Click &quot;New Competition&quot; to schedule.
                  </td>
                </tr>
              ) : (
                competitions.map((comp) => (
                  <tr key={comp.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 font-mono text-xs text-[#64748B]">
                      {new Date(comp.eventDate).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6">
                      <span className="font-semibold text-[#0B192C] block">{comp.title}</span>
                      <span className="text-xs text-[#64748B] line-clamp-1 mt-0.5">{comp.description}</span>
                    </td>
                    <td className="py-4 px-6 text-[#1E293B] font-medium">
                      {comp.location || "-"}
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-[9px] uppercase font-mono tracking-wider font-bold px-2 py-0.5 rounded-[2px] bg-slate-100 text-slate-700 border">
                        {comp.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(comp)}
                          className="p-1 text-[#64748B] hover:text-[#1E515A] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A]"
                          aria-label={`Edit ${comp.title}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(comp.id)}
                          className="p-1 text-[#64748B] hover:text-red-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                          aria-label={`Delete ${comp.title}`}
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
