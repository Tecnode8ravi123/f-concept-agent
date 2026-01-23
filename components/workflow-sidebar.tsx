"use client"

import { cn } from "@/lib/utils"
import { Check, Lock, Loader2, RefreshCcw } from "lucide-react"
import type { WorkflowStage, ThinkingProcess } from "@/lib/types"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { ThinkingStepsViewer } from "@/components/thinking-steps-viewer"

interface WorkflowSidebarProps {
  stages: WorkflowStage[]
  currentStage: number
  onStageChange: (stage: number) => void
  isLoading?: boolean
  progress?: number
  onRestart?: () => void
  thinkingProcess?: ThinkingProcess | null
  showThinking?: boolean
}

export function WorkflowSidebar({
  stages,
  currentStage,
  onStageChange,
  isLoading,
  progress = 0,
  onRestart,
  thinkingProcess,
  showThinking,
}: WorkflowSidebarProps) {
  const visibleStages = stages.filter((stage) => stage.id !== 8)

  return (
    <div className="w-70 border-r border-border bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 flex flex-col h-full">
      <div className="p-4 border-b border-border bg-gradient-to-r from-gray-700 via-slate-700 to-gray-800 shadow-lg">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-gray-50">
            <span>Overall Progress</span>
            <span className="font-semibold">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-1.5 bg-gray-500/30" />
        </div>
        {progress === 100 && onRestart && (
          <Button
            onClick={onRestart}
            variant="outline"
            size="sm"
            className="w-full mt-3 bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white backdrop-blur-sm"
          >
            <RefreshCcw className="w-3.5 h-3.5 mr-2" />
            Start New Project
          </Button>
        )}
      </div>

      {showThinking && thinkingProcess ? (
        <div className="p-4 overflow-auto flex-1">
          <ThinkingStepsViewer thinkingProcess={thinkingProcess} compact />
        </div>
      ) : (
        <div className="p-5 overflow-auto flex-1">
          <h2 className="text-xs font-bold text-slate-500 mb-4 tracking-wider">WORKFLOW STAGES</h2>
          <nav className="space-y-1.5">
            {stages.map((stage) => (
              <button
                key={stage.id}
                onClick={() => onStageChange(stage.id)}
                disabled={!stage.unlocked}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left",
                  !stage.unlocked && "opacity-50 cursor-not-allowed",
                  currentStage === stage.id && stage.unlocked
                    ? "bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-gray-100 shadow-sm"
                    : stage.unlocked
                      ? "text-foreground hover:bg-muted hover:shadow-sm"
                      : "text-muted-foreground",
                )}
              >
                <div
                  className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all",
                    stage.status === "completed"
                      ? "bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-md"
                      : currentStage === stage.id && stage.unlocked
                        ? "bg-gradient-to-br from-gray-600 to-gray-700 text-white shadow-md"
                        : !stage.unlocked
                          ? "bg-muted-foreground/20 text-muted-foreground"
                          : "bg-muted text-muted-foreground",
                  )}
                >
                  {!stage.unlocked ? (
                    <Lock className="w-3 h-3" />
                  ) : stage.status === "completed" ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    stage.id
                  )}
                </div>
                <span className="flex-1 leading-tight">{stage.name}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      <div className="mt-auto p-4 border-t border-border bg-gradient-to-r from-gray-50/50 to-slate-50/50 dark:from-slate-900/50 dark:to-gray-950/50">
        <div className="bg-gradient-to-br from-gray-50 to-slate-100 dark:from-slate-800 dark:to-gray-900/50 rounded-xl p-3 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center text-white text-xs font-semibold shrink-0 shadow-md">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "AI"}
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed pt-0.5">
              {isLoading
                ? "Processing with backend..."
                : stages.find((s) => s.id === currentStage)?.status === "completed"
                  ? "Stage completed! Click next to continue."
                  : "Complete this stage to unlock the next one."}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
