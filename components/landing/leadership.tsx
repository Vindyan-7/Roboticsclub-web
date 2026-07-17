import * as React from "react"
import { Github, Linkedin, Mail, User } from "lucide-react"
import { LeadershipMember } from "@/types"
import { SectionHeader } from "@/components/ui/section-header"

export interface LeadershipProps {
  members: LeadershipMember[]
}

export const Leadership: React.FC<LeadershipProps> = ({ members }) => {
  return (
    <section id="leadership" className="py-16 md:py-24 bg-[#F8F9FA] border-b border-[rgba(11,25,44,0.08)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          tagline="TEAM"
          title="Club Leadership"
          description="The coordinators, project leads, and developers guiding our operations."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto">
          {members.map((member) => (
            <article
              key={member.id}
              className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] p-5 sm:p-6 transition-all duration-300 hover:border-[#1E515A]/30 hover:shadow-[0_8px_30px_rgba(11,25,44,0.015)] flex flex-col sm:flex-row gap-6 focus-within:ring-2 focus-within:ring-[#1E515A] focus-within:ring-offset-2"
            >
              {/* Profile Image / Technical Avatar Placeholder */}
              <div className="flex-shrink-0 flex items-center justify-center sm:justify-start">
                <div
                  className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-[4px] bg-[#0B192C]/5 border border-[rgba(11,25,44,0.08)] flex items-center justify-center overflow-hidden"
                  role="img"
                  aria-label={`Profile placeholder for ${member.name}`}
                >
                  {/* Subtle layout target grid lines */}
                  <div className="absolute inset-2 border border-dashed border-[#1E515A]/20 rounded-[2px]" />
                  <User className="w-12 h-12 text-[#64748B]/50" aria-hidden="true" />
                  <span className="absolute bottom-1.5 font-mono text-[8px] uppercase tracking-wider text-[#64748B]">
                    ID: {member.id}
                  </span>
                </div>
              </div>

              {/* Member Details */}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <h3 className="font-display font-bold text-lg text-[#0B192C]">
                      {member.name}
                    </h3>
                    <span className="font-mono text-[10px] text-[#D97706] font-semibold uppercase tracking-wider">
                      {member.role}
                    </span>
                  </div>

                  <p className="text-xs text-[#1E515A] font-medium font-body mt-1">
                    {member.major} &bull; {member.year}
                  </p>

                  <p className="mt-3 text-xs sm:text-sm text-[#64748B] leading-relaxed font-body">
                    {member.bio}
                  </p>
                </div>

                {/* Dynamic Social Anchors for Screen Readers */}
                <div className="flex gap-4 mt-4 pt-4 border-t border-[rgba(11,25,44,0.05)]">
                  {member.githubUrl && (
                    <a
                      href={member.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#64748B] hover:text-[#0B192C] transition-colors focus:outline-none focus-visible:text-[#0B192C] focus-visible:ring-2 focus-visible:ring-[#1E515A] rounded-[2px]"
                      aria-label={`${member.name}'s GitHub Profile`}
                    >
                      <Github className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                  {member.linkedinUrl && (
                    <a
                      href={member.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#64748B] hover:text-[#0B192C] transition-colors focus:outline-none focus-visible:text-[#0B192C] focus-visible:ring-2 focus-visible:ring-[#1E515A] rounded-[2px]"
                      aria-label={`${member.name}'s LinkedIn Profile`}
                    >
                      <Linkedin className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                  {member.email && (
                    <a
                      href={`mailto:${member.email}`}
                      className="text-[#64748B] hover:text-[#0B192C] transition-colors focus:outline-none focus-visible:text-[#0B192C] focus-visible:ring-2 focus-visible:ring-[#1E515A] rounded-[2px]"
                      aria-label={`Send email to ${member.name}`}
                    >
                      <Mail className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
