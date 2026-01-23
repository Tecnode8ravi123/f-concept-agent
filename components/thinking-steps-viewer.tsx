"use client"

import { useEffect, useState, useCallback } from "react"
import { ChevronDown, ChevronRight, Check, Loader2 } from "lucide-react"
import type { ThinkingStep, ThinkingSubstep } from "@/lib/types"
import { API_ENDPOINTS } from "@/lib/config"

interface ThinkingStepsViewerProps {
  projectId?: string
  stageId?: number
  stageName?: string
  onComplete?: () => void
  compact?: boolean
  demoMode?: boolean
}

export function ThinkingStepsViewer({
  projectId,
  stageId,
  stageName = "Processing",
  onComplete,
  compact = false,
  demoMode = false,
}: ThinkingStepsViewerProps) {
  const [steps, setSteps] = useState<ThinkingStep[]>([])
  const [manualExpandedSteps, setManualExpandedSteps] = useState<Set<string>>(new Set())
  const [activeStepId, setActiveStepId] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isComplete, setIsComplete] = useState(false)

  const addStep = useCallback((step: ThinkingStep) => {
    setActiveStepId(step.id)
    setSteps((prev) => [
      ...prev,
      {
        ...step,
        substeps: [],
        status: "in-progress",
      },
    ])
  }, [])

  const addSubstep = useCallback((stepId: string, substep: ThinkingSubstep) => {
    setSteps((prev) =>
      prev.map((step) => {
        if (step.id === stepId) {
          return {
            ...step,
            substeps: [
              ...step.substeps,
              {
                ...substep,
                status: "in-progress",
              },
            ],
          }
        }
        return step
      }),
    )
  }, [])

  const completeSubstep = useCallback((stepId: string, substepId: string) => {
    setSteps((prev) =>
      prev.map((step) => {
        if (step.id === stepId) {
          return {
            ...step,
            substeps: step.substeps.map((sub) =>
              sub.id === substepId ? { ...sub, status: "completed" as const } : sub,
            ),
          }
        }
        return step
      }),
    )
  }, [])

  const completeStep = useCallback((stepId: string) => {
    setSteps((prev) =>
      prev.map((step) => {
        if (step.id === stepId) {
          return {
            ...step,
            status: "completed" as const,
          }
        }
        return step
      }),
    )
    setActiveStepId(null)
  }, [])

  useEffect(() => {
    if (!demoMode) return

    setIsConnected(true)

    // Simulate backend sending steps and substeps one by one
    const simulateThinking = async () => {
      // Demo data - in production this comes from backend
      const demoSteps = [
        {
          id: "step-1",
          title: "Analyzing Requirements",
          substeps: [
            { id: "sub-1-1", description: "Parsing input parameters" },
            { id: "sub-1-2", description: "Validating constraints" },
            { id: "sub-1-3", description: "Identifying dependencies" },
          ],
        },
        {
          id: "step-2",
          title: "Processing Data",
          substeps: [
            { id: "sub-2-1", description: "Loading data sources" },
            { id: "sub-2-2", description: "Applying transformations" },
            { id: "sub-2-3", description: "Validating output format" },
            { id: "sub-2-4", description: "Caching results" },
          ],
        },
        {
          id: "step-3",
          title: "Generating Response",
          substeps: [
            { id: "sub-3-1", description: "Building response structure" },
            { id: "sub-3-2", description: "Formatting content" },
          ],
        },
      ]

      for (const step of demoSteps) {
        // Backend sends step
        addStep({ id: step.id, title: step.title, substeps: [], status: "pending" })
        await new Promise((r) => setTimeout(r, 400))

        // Backend sends substeps one by one
        for (const substep of step.substeps) {
          addSubstep(step.id, { id: substep.id, description: substep.description, status: "pending" })
          await new Promise((r) => setTimeout(r, 300))
          completeSubstep(step.id, substep.id)
          await new Promise((r) => setTimeout(r, 200))
        }

        // Step complete
        completeStep(step.id)
        await new Promise((r) => setTimeout(r, 300))
      }

      setIsComplete(true)
      if (onComplete) {
        setTimeout(onComplete, 500)
      }
    }

    simulateThinking()
  }, [demoMode, addStep, addSubstep, completeSubstep, completeStep, onComplete])

  useEffect(() => {
    if (demoMode || !projectId || !stageId) return

    const eventSource = new EventSource(API_ENDPOINTS.THINKING_STREAM(projectId, stageId))

    eventSource.onopen = () => {
      setIsConnected(true)
    }

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data)

      switch (data.type) {
        case "new_step":
          addStep(data.step)
          break
        case "new_substep":
          addSubstep(data.stepId, data.substep)
          break
        case "substep_complete":
          completeSubstep(data.stepId, data.substepId)
          break
        case "step_complete":
          completeStep(data.stepId)
          break
        case "process_complete":
          setIsComplete(true)
          setActiveStepId(null)
          if (onComplete) {
            setTimeout(onComplete, 500)
          }
          break
      }
    }

    eventSource.onerror = () => {
      setIsConnected(false)
      eventSource.close()
    }

    return () => {
      eventSource.close()
    }
  }, [demoMode, projectId, stageId, onComplete, addStep, addSubstep, completeSubstep, completeStep])

  const toggleStepExpansion = (stepId: string) => {
    setManualExpandedSteps((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(stepId)) {
        newSet.delete(stepId)
      } else {
        newSet.add(stepId)
      }
      return newSet
    })
  }

  const isStepExpanded = (step: ThinkingStep) => {
    if (step.id === activeStepId) return true
    if (manualExpandedSteps.has(step.id)) return true
    return false
  }

  const completedStepsCount = steps.filter((s) => s.status === "completed").length
  const totalSteps = steps.length

  return (
    <div className={compact ? "" : "bg-gray-50 rounded-lg border border-gray-200 p-4"}>
      {/* Header */}
      <div className={`flex items-center gap-2 mb-3 ${compact ? "" : "pb-3 border-b border-gray-200"}`}>
        <div
          className={`${compact ? "w-6 h-6" : "w-8 h-8"} rounded-full bg-gradient-to-br from-gray-500 to-gray-700 flex items-center justify-center text-white text-[10px] font-semibold shrink-0 ${!isComplete ? "animate-pulse" : ""}`}
        >
          AI
        </div>
        <h3 className={`${compact ? "text-xs" : "text-sm"} font-semibold text-gray-800`}>{stageName}</h3>
        {!isConnected && steps.length === 0 && <span className="text-[10px] text-gray-400 ml-auto">Connecting...</span>}
      </div>

      {/* Steps List */}
      <div className="space-y-1">
        {steps.length === 0 ? (
          <div className="flex items-center py-3">
            <Loader2 className="w-4 h-4 text-gray-400 animate-spin mr-2" />
            <span className="text-xs text-gray-500">Waiting for backend...</span>
          </div>
        ) : (
          steps.map((step) => {
            const expanded = isStepExpanded(step)
            const hasSubsteps = step.substeps.length > 0
            const completedSubsteps = step.substeps.filter((s) => s.status === "completed").length

            return (
              <div key={step.id} className="relative animate-fade-in">
                {/* Step Header - Clickable to expand/collapse */}
                <button
                  onClick={() => toggleStepExpansion(step.id)}
                  className={`w-full flex items-center gap-2 py-2 px-2 text-left rounded transition-all cursor-pointer
                    ${expanded ? "bg-gray-100" : "hover:bg-gray-50"}
                    ${compact ? "text-[11px]" : "text-xs"}`}
                >
                  {/* Chevron Icon */}
                  <div className="shrink-0 w-4">
                    {hasSubsteps &&
                      (expanded ? (
                        <ChevronDown className={`${compact ? "w-3 h-3" : "w-4 h-4"} text-gray-500`} />
                      ) : (
                        <ChevronRight className={`${compact ? "w-3 h-3" : "w-4 h-4"} text-gray-500`} />
                      ))}
                  </div>

                  {/* Status Icon */}
                  <div className="shrink-0">
                    {step.status === "completed" ? (
                      <div
                        className={`${compact ? "w-4 h-4" : "w-5 h-5"} rounded-full bg-green-500 flex items-center justify-center`}
                      >
                        <Check className={`${compact ? "w-2.5 h-2.5" : "w-3 h-3"} text-white`} />
                      </div>
                    ) : step.status === "in-progress" ? (
                      <div
                        className={`${compact ? "w-4 h-4" : "w-5 h-5"} rounded-full bg-gray-600 flex items-center justify-center`}
                      >
                        <Loader2 className={`${compact ? "w-2.5 h-2.5" : "w-3 h-3"} text-white animate-spin`} />
                      </div>
                    ) : (
                      <div
                        className={`${compact ? "w-4 h-4" : "w-5 h-5"} rounded-full border-2 border-gray-300 bg-white`}
                      />
                    )}
                  </div>

                  {/* Step Title */}
                  <span
                    className={`flex-1 font-medium ${
                      step.status === "in-progress"
                        ? "text-gray-900"
                        : step.status === "completed"
                          ? "text-gray-700"
                          : "text-gray-400"
                    }`}
                  >
                    {step.title}
                  </span>

                  {/* Substep Count Badge when collapsed */}
                  {hasSubsteps && !expanded && (
                    <span
                      className={`${compact ? "text-[9px]" : "text-[10px]"} text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded-full`}
                    >
                      {completedSubsteps}/{step.substeps.length}
                    </span>
                  )}
                </button>

                {/* Substeps - Show when expanded */}
                {expanded && hasSubsteps && (
                  <div
                    className={`ml-6 pl-4 border-l-2 ${step.id === activeStepId ? "border-gray-400" : "border-gray-200"} space-y-0.5 pb-2 mt-1`}
                  >
                    {step.substeps.map((substep, idx) => (
                      <div
                        key={substep.id}
                        className={`flex items-center gap-2 py-1.5 px-2 rounded ${compact ? "text-[10px]" : "text-xs"} animate-fade-in bg-white/50`}
                        style={{ animationDelay: `${idx * 50}ms` }}
                      >
                        {/* Substep Status Icon */}
                        <div className="shrink-0">
                          {substep.status === "completed" ? (
                            <div
                              className={`${compact ? "w-3 h-3" : "w-3.5 h-3.5"} rounded-full bg-green-400 flex items-center justify-center`}
                            >
                              <Check className={`${compact ? "w-1.5 h-1.5" : "w-2 h-2"} text-white`} />
                            </div>
                          ) : substep.status === "in-progress" ? (
                            <div
                              className={`${compact ? "w-3 h-3" : "w-3.5 h-3.5"} rounded-full border-2 border-gray-500 border-t-transparent animate-spin`}
                            />
                          ) : (
                            <div
                              className={`${compact ? "w-3 h-3" : "w-3.5 h-3.5"} rounded-full border border-gray-300`}
                            />
                          )}
                        </div>

                        {/* Substep Description */}
                        <span
                          className={`${
                            substep.status === "in-progress"
                              ? "text-gray-800"
                              : substep.status === "completed"
                                ? "text-gray-600"
                                : "text-gray-400"
                          }`}
                        >
                          {substep.description}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Progress Bar */}
      {steps.length > 0 && (
        <div className={`${compact ? "mt-2 pt-2" : "mt-3 pt-3"} border-t border-gray-200`}>
          <div className={`${compact ? "h-1" : "h-1.5"} bg-gray-200 rounded-full overflow-hidden`}>
            <div
              className="h-full bg-gradient-to-r from-gray-500 to-gray-700 transition-all duration-500"
              style={{
                width: totalSteps > 0 ? `${(completedStepsCount / totalSteps) * 100}%` : "0%",
              }}
            />
          </div>
          <div className={`flex justify-between ${compact ? "text-[9px]" : "text-[10px]"} text-gray-500 mt-1`}>
            <span>
              {completedStepsCount}/{totalSteps} steps
            </span>
            <span>{totalSteps > 0 ? Math.round((completedStepsCount / totalSteps) * 100) : 0}%</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default ThinkingStepsViewer
