import * as React from "react"
import { CheckSquare } from "lucide-react"
import { getTasks } from "@/lib/services"

export default async function MemberPortalTasksPage() {
  const tasks = await getTasks()

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="font-display font-bold text-2xl md:text-3xl text-[#0B192C]">
          Tasks Backlog
        </h1>
        <p className="mt-1.5 text-sm text-[#64748B] font-body leading-relaxed">
          Inspect open development targets, point awards, and difficulty tiers. Report completion to a club admin to claim points.
        </p>
      </div>

      {/* Task List */}
      <div className="bg-white rounded-[4px] border border-[rgba(11,25,44,0.08)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto w-full">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[rgba(11,25,44,0.08)] bg-slate-50 font-mono text-[10px] text-[#64748B] uppercase tracking-wider">
                <th className="py-3 px-6">Task</th>
                <th className="py-3 px-6">Category</th>
                <th className="py-3 px-6">Difficulty</th>
                <th className="py-3 px-6 text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(11,25,44,0.05)]">
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-xs text-[#64748B]">
                    No open tasks found in the database.
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6">
                      <span className="font-semibold text-[#0B192C] flex items-center gap-2">
                        <CheckSquare className="w-4 h-4 text-[#1E515A]" />
                        {task.title}
                      </span>
                      <span className="block text-xs text-[#64748B] mt-0.5 max-w-xl">
                        {task.description}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-[#1E293B]">
                      {task.category || "General"}
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-[9px] uppercase font-mono tracking-wider font-bold px-2 py-0.5 rounded-[2px] bg-slate-100 border text-slate-700">
                        {task.difficulty || "Medium"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right font-mono font-bold text-teal-600">
                      +{task.points} pts
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
