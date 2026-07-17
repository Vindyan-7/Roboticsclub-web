"use client"

import * as React from "react"
import { Plus, Edit2, Trash2, X, RefreshCw, MapPin } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { isSupabaseConfigured } from "@/lib/supabase"
import { ClubEvent, DbClubEvent } from "@/types"
import { Button } from "@/components/ui/button"
import { Input, TextArea, Select } from "@/components/admin/form-components"
import { MOCK_EVENTS_DATA } from "@/lib/data"

export default function EventsManagerPage() {
  const supabase = createClient()
  const [events, setEvents] = React.useState<ClubEvent[]>([])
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
  const [eventType, setEventType] = React.useState<"Workshop" | "Meeting" | "Lab Session" | "Competition" | "Other">("Workshop")
  const [isPublic, setIsPublic] = React.useState(true)

  React.useEffect(() => {
    let active = true

    const fetchEvents = async () => {
      if (!isSupabaseConfigured) {
        setEvents(MOCK_EVENTS_DATA)
        setIsLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from("events")
          .select("*")
          .order("event_date", { ascending: true })

        if (error) throw error

        if (active) {
          const mapped = (data || []).map((db: DbClubEvent) => ({
            id: db.id,
            title: db.title,
            description: db.description,
            eventDate: db.event_date,
            location: db.location,
            eventType: db.event_type,
            isPublic: db.is_public
          }))
          setEvents(mapped)
        }
      } catch (err: unknown) {
        const error = err as Error
        if (active) {
          setErrorMsg("Failed to load events: " + error.message)
          setEvents(MOCK_EVENTS_DATA)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    fetchEvents()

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
    setEventType("Workshop")
    setIsPublic(true)
    setEditingId(null)
    setIsFormOpen(false)
  }

  const handleEdit = (event: ClubEvent) => {
    setTitle(event.title)
    setDescription(event.description)
    // Format timestamp to date input value format (YYYY-MM-DDThh:mm)
    const d = new Date(event.eventDate)
    const tzOffset = d.getTimezoneOffset() * 60000
    const localISOTime = new Date(d.getTime() - tzOffset).toISOString().slice(0, 16)
    
    setEventDate(localISOTime)
    setLocation(event.location)
    setEventType(event.eventType)
    setIsPublic(event.isPublic)
    setEditingId(event.id)
    setIsFormOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    setSuccessMsg("")

    if (!title || !description || !eventDate || !location) {
      setErrorMsg("Title, Description, Event Date, and Location are required.")
      return
    }

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    const payload = {
      title,
      description,
      event_date: new Date(eventDate).toISOString(),
      location,
      event_type: eventType,
      is_public: isPublic
    }

    setIsLoading(true)

    try {
      if (editingId) {
        const { error } = await supabase
          .from("events")
          .update(payload)
          .eq("id", editingId)
        if (error) throw error
        setSuccessMsg("Event updated successfully.")
      } else {
        const { error } = await supabase
          .from("events")
          .insert([payload])
        if (error) throw error
        setSuccessMsg("Event created successfully.")
      }
      resetForm()
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to save event: " + error.message)
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this event?")) return
    setErrorMsg("")
    setSuccessMsg("")

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase
        .from("events")
        .delete()
        .eq("id", id)

      if (error) throw error
      setSuccessMsg("Event deleted successfully.")
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to delete event: " + error.message)
      setIsLoading(false)
    }
  }

  const handleEventTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setEventType(e.target.value as "Workshop" | "Meeting" | "Lab Session" | "Competition" | "Other")
  }

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0B192C]">
            Manage Calendar Events
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] font-body leading-relaxed">
            Create, update, and schedule public workshops, info-sessions, and competitive speedruns.
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={triggerRefresh} className="gap-1.5 h-9">
            <RefreshCw className="w-4 h-4" /> Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsFormOpen(true)} className="gap-1.5 h-9">
            <Plus className="w-4 h-4" /> Schedule Event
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
            Supabase is not configured. Displaying local static calendar events. Write operations are disabled.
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

      {/* CRUD Form Overlay */}
      {isFormOpen && (
        <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.12)] p-6">
          <div className="flex items-center justify-between border-b border-[rgba(11,25,44,0.08)] pb-4 mb-6">
            <h2 className="font-display font-bold text-lg text-[#0B192C]">
              {editingId ? "Edit Event Details" : "Schedule New Event"}
            </h2>
            <button onClick={resetForm} className="text-[#64748B] hover:text-[#0B192C]">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input
                label="Event Title"
                id="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ROS2 & Nav2 Bootcamp"
              />
              <Input
                label="Location"
                id="location"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Campus Lab Wing 204"
              />
              <Select
                label="Event Type"
                id="eventType"
                value={eventType}
                onChange={handleEventTypeChange}
                options={[
                  { value: "Workshop", label: "Workshop" },
                  { value: "Meeting", label: "General Meeting" },
                  { value: "Lab Session", label: "Lab Session" },
                  { value: "Competition", label: "Competition" },
                  { value: "Other", label: "Other Event" }
                ]}
              />
            </div>

            <TextArea
              label="Event Description"
              id="description"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline event topics, prerequisites, or presentation highlights..."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Event Date & Time"
                id="eventDate"
                type="datetime-local"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
              />
              <div className="flex flex-col justify-end pb-1">
                <label className="flex items-center gap-2 text-xs font-semibold text-[#0B192C] font-mono uppercase tracking-wider cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="w-4 h-4 rounded border-[rgba(11,25,44,0.15)] text-[#1E515A] focus:ring-[#1E515A]"
                  />
                  <span>Expose Publicly on Landing Page</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(11,25,44,0.08)]">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading || !isSupabaseConfigured}>
                {editingId ? "Update Event" : "Publish Event"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Events Listing Table */}
      <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6">Event Date</th>
                <th className="py-3 px-6">Event Details</th>
                <th className="py-3 px-6">Location</th>
                <th className="py-3 px-6">Type</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
              {isLoading && events.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    Loading calendar events...
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    No calendar events scheduled.
                  </td>
                </tr>
              ) : (
                events.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 font-mono text-xs text-[#64748B]">
                      {new Date(e.eventDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#0B192C]">{e.title}</span>
                        {!e.isPublic && (
                          <span className="text-[8px] uppercase font-mono tracking-wider bg-slate-100 text-slate-500 border px-1.5 py-0.5 rounded-[2px]">
                            Private
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-[#64748B] line-clamp-1 mt-0.5">{e.description}</span>
                    </td>
                    <td className="py-4 px-6 text-[#1E293B] font-medium flex items-center gap-1 mt-2">
                      <MapPin className="w-3.5 h-3.5 text-[#64748B]" />
                      <span>{e.location}</span>
                    </td>
                    <td className="py-4 px-6 text-[#1E293B] font-medium">
                      {e.eventType}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(e)}
                          className="p-1 text-[#64748B] hover:text-[#1E515A] transition-colors focus:outline-none"
                          aria-label={`Edit ${e.title}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(e.id)}
                          className="p-1 text-[#64748B] hover:text-red-600 transition-colors focus:outline-none"
                          aria-label={`Delete ${e.title}`}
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
