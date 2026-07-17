"use client"

import * as React from "react"
import { Calendar, MapPin } from "lucide-react"
import { ClubEvent } from "@/types"
import { SectionHeader } from "@/components/ui/section-header"
import { cn } from "@/lib/utils"

interface EventsListProps {
  events: ClubEvent[]
}

export const EventsList: React.FC<EventsListProps> = ({ events }) => {
  // Only show the next 3 upcoming events
  const upcomingEvents = events.slice(0, 3)

  if (upcomingEvents.length === 0) return null

  return (
    <section id="events" className="py-16 md:py-24 bg-white border-b border-[rgba(11,25,44,0.08)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          tagline="CALENDAR"
          title="Upcoming Club Events"
          description="Join us for weekly software workshops, guest speaker presentations, and hands-on lab sessions."
          align="center"
        />

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          {upcomingEvents.map((e) => {
            const dateObj = new Date(e.eventDate)
            const day = dateObj.getDate()
            const month = dateObj.toLocaleString("en-US", { month: "short" })
            const time = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

            return (
              <article
                key={e.id}
                id={`event-card-${e.id}`}
                className="group relative bg-[#F8F9FA] rounded-[4px] border border-[rgba(11,25,44,0.06)] hover:border-[#1E515A]/30 p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div>
                  {/* Event Type Tag & Calendar Block */}
                  <div className="flex items-center justify-between mb-4">
                    <span className={cn(
                      "text-[9px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-[2px] border",
                      {
                        "bg-teal-50 text-teal-700 border-teal-100": e.eventType === "Workshop",
                        "bg-[#0B192C]/5 text-[#0B192C] border-[rgba(11,25,44,0.08)]": e.eventType === "Meeting",
                        "bg-amber-50 text-amber-800 border-amber-100": e.eventType === "Competition",
                        "bg-slate-50 text-slate-600 border-slate-200": e.eventType !== "Workshop" && e.eventType !== "Meeting" && e.eventType !== "Competition"
                      }
                    )}>
                      {e.eventType}
                    </span>

                    <div className="flex items-center gap-1.5 font-mono text-xs text-[#1E515A]">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{month} {day}</span>
                    </div>
                  </div>

                  <h3 className="font-display font-bold text-[#0B192C] text-base group-hover:text-[#1E515A] transition-colors leading-snug">
                    {e.title}
                  </h3>

                  <p className="mt-2 text-xs text-[#64748B] font-body leading-relaxed line-clamp-3">
                    {e.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[rgba(11,25,44,0.04)] flex items-center gap-1.5 text-xs text-[#64748B] font-mono">
                  <MapPin className="w-3.5 h-3.5 text-[#1E515A]" />
                  <span className="truncate">{e.location} @ {time}</span>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
