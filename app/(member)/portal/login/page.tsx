"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Compass, Lock, Mail } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"

export default function MemberLoginPage() {
  const router = useRouter()
  const supabase = createClient()
  
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [errorMsg, setErrorMsg] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    setIsLoading(true)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setErrorMsg(error.message)
      } else {
        router.refresh()
        router.push("/portal")
      }
    } catch (err: unknown) {
      const error = err as Error
      setErrorMsg(error.message || "An unexpected error occurred.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F8F9FA] px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] shadow-sm p-8 flex flex-col items-center">
        {/* Logo/Icon */}
        <div className="inline-flex items-center justify-center p-3 rounded-[4px] bg-[#1E515A]/5 border border-[#1E515A]/10 text-[#1E515A] mb-4">
          <Compass className="w-6 h-6" aria-hidden="true" />
        </div>
        
        {/* Title */}
        <h1 className="font-display font-bold text-2xl text-[#0B192C]">
          Member Portal
        </h1>
        <p className="mt-1.5 text-xs text-[#64748B] text-center font-body mb-8">
          Sign in to view your profile badge, points score ledger, and participation history.
        </p>

        {/* Error notification banner */}
        {errorMsg && (
          <div className="w-full mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-[2px] text-xs font-medium">
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleLogin} className="w-full flex flex-col gap-4">
          {/* Email input field */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-xs font-semibold text-[#0B192C] font-mono uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#64748B]">
                <Mail className="w-4 h-4" aria-hidden="true" />
              </span>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="member@university.edu"
                className="w-full pl-9 pr-4 py-2 text-sm bg-[#F8F9FA] border border-[rgba(11,25,44,0.12)] rounded-[4px] focus:outline-none focus:border-[#1E515A] focus:ring-1 focus:ring-[#1E515A] transition-all"
              />
            </div>
          </div>

          {/* Password input field */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-xs font-semibold text-[#0B192C] font-mono uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#64748B]">
                <Lock className="w-4 h-4" aria-hidden="true" />
              </span>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-4 py-2 text-sm bg-[#F8F9FA] border border-[rgba(11,25,44,0.12)] rounded-[4px] focus:outline-none focus:border-[#1E515A] focus:ring-1 focus:ring-[#1E515A] transition-all"
              />
            </div>
          </div>

          {/* Submit Action */}
          <Button type="submit" disabled={isLoading} variant="primary" className="w-full mt-4 h-10">
            {isLoading ? "Signing In..." : "Sign In"}
          </Button>
        </form>
      </div>
    </div>
  )
}
