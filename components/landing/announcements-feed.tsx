"use client"

import * as React from "react"
import { User, Calendar, Pin } from "lucide-react"
import { Announcement } from "@/types"
import { SectionHeader } from "@/components/ui/section-header"
import { cn } from "@/lib/utils"

interface AnnouncementsFeedProps {
  announcements: Announcement[]
}

export const AnnouncementsFeed: React.FC<AnnouncementsFeedProps> = ({ announcements }) => {
  // Only display the top 3 announcements
  const activeAnnouncements = announcements.slice(0, 3)

  if (activeAnnouncements.length === 0) return null

  return (
    <section id="announcements" className="py-16 md:py-24 bg-[#F8F9FA] border-b border-[rgba(11,25,44,0.08)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          tagline="UPDATES"
          title="Latest Announcements"
          description="Read general club news, hardware inventory additions, and competition signups."
          align="center"
        />

        <div className="mt-12 max-w-3xl mx-auto flex flex-col gap-6">
          {activeAnnouncements.map((ann) => (
            <article
              key={ann.id}
              id={`ann-card-${ann.id}`}
              className={cn(
                "p-6 rounded-[4px] border bg-white flex flex-col gap-4 shadow-sm relative overflow-hidden group transition-all duration-300 hover:border-[#1E515A]/30 hover:shadow-md",
                {
                  "border-teal-500/20 bg-gradient-to-r from-teal-500/[0.01] to-transparent": ann.isPinned
                }
              )}
            >
              {/* Highlight ribbon for pinned posts */}
              {ann.isPinned && (
                <div className="absolute top-0 right-0 w-12 h-12 bg-teal-500/10 rounded-bl-full flex items-center justify-center pl-4 pb-4" title="Pinned Announcement">
                  <Pin className="w-3.5 h-3.5 text-teal-600 rotate-45" />
                </div>
              )}

              {/* Category, Author, and Date Metadata */}
              <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-[#64748B]">
                <span className={cn(
                  "uppercase tracking-wider px-2 py-0.5 rounded-[2px] border font-bold",
                  {
                    "bg-red-50 text-red-700 border-red-100": ann.category === "Urgent",
                    "bg-teal-50 text-teal-700 border-teal-100": ann.category === "Workshop",
                    "bg-amber-50 text-amber-800 border-amber-100": ann.category === "Competition",
                    "bg-slate-50 text-slate-600 border-slate-200": ann.category === "General"
                  }
                )}>
                  {ann.category}
                </span>

                <div className="flex items-center gap-1">
                  <User className="w-3 h-3 text-[#1E515A]" />
                  <span>{ann.authorName}</span>
                </div>

                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-[#64748B]" />
                  <span>{new Date(ann.publishedDate).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Title and Content */}
              <div>
                <h3 className="font-display font-bold text-[#0B192C] text-base group-hover:text-[#1E515A] transition-colors leading-snug">
                  {ann.title}
                </h3>
                <p className="mt-2 text-xs text-[#64748B] font-body leading-relaxed whitespace-pre-line">
                  {ann.content}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
