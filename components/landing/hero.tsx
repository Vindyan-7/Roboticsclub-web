import * as React from "react"
import { ArrowRight, Terminal } from "lucide-react"
import { Button } from "@/components/ui/button"

export const Hero: React.FC = () => {
  return (
    <section
      id="hero"
      className="relative w-full flex items-center justify-center py-16 md:py-24 overflow-hidden bg-[#F8F9FA] border-b border-[rgba(11,25,44,0.08)]"
      style={{
        backgroundImage: "radial-gradient(rgba(11, 25, 44, 0.08) 1px, transparent 1px)",
        backgroundSize: "24px 24px"
      }}
    >
      {/* Fade overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#F8F9FA] pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        {/* Recruiting Pill Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 border border-[#1E515A]/20 bg-[#1E515A]/5 text-[#1E515A] rounded-[4px] mb-6">
          <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider font-semibold">
            Recruiting for Fall Semester
          </span>
        </div>

        {/* Heading */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display text-[#0B192C] leading-tight tracking-tight">
          RoboClub: Engineering the Future
        </h1>

        {/* Subheading description */}
        <p className="mt-6 text-sm sm:text-base md:text-lg text-[#64748B] max-w-2xl font-body leading-relaxed">
          Where theoretical physics meets practical engineering. Join a collaborative student community focused on innovation, competition, and building intelligent systems that push boundaries.
        </p>

        {/* Call to action buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
          <a
            href="#goals"
            className="w-full sm:w-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A] focus-visible:ring-offset-2 rounded-[4px]"
          >
            <Button
              variant="primary"
              size="lg"
              className="w-full sm:w-auto flex items-center gap-2"
              tabIndex={-1} // Prevent double tab stops on nested focusables
            >
              Join the Team <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </a>
          <a
            href="#projects"
            className="w-full sm:w-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A] focus-visible:ring-offset-2 rounded-[4px]"
          >
            <Button
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
              tabIndex={-1} // Prevent double tab stops on nested focusables
            >
              Learn More
            </Button>
          </a>
        </div>
      </div>
    </section>
  )
}
