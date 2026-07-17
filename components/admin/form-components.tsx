import * as React from "react"
import { cn } from "@/lib/utils"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export const Input: React.FC<InputProps> = ({ label, className, id, ...props }) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={id} className="text-xs font-semibold text-[#0B192C] font-mono uppercase tracking-wider">
        {label}
      </label>
      <input
        id={id}
        className={cn(
          "w-full px-3 py-2 text-sm bg-[#F8F9FA] border border-[rgba(11,25,44,0.12)] rounded-[4px] focus:outline-none focus:border-[#1E515A] focus:ring-1 focus:ring-[#1E515A] transition-all",
          className
        )}
        {...props}
      />
    </div>
  )
}

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
}

export const TextArea: React.FC<TextAreaProps> = ({ label, className, id, ...props }) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={id} className="text-xs font-semibold text-[#0B192C] font-mono uppercase tracking-wider">
        {label}
      </label>
      <textarea
        id={id}
        rows={3}
        className={cn(
          "w-full px-3 py-2 text-sm bg-[#F8F9FA] border border-[rgba(11,25,44,0.12)] rounded-[4px] focus:outline-none focus:border-[#1E515A] focus:ring-1 focus:ring-[#1E515A] transition-all resize-y",
          className
        )}
        {...props}
      />
    </div>
  )
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  options: Array<{ value: string; label: string }>
}

export const Select: React.FC<SelectProps> = ({ label, options, className, id, ...props }) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={id} className="text-xs font-semibold text-[#0B192C] font-mono uppercase tracking-wider">
        {label}
      </label>
      <select
        id={id}
        className={cn(
          "w-full px-3 py-2 text-sm bg-[#F8F9FA] border border-[rgba(11,25,44,0.12)] rounded-[4px] focus:outline-none focus:border-[#1E515A] focus:ring-1 focus:ring-[#1E515A] transition-all",
          className
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}
