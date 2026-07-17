"use client"

import * as React from "react"
import { Plus, Edit2, Trash2, X, RefreshCw } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { isSupabaseConfigured } from "@/lib/supabase"
import { Announcement, DbAnnouncement } from "@/types"
import { Button } from "@/components/ui/button"
import { Input, TextArea, Select } from "@/components/admin/form-components"
import { MOCK_ANNOUNCEMENTS_DATA } from "@/lib/data"

export default function AnnouncementsManagerPage() {
  const supabase = createClient()
  const [announcements, setAnnouncements] = React.useState<Announcement[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMsg, setErrorMsg] = React.useState("")
  const [successMsg, setSuccessMsg] = React.useState("")
  const [refreshTrigger, setRefreshTrigger] = React.useState(0)

  // Form State
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [title, setTitle] = React.useState("")
  const [content, setContent] = React.useState("")
  const [authorName, setAuthorName] = React.useState("")
  const [category, setCategory] = React.useState<"General" | "Urgent" | "Workshop" | "Competition">("General")
  const [isPinned, setIsPinned] = React.useState(false)

  React.useEffect(() => {
    let active = true

    const fetchAnnouncements = async () => {
      if (!isSupabaseConfigured) {
        setAnnouncements(MOCK_ANNOUNCEMENTS_DATA)
        setIsLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from("announcements")
          .select("*")
          .order("is_pinned", { ascending: false })
          .order("published_date", { ascending: false })

        if (error) throw error

        if (active) {
          const mapped = (data || []).map((db: DbAnnouncement) => ({
            id: db.id,
            title: db.title,
            content: db.content,
            publishedDate: db.published_date,
            authorName: db.author_name,
            category: db.category,
            isPinned: db.is_pinned
          }))
          setAnnouncements(mapped)
        }
      } catch (err: unknown) {
        const error = err as Error
        if (active) {
          setErrorMsg("Failed to load announcements: " + error.message)
          setAnnouncements(MOCK_ANNOUNCEMENTS_DATA)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    fetchAnnouncements()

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
    setContent("")
    setAuthorName("")
    setCategory("General")
    setIsPinned(false)
    setEditingId(null)
    setIsFormOpen(false)
  }

  const handleEdit = (ann: Announcement) => {
    setTitle(ann.title)
    setContent(ann.content)
    setAuthorName(ann.authorName)
    setCategory(ann.category)
    setIsPinned(ann.isPinned)
    setEditingId(ann.id)
    setIsFormOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    setSuccessMsg("")

    if (!title || !content || !authorName) {
      setErrorMsg("Title, Content, and Author Name are required.")
      return
    }

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    const payload = {
      title,
      content,
      author_name: authorName,
      category,
      is_pinned: isPinned
    }

    setIsLoading(true)

    try {
      if (editingId) {
        const { error } = await supabase
          .from("announcements")
          .update(payload)
          .eq("id", editingId)
        if (error) throw error
        setSuccessMsg("Announcement updated successfully.")
      } else {
        const { error } = await supabase
          .from("announcements")
          .insert([payload])
        if (error) throw error
        setSuccessMsg("Announcement published successfully.")
      }
      resetForm()
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to save announcement: " + error.message)
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this announcement?")) return
    setErrorMsg("")
    setSuccessMsg("")

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase
        .from("announcements")
        .delete()
        .eq("id", id)

      if (error) throw error
      setSuccessMsg("Announcement deleted successfully.")
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to delete announcement: " + error.message)
      setIsLoading(false)
    }
  }

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCategory(e.target.value as "General" | "Urgent" | "Workshop" | "Competition")
  }

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0B192C]">
            Manage Announcements
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] font-body leading-relaxed">
            Publish latest club updates, design cup milestones, and urgent notifications.
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={triggerRefresh} className="gap-1.5 h-9">
            <RefreshCw className="w-4 h-4" /> Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsFormOpen(true)} className="gap-1.5 h-9">
            <Plus className="w-4 h-4" /> New Announcement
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
            Supabase is not configured. Displaying local static announcements. Write operations are disabled.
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
              {editingId ? "Edit Announcement Details" : "Publish Announcement"}
            </h2>
            <button onClick={resetForm} className="text-[#64748B] hover:text-[#0B192C]">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input
                label="Announcement Title"
                id="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Design Cup Signups Open"
              />
              <Input
                label="Author (Display Name)"
                id="authorName"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Sarah Jenkins (President)"
              />
              <Select
                label="Announcement Category"
                id="category"
                value={category}
                onChange={handleCategoryChange}
                options={[
                  { value: "General", label: "General Update" },
                  { value: "Urgent", label: "Urgent Announcement" },
                  { value: "Workshop", label: "Workshop/Tutorial Info" },
                  { value: "Competition", label: "Competition Updates" }
                ]}
              />
            </div>

            <TextArea
              label="Announcement Content"
              id="content"
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Outline update details, signup URLs, or mechatronics targets..."
            />

            <div className="flex flex-col justify-end pb-1">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#0B192C] font-mono uppercase tracking-wider cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="w-4 h-4 rounded border-[rgba(11,25,44,0.15)] text-[#1E515A] focus:ring-[#1E515A]"
                />
                <span>Pin Announcement to top of Feed</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(11,25,44,0.08)]">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading || !isSupabaseConfigured}>
                {editingId ? "Update Post" : "Publish Post"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Announcements Catalog Table */}
      <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6">Published Date</th>
                <th className="py-3 px-6">Headline</th>
                <th className="py-3 px-6">Category</th>
                <th className="py-3 px-6">Author</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
              {isLoading && announcements.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    Loading announcements catalog...
                  </td>
                </tr>
              ) : announcements.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    No announcements published.
                  </td>
                </tr>
              ) : (
                announcements.map((ann) => (
                  <tr key={ann.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 font-mono text-xs text-[#64748B]">
                      {new Date(ann.publishedDate).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#0B192C]">{ann.title}</span>
                        {ann.isPinned && (
                          <span className="text-[8px] uppercase font-mono tracking-wider bg-teal-50 text-teal-600 border border-teal-100 px-1.5 py-0.5 rounded-[2px]">
                            Pinned
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-[#64748B] line-clamp-1 mt-0.5">{ann.content}</span>
                    </td>
                    <td className="py-4 px-6 text-[#1E293B] font-medium">
                      {ann.category}
                    </td>
                    <td className="py-4 px-6 text-slate-500 text-xs">
                      {ann.authorName}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(ann)}
                          className="p-1 text-[#64748B] hover:text-[#1E515A] transition-colors focus:outline-none"
                          aria-label={`Edit ${ann.title}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(ann.id)}
                          className="p-1 text-[#64748B] hover:text-red-600 transition-colors focus:outline-none"
                          aria-label={`Delete ${ann.title}`}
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
