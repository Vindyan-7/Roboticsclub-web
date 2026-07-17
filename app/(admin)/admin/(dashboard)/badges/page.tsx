"use client"

import * as React from "react"
import { Plus, Edit2, Trash2, X, RefreshCw, Award, Star, Zap, Trophy, Shield, Heart } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { isSupabaseConfigured } from "@/lib/supabase"
import { Badge, DbBadge } from "@/types"
import { Button } from "@/components/ui/button"
import { Input, TextArea, Select } from "@/components/admin/form-components"
import { MOCK_BADGES_DATA } from "@/lib/data"

// Mapping helper to map string identifiers to Lucide Icons
export const getBadgeIcon = (iconName: string) => {
  switch (iconName) {
    case "Trophy": return Trophy
    case "Star": return Star
    case "Zap": return Zap
    case "Shield": return Shield
    case "Heart": return Heart
    default: return Award
  }
}

export default function BadgesManagerPage() {
  const supabase = createClient()
  const [badges, setBadges] = React.useState<Badge[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMsg, setErrorMsg] = React.useState("")
  const [successMsg, setSuccessMsg] = React.useState("")
  const [refreshTrigger, setRefreshTrigger] = React.useState(0)

  // Form State
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [icon, setIcon] = React.useState("Award")
  const [badgeType, setBadgeType] = React.useState<"Manual" | "Milestone">("Manual")
  
  // Milestone inputs
  const [metric, setMetric] = React.useState<"score" | "hours">("score")
  const [value, setValue] = React.useState("100")

  React.useEffect(() => {
    let active = true

    const fetchBadges = async () => {
      if (!isSupabaseConfigured) {
        setBadges(MOCK_BADGES_DATA)
        setIsLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from("badges")
          .select("*")
          .order("created_at", { ascending: true })

        if (error) throw error

        if (active) {
          const mapped = (data || []).map((db: DbBadge) => ({
            id: db.id,
            title: db.title,
            description: db.description,
            icon: db.icon,
            badgeType: db.badge_type,
            milestoneRequirement: db.milestone_requirement
          }))
          setBadges(mapped)
        }
      } catch (err: unknown) {
        const error = err as Error
        if (active) {
          setErrorMsg("Failed to load badges: " + error.message)
          setBadges(MOCK_BADGES_DATA)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    fetchBadges()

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
    setIcon("Award")
    setBadgeType("Manual")
    setMetric("score")
    setValue("100")
    setEditingId(null)
    setIsFormOpen(false)
  }

  const handleEdit = (badge: Badge) => {
    setTitle(badge.title)
    setDescription(badge.description)
    setIcon(badge.icon)
    setBadgeType(badge.badgeType)
    if (badge.milestoneRequirement) {
      setMetric(badge.milestoneRequirement.metric)
      setValue(badge.milestoneRequirement.value.toString())
    } else {
      setMetric("score")
      setValue("100")
    }
    setEditingId(badge.id)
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

    const requirement = badgeType === "Milestone" ? { metric, value: parseInt(value) || 0 } : null

    const payload = {
      title,
      description,
      icon,
      badge_type: badgeType,
      milestone_requirement: requirement
    }

    setIsLoading(true)

    try {
      if (editingId) {
        const { error } = await supabase
          .from("badges")
          .update(payload)
          .eq("id", editingId)
        if (error) throw error
        setSuccessMsg("Badge updated successfully.")
      } else {
        const { error } = await supabase
          .from("badges")
          .insert([payload])
        if (error) throw error
        setSuccessMsg("Badge created successfully.")
      }
      resetForm()
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to save badge: " + error.message)
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this badge definition? This will cascade delete all earned awards.")) return
    setErrorMsg("")
    setSuccessMsg("")

    if (!isSupabaseConfigured) {
      setErrorMsg("Write actions disabled. Supabase is not configured.")
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase
        .from("badges")
        .delete()
        .eq("id", id)

      if (error) throw error
      setSuccessMsg("Badge deleted successfully.")
      triggerRefresh()
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg("Failed to delete badge: " + error.message)
      setIsLoading(false)
    }
  }

  const handleBadgeTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setBadgeType(e.target.value as "Manual" | "Milestone")
  }

  const handleIconChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setIcon(e.target.value)
  }

  const handleMetricChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setMetric(e.target.value as "score" | "hours")
  }

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0B192C]">
            Badge Definitions
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B] font-body leading-relaxed">
            Manage operational milestones, trophies, and manual recognition badges.
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={triggerRefresh} className="gap-1.5 h-9">
            <RefreshCw className="w-4 h-4" /> Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={() => setIsFormOpen(true)} className="gap-1.5 h-9">
            <Plus className="w-4 h-4" /> Add Badge
          </Button>
        </div>
      </div>

      {/* Demo Warning */}
      {!isSupabaseConfigured && (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-[4px] text-sm">
          <p className="font-semibold flex items-center gap-2">
            <span>Demo Mode Active</span>
          </p>
          <p className="mt-1 text-xs text-amber-700">
            Supabase is not configured. Displaying local static badge definitions. Writing badges is disabled.
          </p>
        </div>
      )}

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

      {/* Badge CRUD Form */}
      {isFormOpen && (
        <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.12)] p-6">
          <div className="flex items-center justify-between border-b border-[rgba(11,25,44,0.08)] pb-4 mb-6">
            <h2 className="font-display font-bold text-lg text-[#0B192C]">
              {editingId ? "Edit Badge Definition" : "Create New Badge"}
            </h2>
            <button onClick={resetForm} className="text-[#64748B] hover:text-[#0B192C]">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input
                label="Badge Title"
                id="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Workshop Champion"
              />
              <Select
                label="Select Icon representation"
                id="icon"
                value={icon}
                onChange={handleIconChange}
                options={[
                  { value: "Award", label: "Award Badge" },
                  { value: "Trophy", label: "Trophy Cup" },
                  { value: "Star", label: "Gold Star" },
                  { value: "Zap", label: "Lightning Bolt" },
                  { value: "Shield", label: "Security Shield" },
                  { value: "Heart", label: "Heart Icon" }
                ]}
              />
              <Select
                label="Awarding System Type"
                id="badgeType"
                value={badgeType}
                onChange={handleBadgeTypeChange}
                options={[
                  { value: "Manual", label: "Manual (Assigned by Admin)" },
                  { value: "Milestone", label: "Milestone (Triggered Automatically)" }
                ]}
              />
            </div>

            <TextArea
              label="Badge Description"
              id="description"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline badge significance or achievement conditions..."
            />

            {badgeType === "Milestone" && (
              <div className="p-4 bg-slate-50 border rounded-[4px] flex flex-col gap-4">
                <h3 className="text-xs font-mono font-bold text-[#0B192C] uppercase tracking-wider">
                  Automated Milestone Rule Condition
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Select
                    label="Milestone Metric"
                    id="metric"
                    value={metric}
                    onChange={handleMetricChange}
                    options={[
                      { value: "score", label: "Total Points Ledger Score" },
                      { value: "hours", label: "Logged Lab Hours Total" }
                    ]}
                  />
                  <Input
                    label="Metric Value Target"
                    id="value"
                    type="number"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="100"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-[rgba(11,25,44,0.08)]">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading || !isSupabaseConfigured}>
                {editingId ? "Update Badge" : "Save Badge"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Badges Inventory Table */}
      <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6">Badge</th>
                <th className="py-3 px-6">Type</th>
                <th className="py-3 px-6">Milestone Rules</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
              {isLoading && badges.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-xs text-[#64748B]">
                    Loading badge definitions...
                  </td>
                </tr>
              ) : badges.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-xs text-[#64748B]">
                    No badge definitions registered.
                  </td>
                </tr>
              ) : (
                badges.map((badge) => {
                  const IconComp = getBadgeIcon(badge.icon)
                  return (
                    <tr key={badge.id} className="hover:bg-slate-50/50">
                      <td className="py-4 px-6 flex items-start gap-3">
                        <div className="p-2 bg-[#1E515A]/5 rounded-[4px] text-[#1E515A] border border-[#1E515A]/10 mt-0.5">
                          <IconComp className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-semibold text-[#0B192C] block">{badge.title}</span>
                          <span className="text-xs text-[#64748B] mt-0.5 line-clamp-1">{badge.description}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-[#1E293B] font-medium">
                        {badge.badgeType}
                      </td>
                      <td className="py-4 px-6 font-mono text-xs text-[#64748B]">
                        {badge.milestoneRequirement ? (
                          <span>
                            {badge.milestoneRequirement.metric === "score" ? "Points" : "Hours"} &gt;= {badge.milestoneRequirement.value}
                          </span>
                        ) : (
                          <span className="italic text-slate-400">Manual allocation only</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleEdit(badge)}
                            className="p-1 text-[#64748B] hover:text-[#1E515A] transition-colors focus:outline-none"
                            aria-label={`Edit ${badge.title}`}
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(badge.id)}
                            className="p-1 text-[#64748B] hover:text-red-600 transition-colors focus:outline-none"
                            aria-label={`Delete ${badge.title}`}
                            disabled={!isSupabaseConfigured}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
