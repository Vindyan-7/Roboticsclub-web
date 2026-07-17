"use client"

import * as React from "react"
import { X, Github, Linkedin, Mail } from "lucide-react"
import { cn } from "@/lib/utils"

export interface MobileDrawerProps {
  isOpen: boolean
  onClose: () => void
  navItems: Array<{ label: string; href: string }>
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({
  isOpen,
  onClose,
  navItems
}) => {
  const closeButtonRef = React.useRef<HTMLButtonElement>(null)

  // Escape key keydown listener for keyboard accessibility
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, onClose])

  // Focus management: focus close button when drawer opens
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
      // Focus close button after transition
      const timer = setTimeout(() => {
        closeButtonRef.current?.focus()
      }, 100)
      return () => clearTimeout(timer)
    } else {
      document.body.style.overflow = "unset"
    }
  }, [isOpen])

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 pointer-events-none opacity-0",
          {
            "opacity-100 pointer-events-auto": isOpen
          }
        )}
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation Menu"
        className={cn(
          "fixed top-0 right-0 bottom-0 z-50 w-[300px] max-w-[calc(100vw-40px)] bg-white border-l border-[rgba(11,25,44,0.08)] shadow-2xl transition-transform duration-300 ease-out transform translate-x-full flex flex-col justify-between p-6",
          {
            "translate-x-0": isOpen
          }
        )}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[rgba(11,25,44,0.08)] pb-4">
          <span className="font-bold text-lg font-display text-[#0B192C]">
            RoboClub
          </span>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="p-1 rounded-sm text-[#1E293B] hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A]"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Navigation Links */}
        <nav className="flex-1 py-8 flex flex-col gap-6">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={onClose}
              className="text-base font-medium text-[#1E293B] hover:text-[#1E515A] transition-colors py-2 flex items-center justify-between border-b border-[rgba(11,25,44,0.04)] focus:outline-none focus-visible:text-[#1E515A]"
            >
              <span>{item.label}</span>
              <span className="text-xs text-[#64748B] font-mono" aria-hidden="true">→</span>
            </a>
          ))}
        </nav>

        {/* Drawer Footer Details */}
        <div className="border-t border-[rgba(11,25,44,0.08)] pt-6 flex flex-col gap-4">
          <div className="flex gap-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#64748B] hover:text-[#0B192C] transition-colors focus:outline-none focus-visible:text-[#0B192C]"
              aria-label="University Robotics Club GitHub Profile"
            >
              <Github className="w-5 h-5" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#64748B] hover:text-[#0B192C] transition-colors focus:outline-none focus-visible:text-[#0B192C]"
              aria-label="University Robotics Club LinkedIn Page"
            >
              <Linkedin className="w-5 h-5" />
            </a>
            <a
              href="mailto:roboclub@university.edu"
              className="text-[#64748B] hover:text-[#0B192C] transition-colors focus:outline-none focus-visible:text-[#0B192C]"
              aria-label="University Robotics Club Email Address"
            >
              <Mail className="w-5 h-5" />
            </a>
          </div>
          <p className="text-xs text-[#64748B] font-body leading-normal">
            University Robotics Club<br />
            Lab 402, Engineering Hall
          </p>
        </div>
      </div>
    </>
  )
}
