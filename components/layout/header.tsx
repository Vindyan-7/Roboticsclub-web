"use client"

import * as React from "react"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MobileDrawer } from "./mobile-drawer"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { label: "Home", href: "#hero" },
  { label: "Projects", href: "#projects" },
  { label: "Leadership", href: "#leadership" },
  { label: "Goals", href: "#goals" },
  { label: "Leaderboard", href: "#leaderboard" },
]

export const Header: React.FC = () => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [isScrolled, setIsScrolled] = React.useState(false)

  // Listen to page scroll to update background appearance
  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <header
      className={cn(
        "sticky top-0 z-30 w-full transition-all duration-300 border-b",
        isScrolled
          ? "bg-white shadow-[0_2px_15px_-3px_rgba(11,25,44,0.05)] border-[rgba(11,25,44,0.08)]"
          : "bg-white/80 backdrop-blur-md border-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <a
          href="#hero"
          className="flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A] rounded-[2px]"
        >
          <span className="font-display font-bold text-xl text-[#0B192C] tracking-tight">
            RoboClub
          </span>
        </a>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#64748B] hover:text-[#0B192C] transition-colors focus:outline-none focus-visible:text-[#0B192C] focus-visible:ring-1 focus-visible:ring-[#0B192C]/10 rounded-[2px]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Action Button & Menu Trigger */}
        <div className="flex items-center gap-3">
          <a
            href="#leaderboard"
            className="hidden sm:inline-flex focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A] rounded-[4px]"
          >
            <Button variant="secondary" size="sm">
              View Leaderboard
            </Button>
          </a>

          {/* Hamburger Menu Trigger */}
          <button
            onClick={() => setIsOpen(true)}
            className="p-2 -mr-2 rounded-sm text-[#1E293B] hover:bg-black/5 md:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A]"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Slide-out mobile drawer component */}
      <MobileDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        navItems={NAV_ITEMS}
      />
    </header>
  )
}
