"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Circle,
  Zap,
  RotateCcw,
  Eye,
  AlertCircle,
  ChevronLeft,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import type { WorkflowStage, ThinkingProcess } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useStageHistory } from "@/hooks/use-stage-history"

interface WorkflowSidebarProps {
  stages: WorkflowStage[]
  currentStage: number
  onStageChange: (stageId: number) => void
  isLoading: boolean
  progress: number
  onRestart: () => void
  thinkingProcess: ThinkingProcess | null
  showThinking: boolean
  onViewResponse?: (stageId: number) => void
}

export function WorkflowSidebar({
  stages,
  currentStage,
  onStageChange,
  isLoading,
  progress,
  onRestart,
  thinkingProcess,
  showThinking,
  onViewResponse,
}: WorkflowSidebarProps) {
  const [expandedStages, setExpandedStages] = useState<number[]>([currentStage])
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isHovering, setIsHovering] = useState(false)
  const { getStageResponse } = useStageHistory()

  const toggleExpanded = (stageId: number) => {
    setExpandedStages((prev) =>
      prev.includes(stageId) ? prev.filter((id) => id !== stageId) : [...prev, stageId]
    )
  }

  const getStageStatus = (stage: WorkflowStage) => {
    if (stage.status === "completed") return "completed"
    if (stage.status === "in-progress") return "active"
    return "pending"
  }

  return (
    <div className={cn(
      "border-r border-gray-200 bg-white flex flex-col overflow-hidden transition-all duration-300 relative",
      isCollapsed ? "w-16" : "w-80"
    )}>
      {/* Enhanced Interactive Collapse Button */}
      <motion.button
        onClick={() => setIsCollapsed(!isCollapsed)}
        onHoverStart={() => setIsHovering(true)}
        onHoverEnd={() => setIsHovering(false)}
        className="absolute top-1/2 -right-4 transform -translate-y-1/2 z-10 group"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {/* Animated Background */}
        <motion.div
          className="w-8 h-16 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-r-lg shadow-lg flex items-center justify-center relative overflow-hidden"
          animate={{
            boxShadow: isHovering 
              ? "0 10px 25px -5px rgba(139, 92, 246, 0.5), 0 8px 10px -6px rgba(139, 92, 246, 0.5)"
              : "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)"
          }}
          transition={{ duration: 0.2 }}
        >
          {/* Shimmer Effect on Hover */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0"
            animate={{
              opacity: isHovering ? [0, 0.3, 0] : 0,
              x: isHovering ? [-100, 100] : -100,
            }}
            transition={{
              duration: 0.6,
              repeat: isHovering ? Infinity : 0,
              repeatDelay: 0.5,
            }}
          />

          {/* Pulsing Ring on Hover */}
          <AnimatePresence>
            {isHovering && (
              <motion.div
                className="absolute inset-0 border-2 border-white rounded-r-lg"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: [0.5, 0], scale: [0.8, 1.2] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            )}
          </AnimatePresence>

          {/* Icon with Enhanced Animation */}
          <motion.div
            animate={{
              rotate: isCollapsed ? 180 : 0,
              x: isHovering ? (isCollapsed ? 2 : -2) : 0,
            }}
            transition={{ 
              type: "spring", 
              stiffness: 200, 
              damping: 20 
            }}
          >
            <ChevronLeft className="w-5 h-5 text-white relative z-10" />
          </motion.div>

          {/* Tooltip */}
          <AnimatePresence>
            {isHovering && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: -8 }}
                exit={{ opacity: 0, x: -10 }}
                className={cn(
                  "absolute right-full mr-2 top-1/2 -translate-y-1/2 whitespace-nowrap",
                  "px-2 py-1 rounded text-xs font-medium text-white bg-gray-900 shadow-lg"
                )}
              >
                {isCollapsed ? "Expand" : "Collapse"}
                {/* Tooltip Arrow */}
                <div className="absolute right-[-4px] top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-4 border-l-gray-900" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Click Ripple Effect */}
        <motion.div
          className="absolute inset-0 bg-white rounded-r-lg"
          initial={{ scale: 0, opacity: 0.5 }}
          animate={{ scale: 0, opacity: 0 }}
          key={`ripple-${isCollapsed}`}
          transition={{ duration: 0.4 }}
        />
      </motion.button>

      {!isCollapsed ? (
        <>
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Workflow</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={onRestart}
                className="gap-2 bg-transparent"
                disabled={isLoading}
              >
                <RotateCcw className="w-4 h-4" />
                Restart
              </Button>
            </div>

            {/* Progress */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-gray-600">Progress</span>
                <span className="text-xs font-bold text-purple-700">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </div>

          {/* Stages List */}
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-2">
              {stages.map((stage) => {
                const status = getStageStatus(stage)
                const isActive = stage.id === currentStage
                const isCompleted = stage.status === "completed"
                const isExpanded = expandedStages.includes(stage.id)
                const hasResponse = getStageResponse(stage.id)

                // Completed stage with response: click opens response viewer; otherwise click goes to stage
                const handleCardClick = () => {
                  if (!stage.unlocked) return
                  if (isCompleted && hasResponse) {
                    onViewResponse?.(stage.id)
                  } else {
                    onStageChange(stage.id)
                  }
                }

                return (
                  <motion.div
                    key={stage.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <Card
                      className={cn(
                        "p-3 cursor-pointer transition-all duration-200 group",
                        isActive
                          ? "bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-300 shadow-md"
                          : isCompleted
                            ? "bg-green-50 border-green-200 hover:border-green-300"
                            : "bg-gray-50 border-gray-200 hover:border-gray-300",
                        !stage.unlocked && "opacity-50 cursor-not-allowed"
                      )}
                      onClick={handleCardClick}
                      title={isCompleted && hasResponse ? "Click to view completed response" : undefined}
                    >
                      <div className="flex items-center gap-3">
                        {/* Status Icon */}
                        <div
                          className={cn(
                            "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-semibold",
                            isActive
                              ? "bg-purple-600 text-white animate-pulse"
                              : isCompleted
                                ? "bg-green-600 text-white"
                                : "bg-gray-300 text-white"
                          )}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : isActive ? (
                            <Zap className="w-5 h-5" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </div>

                        {/* Stage Info */}
                        <div className="flex-1 min-w-0">
                          <h3
                            className={cn(
                              "font-semibold text-sm truncate",
                              isActive ? "text-purple-900" : isCompleted ? "text-green-900" : "text-gray-700"
                            )}
                          >
                            {stage.name}
                          </h3>
                          {hasResponse && (
                            <p className="text-xs text-gray-500 mt-0.5">Response saved</p>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {hasResponse && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0"
                              onClick={(e) => {
                                e.stopPropagation()
                                onViewResponse?.(stage.id)
                              }}
                              title="View response"
                            >
                              <Eye className="w-4 h-4 text-purple-600" />
                            </Button>
                          )}

                          {stage.status !== "pending" && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                toggleExpanded(stage.id)
                              }}
                              className={cn(
                                "p-1 rounded transition-transform",
                                isExpanded ? "rotate-0" : "-rotate-90"
                              )}
                            >
                              <ChevronDown className="w-4 h-4 text-gray-600" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Details when expanded */}
                      <AnimatePresence>
                        {isExpanded && stage.status !== "pending" && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-2 pt-2 border-t border-gray-200"
                          >
                            <div className="text-xs text-gray-600 space-y-1">
                              <p>
                                <span className="font-semibold">Status:</span>{" "}
                                {stage.status === "completed" ? "✓ Completed" : "⏳ In Progress"}
                              </p>
                              {isCompleted && (
                                <p>
                                  <span className="font-semibold">Unlocked:</span> Yes
                                </p>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </Card>
                  </motion.div>
                )
              })}
            </div>
          </ScrollArea>

          {/* Thinking Process - if showing */}
          {showThinking && thinkingProcess && (
            <div className="p-4 border-t border-gray-200 bg-gradient-to-br from-blue-50 to-indigo-50">
              <div className="text-xs font-medium text-blue-900 mb-2">Thinking Process</div>
              <div className="text-xs text-blue-800 bg-blue-100 rounded p-2">
                {thinkingProcess.message}
              </div>
            </div>
          )}
        </>
      ) : (
        // Collapsed view
        <div className="flex-1 flex flex-col items-center py-6 gap-4">
          {/* Circular Progress */}
          <div className="relative w-14 h-14 mb-2">
            <svg className="w-14 h-14 transform -rotate-90">
              <circle
                cx="28"
                cy="28"
                r="24"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                className="text-gray-200"
              />
              <circle
                cx="28"
                cy="28"
                r="24"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 24}`}
                strokeDashoffset={`${2 * Math.PI * 24 * (1 - progress / 100)}`}
                className="text-purple-600 transition-all duration-300"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-bold text-purple-700">{Math.round(progress)}%</span>
            </div>
          </div>

          {/* Stage Icons */}
          {stages.map((stage) => {
            const isActive = stage.id === currentStage
            const isCompleted = stage.status === "completed"
            
            return (
              <div
                key={stage.id}
                onClick={() => stage.unlocked && onStageChange(stage.id)}
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all hover:scale-110",
                  isActive
                    ? "bg-purple-600 text-white animate-pulse shadow-lg"
                    : isCompleted
                      ? "bg-green-600 text-white shadow-md"
                      : "bg-gray-300 text-white",
                  !stage.unlocked && "opacity-50 cursor-not-allowed hover:scale-100"
                )}
                title={stage.name}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : isActive ? (
                  <Zap className="w-5 h-5" />
                ) : (
                  <Circle className="w-5 h-5" />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}