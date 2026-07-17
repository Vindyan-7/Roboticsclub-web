"use client"

import * as React from "react"
import { Plus, Edit2, Trash2, X, RefreshCw } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { isSupabaseConfigured } from "@/lib/supabase"
import { LeadershipMember, DbLeadershipProfile } from "@/types"
import { Button } from "@/components/ui/button"
import { Input, TextArea, Select } from "@/components/admin/form-components"
import { LEADERSHIP_DATA } from "@/lib/data"

export default function LeadershipManagerPage() {
  const supabase = createClient()
  const [members, setMembers] = React.useState<LeadershipMember[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMsg, setErrorMsg] = React.useState("")
  const [successMsg, setSuccessMsg] = React.useState("")
  const [refreshTrigger, setRefreshTrigger] = React.useState(0)

  // Form State
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [name, setName] = React.useState("")
  const [role, setRole] = React.useState("")
  const [major, setMajor] = React.useState("")
  const [year, setYear] = React.useState<"Freshman" | "Sophomore" | "Junior" | "Senior" | "Graduate">("Senior")
  const [bio, setBio] = React.useState("")
  const [githubUrl, setGithubUrl] = React.useState("")
  const [linkedinUrl, setLinkedinUrl] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [displayOrder, setDisplayOrder] = React.useState("0")

  // Load leadership profiles reactively
  React.useEffect(() => {
    let active = true

    const fetchLeadership = async () => {
      if (!isSupabaseConfigured) {
        setMembers(LEADERSHIP_DATA)
        setIsLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from("leadership_profiles")
          .select("*")
          .order("display_order", { ascending: true })

        if (error) throw error
        
        if (active) {
          const mapped = (data || []).map((db: DbLeadershipProfile) => ({
            id: db.id,
            name: db.name,
            role: db.role,
            major: db.major,
            year: db.year,
            bio: db.bio,
            imageUrl: db.avatar_url || undefined,
            githubUrl: db.github_url || undefined,
            linkedinUrl: db.linkedin_url || undefined,
            email: db.email || undefined
          }))
          setMembers(mapped)
        }
      } catch (err: unknown) {
        const error = err as Error
        if (active) {
          setErrorMsg("Failed to load leadership profiles: " + error.message)
          setMembers(LEADERSHIP_DATA)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    fetchLeadership()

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
    setRole("")
    setMajor("")
    setYear("Senior")
    setBio("")
    setGithubUrl("")
    setLinkedinUrl("")
    setEmail("")
    setDisplayOrder("0")
    setEditingId(null)
    setIsFormOpen(false)
  }

  const handleEdit = (member: LeadershipMember) => {
    setName(member.name)
    setRole(member.role)
    setMajor(member.major)
    setYear(member.year)
    setBio(member.bio)
    setGithubUrl(member.githubUrl || "")
    setLinkedinUrl(member.linkedinUrl || "")
    setEmail(member.email || "")
    setDisplayOrder("0")
    setEditingId(member.id)
    setIsFormOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    setSuccessMsg("")

    if (!name || !role || !major || !bio) {
      setErrorMsg("Name, Role, Major, and Bio are required.")
      return
    }

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    const payload = {
      name,
      role,
      major,
      year,
      bio,
      github_url: githubUrl || null,
      linkedin_url: linkedinUrl || null,
      email: email || null,
      display_order: parseInt(displayOrder) || 0
    }

    setIsLoading(true)

    try {
      if (editingId) {
        const { error } = await supabase
          .from("leadership_profiles")
          .update(payload)
          .eq("id", editingId)
        if (error) throw error
        setSuccessMsg("Leadership profile updated successfully.")
      } else {
        const { error } = await supabase
          .from("leadership_profiles")
          .insert([payload])
        if (error) throw error
        setSuccessMsg("Leadership profile created successfully.")
      }
      resetForm()
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to save profile: " + error.message)
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this profile?")) return
    setErrorMsg("")
    setSuccessMsg("")

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase
        .from("leadership_profiles")
        .delete()
        .eq("id", id)

      if (error) throw error
      setSuccessMsg("Leadership profile deleted successfully.")
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to delete profile: " + error.message)
      setIsLoading(false)
    }
  }

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setYear(e.target.value as "Freshman" | "Sophomore" | "Junior" | "Senior" | "Graduate")
  }

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0B192C]">
            Manage Leadership
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] font-body leading-relaxed">
            Create, edit, or delete the profile ID cards shown in the leadership team section.
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={triggerRefresh} className="gap-1.5 h-9">
            <RefreshCw className="w-4 h-4" /> Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsFormOpen(true)} className="gap-1.5 h-9">
            <Plus className="w-4 h-4" /> New Profile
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
            Supabase is not configured. Displaying local static leadership content. Data updates are disabled.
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
              {editingId ? "Edit Leadership Profile" : "Create New Leadership Profile"}
            </h2>
            <button onClick={resetForm} className="text-[#64748B] hover:text-[#0B192C]" aria-label="Close form">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input
                label="Full Name"
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Chen"
              />
              <Input
                label="Role Title"
                id="role"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Club President"
              />
              <Input
                label="Academic Major"
                id="major"
                required
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                placeholder="Mechanical Engineering"
              />
            </div>

            <TextArea
              label="Bio"
              id="bio"
              required
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Short bio summarizing coordinator responsibilities..."
            />

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
              <Input
                label="GitHub URL"
                id="github"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
              />
              <Input
                label="LinkedIn URL"
                id="linkedin"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/..."
              />
              <Input
                label="Email"
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@university.edu"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
                {editingId ? "Update Profile" : "Save Profile"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Leadership List Table */}
      <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6">Name</th>
                <th className="py-3 px-6">Role</th>
                <th className="py-3 px-6">Major & Year</th>
                <th className="py-3 px-6">Email</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
              {isLoading && members.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    Loading leadership profiles...
                  </td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                    No profiles found. Click &quot;New Profile&quot; to add one.
                  </td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 font-semibold text-[#0B192C]">{member.name}</td>
                    <td className="py-4 px-6 text-[#1E293B]">{member.role}</td>
                    <td className="py-4 px-6 text-[#64748B]">
                      {member.major} &bull; {member.year}
                    </td>
                    <td className="py-4 px-6 font-mono text-xs text-[#1E515A]">
                      {member.email || "-"}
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
