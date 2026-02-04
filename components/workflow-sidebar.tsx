"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Check, Lock, Loader2, RefreshCcw, ChevronLeft, ChevronRight } from "lucide-react"
import type { WorkflowStage, ThinkingProcess } from "@/lib/types"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { ThinkingStepsViewer } from "@/components/thinking-steps-viewer"
import { motion } from "framer-motion"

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
  const [isCollapsed, setIsCollapsed] = useState(false)
  const visibleStages = stages.filter((stage) => stage.id !== 8)
  const currentStageData = stages.find((s) => s.id === currentStage)

  // ✅ Don't show loading for Stage 6 (Refinement) - it's instant from Stage 4
  const shouldShowLoading = isLoading && currentStage !== 6

  // ✅ COLLAPSED SIDEBAR - Vertical Progress Indicator
  if (isCollapsed) {
    return (
      <motion.div
        initial={{ width: 280 }}
        animate={{ width: 80 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="border-r border-border bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 flex flex-col h-full relative overflow-hidden"
      >
        {/* Vertical Progress Container */}
        <div className="flex-1 flex flex-col items-center justify-center py-8 px-4">
          {/* Progress Circle */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="relative mb-6"
          >
            <svg className="w-16 h-16 transform -rotate-90">
              {/* Background circle */}
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                className="text-gray-200 dark:text-gray-700"
              />
              {/* Progress circle */}
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 28}`}
                strokeDashoffset={`${2 * Math.PI * 28 * (1 - progress / 100)}`}
                className="text-blue-600 dark:text-blue-400 transition-all duration-500"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                {Math.round(progress)}%
              </span>
            </div>
          </motion.div>

          {/* ✅ TOGGLE BUTTON - Near Progress */}
          <Button
            onClick={() => setIsCollapsed(false)}
            size="sm"
            variant="ghost"
            className="h-9 w-9 p-0 mb-6 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-full border-2 border-blue-200 dark:border-blue-800 bg-white dark:bg-gray-800 shadow-md hover:shadow-lg transition-all"
          >
            <ChevronRight className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </Button>

          {/* Vertical Stage Indicators */}
          <div className="flex flex-col items-center gap-3 relative">
            {/* Connecting Line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 -z-10" />

            {visibleStages.map((stage, index) => (
              <motion.button
                key={stage.id}
                onClick={() => stage.unlocked && onStageChange(stage.id)}
                disabled={!stage.unlocked}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 * index }}
                className={cn(
                  "relative group",
                  !stage.unlocked && "cursor-not-allowed"
                )}
              >
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold transition-all relative z-10",
                    stage.status === "completed"
                      ? "bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30"
                      : currentStage === stage.id && stage.unlocked
                        ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/40 scale-110 ring-4 ring-blue-100 dark:ring-blue-900"
                        : !stage.unlocked
                          ? "bg-gray-200 dark:bg-gray-700 text-gray-400"
                          : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-2 border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500",
                  )}
                >
                  {!stage.unlocked ? (
                    <Lock className="w-4 h-4" />
                  ) : stage.status === "completed" ? (
                    <Check className="w-5 h-5" />
                  ) : shouldShowLoading && currentStage === stage.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    stage.id
                  )}
                </div>

                {/* Tooltip on hover */}
                <div className="absolute left-12 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <div className="bg-gray-900 dark:bg-gray-700 text-white text-xs px-2 py-1 rounded whitespace-nowrap shadow-lg">
                    {stage.name}
                  </div>
                </div>
              </motion.button>
            ))}
          </div>

          {/* Current Stage Label */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-6 text-center"
          >
            <div className="text-[10px] text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
              Current
            </div>
            <div className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Stage {currentStage}
            </div>
          </motion.div>
        </div>

        {/* Loading Indicator at Bottom - Only show when actually loading */}
        {shouldShowLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-3 border-t border-border"
          >
            <div className="flex items-center justify-center">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
            </div>
          </motion.div>
        )}
      </motion.div>
    )
  }

  // ✅ EXPANDED SIDEBAR - Full View
  return (
    <motion.div
      initial={{ width: 80 }}
      animate={{ width: 280 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="w-70 border-r border-border bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 flex flex-col h-full relative"
    >
      {/* Header with Progress */}
      <div className="p-4 border-b border-border bg-gradient-to-r from-gray-700 via-slate-700 to-gray-800 shadow-lg">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-gray-50">
            <span>Overall Progress</span>
            <span className="font-semibold">{Math.round(progress)}%</span>
          </div>
          <div className="flex items-center gap-2">
            <Progress value={progress} className="h-1.5 bg-gray-500/30 flex-1" />
            
            {/* ✅ TOGGLE BUTTON - Next to Progress Bar */}
            <Button
              onClick={() => setIsCollapsed(true)}
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0 hover:bg-white/20 rounded-full shrink-0"
            >
              <ChevronLeft className="w-4 h-4 text-white" />
            </Button>
          </div>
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

      {/* Thinking Process or Stages */}
      {showThinking && thinkingProcess ? (
        <div className="p-4 overflow-auto flex-1">
          <ThinkingStepsViewer thinkingProcess={thinkingProcess} compact />
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="p-5 overflow-auto flex-1"
        >
          <h2 className="text-xs font-bold text-slate-500 mb-4 tracking-wider">WORKFLOW STAGES</h2>
          <nav className="space-y-1.5">
            {stages.map((stage, index) => (
              <motion.button
                key={stage.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * index }}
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
              </motion.button>
            ))}
          </nav>
        </motion.div>
      )}

      {/* Footer Status */}
      <div className="mt-auto p-4 border-t border-border bg-gradient-to-r from-gray-50/50 to-slate-50/50 dark:from-slate-900/50 dark:to-gray-950/50">
        <div className="bg-gradient-to-br from-gray-50 to-slate-100 dark:from-slate-800 dark:to-gray-900/50 rounded-xl p-3 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center text-white text-xs font-semibold shrink-0 shadow-md">
              {shouldShowLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "AI"}
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed pt-0.5">
              {shouldShowLoading
                ? "Processing with backend..."
                : currentStage === 6
                  ? "Provide feedback to refine your selected concept."
                  : stages.find((s) => s.id === currentStage)?.status === "completed"
                    ? "Stage completed! Click next to continue."
                    : "Complete this stage to unlock the next one."}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}