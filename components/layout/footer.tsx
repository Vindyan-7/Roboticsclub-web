import * as React from "react"
import { Github, Linkedin, Mail } from "lucide-react"

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-[#0B192C] text-[#F8F9FA] border-t border-[rgba(255,255,255,0.05)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Brand/About */}
          <div className="flex flex-col gap-4">
            <span className="font-display font-bold text-xl text-white tracking-tight">
              RoboClub
            </span>
            <p className="text-sm text-slate-400 max-w-xs font-body leading-relaxed">
              University student organization dedicated to building autonomous systems, competitive robotics, and mechatronic builds.
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-col gap-3">
            <span className="font-mono text-xs uppercase tracking-wider text-teal-400 font-bold">
              Resources & Support
            </span>
            <div className="flex flex-col gap-2">
              <a href="#" className="text-sm text-slate-400 hover:text-white transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-sm text-slate-400 hover:text-white transition-colors">
                Terms of Service
              </a>
              <a href="#" className="text-sm text-slate-400 hover:text-white transition-colors">
                Sponsorships
              </a>
            </div>
          </div>

          {/* Socials & Location */}
          <div className="flex flex-col gap-4">
            <span className="font-mono text-xs uppercase tracking-wider text-teal-400 font-bold">
              Connect With Us
            </span>
            <div className="flex gap-4">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-white transition-colors"
                aria-label="GitHub Page"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-white transition-colors"
                aria-label="LinkedIn Page"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a
                href="mailto:roboclub@university.edu"
                className="text-slate-400 hover:text-white transition-colors"
                aria-label="Send Email"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
            <p className="text-xs text-slate-400 font-body leading-normal">
              University Robotics Laboratory<br />
              Department of Engineering Science
            </p>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="border-t border-[rgba(255,255,255,0.05)] mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400 font-body">
            &copy; {new Date().getFullYear()} RoboClub. All rights reserved.
          </p>
          <p className="text-xs text-slate-400 font-mono uppercase tracking-widest">
            Engineered for Excellence
          </p>
        </div>
      </div>
    </footer>
  )
}
