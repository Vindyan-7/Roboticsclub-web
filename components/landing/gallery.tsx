import * as React from "react"
import { Cpu, Layers, Disc } from "lucide-react"
import { Project } from "@/types"
import { SectionHeader } from "@/components/ui/section-header"

export interface GalleryProps {
  projects: Project[]
}

export const Gallery: React.FC<GalleryProps> = ({ projects }) => {
  return (
    <section id="projects" className="py-16 md:py-24 bg-white border-b border-[rgba(11,25,44,0.08)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          tagline="SHOWCASE"
          title="Active Projects & Competitions"
          description="Glimpses of our recent builds, hardware integrations, and team submissions."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {projects.map((project) => (
            <article
              key={project.id}
              className="bg-[#F8F9FA] rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[#1E515A]/30 hover:shadow-[0_8px_30px_rgb(11,25,44,0.02)] flex flex-col h-full focus-within:ring-2 focus-within:ring-[#1E515A] focus-within:ring-offset-2"
            >
              {/* Image / Fallback Tech Wireframe */}
              <div
                className="relative aspect-video bg-[#0B192C] flex items-center justify-center overflow-hidden border-b border-[rgba(11,25,44,0.08)]"
                role="img"
                aria-label={`Visual schematic representation of ${project.title}`}
              >
                {/* Tech grid pattern overlay */}
                <div
                  className="absolute inset-0 opacity-15"
                  style={{
                    backgroundImage: "linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)",
                    backgroundSize: "16px 16px"
                  }}
                />

                {/* Placeholder Icons based on Category */}
                <div className="flex flex-col items-center gap-2 text-slate-400">
                  {project.category === "Mechatronics" && <Cpu className="w-10 h-10 text-[#D97706]" aria-hidden="true" />}
                  {project.category === "Autonomous Systems" && <Disc className="w-10 h-10 text-teal-400" aria-hidden="true" />}
                  {project.category === "Aerodynamics" && <Layers className="w-10 h-10 text-sky-400" aria-hidden="true" />}
                  <span className="font-mono text-[9px] tracking-widest uppercase text-slate-500">
                    System Wireframe Active
                  </span>
                </div>

                {/* Category & Status Tags */}
                <div className="absolute top-3 left-3">
                  <span className="text-[10px] uppercase font-mono tracking-wider font-semibold px-2 py-0.5 rounded-[2px] bg-[#FFFFFF] text-[#0B192C] border border-[rgba(11,25,44,0.08)]">
                    {project.category}
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <span className="text-[9px] uppercase font-mono tracking-wider font-bold px-2 py-0.5 rounded-[2px] bg-teal-500/10 text-teal-600 border border-teal-500/20">
                    {project.status}
                  </span>
                </div>
              </div>

              {/* Card Body content */}
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                <div className="mb-4">
                  <h3 className="font-display font-bold text-lg text-[#0B192C] leading-snug">
                    {project.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-[#64748B] leading-relaxed font-body">
                    {project.description}
                  </p>
                </div>

                {/* Technology tags */}
                <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-[10px] text-[#1E515A] bg-[#1E515A]/5 px-2 py-0.5 rounded-[2px] border border-[#1E515A]/10"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
