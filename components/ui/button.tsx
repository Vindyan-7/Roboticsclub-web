import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg'
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none rounded-[4px] border",
          // Focus visible settings
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E515A] focus-visible:ring-offset-2",
          // Variant styling
          {
            "bg-[#D97706] hover:bg-[#B45309] text-white border-transparent": variant === 'primary',
            "bg-transparent border-[#1E515A] text-[#1E515A] hover:bg-[rgba(30,81,90,0.05)]": variant === 'secondary',
            "bg-transparent border-transparent text-[#1E293B] hover:bg-black/5": variant === 'ghost',
            "bg-transparent border-[rgba(11,25,44,0.15)] text-[#1E293B] hover:bg-black/5": variant === 'outline',
          },
          // Size styling (standardized heights)
          {
            "px-3 py-1.5 text-xs h-8": size === 'sm',
            "px-4 py-2 text-sm h-10": size === 'md',
            "px-6 py-3 text-base h-12": size === 'lg',
          },
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"
