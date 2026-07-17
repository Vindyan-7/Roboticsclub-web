"use client"

import * as React from "react"
import Link from "next/link"
import { Plus, Edit2, Trash2, X, RefreshCw, Eye } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { isSupabaseConfigured } from "@/lib/supabase"
import { Member, DbMember, Project, DbProject } from "@/types"
import { Button } from "@/components/ui/button"
import { Input, Select } from "@/components/admin/form-components"
import { MOCK_MEMBERS_DATA, PROJECTS_DATA } from "@/lib/data"

export default function MembersManagerPage() {
  const supabase = createClient()
  const [members, setMembers] = React.useState<Member[]>([])
  const [projects, setProjects] = React.useState<Project[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMsg, setErrorMsg] = React.useState("")
  const [successMsg, setSuccessMsg] = React.useState("")
  const [refreshTrigger, setRefreshTrigger] = React.useState(0)

  // Form State
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [major, setMajor] = React.useState("")
  const [year, setYear] = React.useState<"Freshman" | "Sophomore" | "Junior" | "Senior" | "Graduate">("Junior")
  const [activeProjectId, setActiveProjectId] = React.useState("")

  // Load members and projects reactively
  React.useEffect(() => {
    let active = true

    const fetchData = async () => {
      if (!isSupabaseConfigured) {
        setMembers(MOCK_MEMBERS_DATA)
        setProjects(PROJECTS_DATA)
        setIsLoading(false)
        return
      }

      try {
        const [membersRes, projectsRes] = await Promise.all([
          supabase.from("members").select("*").order("name", { ascending: true }),
          supabase.from("projects").select("*").order("title", { ascending: true })
        ])

        if (membersRes.error) throw membersRes.error
        if (projectsRes.error) throw projectsRes.error

        if (active) {
          const mappedMembers = (membersRes.data || []).map((db: DbMember) => ({
            id: db.id,
            memberId: db.member_id,
            name: db.name,
            email: db.email || undefined,
            major: db.major || undefined,
            year: db.year || undefined,
            imageUrl: db.avatar_url || undefined,
            activeProjectId: db.active_project_id || undefined
          }))
          setMembers(mappedMembers)

          const mappedProjects = (projectsRes.data || []).map((db: DbProject) => ({
            id: db.id,
            title: db.title,
            category: db.category,
            description: db.description,
            status: db.status,
            imageUrl: db.image_url || undefined,
            tags: db.tags || []
          }))
          setProjects(mappedProjects)
        }
      } catch (err: unknown) {
        const error = err as Error
        if (active) {
          setErrorMsg("Failed to load operations data: " + error.message)
          setMembers(MOCK_MEMBERS_DATA)
          setProjects(PROJECTS_DATA)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    fetchData()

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
    setEmail("")
    setMajor("")
    setYear("Junior")
    setActiveProjectId("")
    setEditingId(null)
    setIsFormOpen(false)
  }

  const handleEdit = (member: Member) => {
    setName(member.name)
    setEmail(member.email || "")
    setMajor(member.major || "")
    setYear(member.year || "Junior")
    setActiveProjectId(member.activeProjectId || "")
    setEditingId(member.id)
    setIsFormOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return
    setErrorMsg("")
    setSuccessMsg("")

    if (!name) {
      setErrorMsg("Name is required.")
      return
    }

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    const payload = {
      name,
      email: email || null,
      major: major || null,
      year: year || null,
      active_project_id: activeProjectId || null
    }

    setIsLoading(true)

    try {
      if (editingId) {
        const { error } = await supabase
          .from("members")
          .update(payload)
          .eq("id", editingId)
        if (error) throw error
        setSuccessMsg("Member profile updated successfully.")
      } else {
        const { error } = await supabase
          .from("members")
          .insert([payload])
        if (error) throw error
        setSuccessMsg("Member created successfully with a new sequential ID.")
      }
      resetForm()
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to save member: " + error.message)
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this member? All their participation logs and score transactions will be permanently deleted.")) return
    setErrorMsg("")
    setSuccessMsg("")

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase
        .from("members")
        .delete()
        .eq("id", id)

      if (error) throw error
      setSuccessMsg("Member deleted successfully.")
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to delete member: " + error.message)
      setIsLoading(false)
    }
  }

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setYear(e.target.value as "Freshman" | "Sophomore" | "Junior" | "Senior" | "Graduate")
  }

  const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setActiveProjectId(e.target.value)
  }

  // Helper to map project ID to title
  const getProjectTitle = (projId?: string) => {
    if (!projId) return "General"
    const match = projects.find((p) => p.id === projId)
    return match ? match.title : "General"
  }

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0B192C]">
            Manage Members
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] font-body leading-relaxed">
            Register new members, link active projects, and view profiles to track points ledger.
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={triggerRefresh} className="gap-1.5 h-9">
            <RefreshCw className="w-4 h-4" /> Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsFormOpen(true)} className="gap-1.5 h-9">
            <Plus className="w-4 h-4" /> New Member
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
            Supabase is not configured. Displaying local static members list. Data updates are disabled.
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
              {editingId ? "Edit Member Details" : "Register New Member"}
            </h2>
            <button onClick={resetForm} className="text-[#64748B] hover:text-[#0B192C]" aria-label="Close form">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Full Name"
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Marcus Wong"
              />
              <Input
                label="Email address"
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="marcus@university.edu"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input
                label="Academic Major"
                id="major"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                placeholder="Electrical Engineering"
              />
              <Select
                label="Academic Year"
                id="year"
                value={year}
                onChange={handleYearChange}
                options={[
                  { value: "Freshman", label: "Freshman" },
                  { value: "Sophomore", label: "Sophomore" },
                  { value: "Junior", label: "Junior" },
                  { value: "Senior", label: "Senior" },
                  { value: "Graduate", label: "Graduate" }
                ]}
              />
              <Select
                label="Active Project"
                id="activeProject"
                value={activeProjectId}
                onChange={handleProjectChange}
                options={[
                  { value: "", label: "General" },
                  ...projects.map((p) => ({ value: p.id, label: p.title }))
                ]}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(11,25,44,0.08)]">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading || !isSupabaseConfigured}>
                {editingId ? "Update Member" : "Save Member"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Members List Table */}
      <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6">ID</th>
                <th className="py-3 px-6">Name</th>
                <th className="py-3 px-6">Major & Year</th>
                <th className="py-3 px-6">Active Project</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
              {isLoading && members.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    Loading members roster...
                  </td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    No members registered. Click &quot;New Member&quot; to register.
                  </td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 font-mono text-xs text-[#1E515A] font-bold">
                      {member.memberId}
                    </td>
                    <td className="py-4 px-6 font-semibold text-[#0B192C]">{member.name}</td>
                    <td className="py-4 px-6 text-[#64748B]">
                      {member.major || "-"} &bull; {member.year || "-"}
                    </td>
                    <td className="py-4 px-6 text-[#1E293B]">
                      {getProjectTitle(member.activeProjectId)}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-2.5">
                        <Link
                          href={`/admin/members/${member.id}`}
                          className="p-1 text-[#64748B] hover:text-[#1E515A] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A]"
                          aria-label={`View ${member.name} profile`}
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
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
