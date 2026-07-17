import * as React from "react"
import { cn } from "@/lib/utils"

export interface SectionHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  tagline?: string
  title: string
  description?: string
  align?: 'left' | 'center'
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  className,
  tagline,
  title,
  description,
  align = 'center',
  ...props
}) => {
  return (
    <div
      className={cn(
        "flex flex-col mb-10 md:mb-14",
        {
          "items-center text-center": align === 'center',
          "items-start text-left": align === 'left',
        },
        className
      )}
      {...props}
    >
      {tagline && (
        <span className="font-mono text-[10px] sm:text-xs uppercase tracking-widest text-[#1E515A] font-semibold mb-2.5">
          {tagline}
        </span>
      )}
      <h2 className="text-2xl md:text-3xl font-bold font-display text-[#0B192C] tracking-tight">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-sm md:text-base text-[#64748B] max-w-2xl font-body leading-relaxed">
          {description}
        </p>
      )}
    </div>
  )
}
