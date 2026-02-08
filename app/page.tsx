"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import { WorkflowSidebar } from "@/components/workflow-sidebar"
import { Navbar } from "@/components/navbar"
import { ThinkingLoader } from "@/components/thinking-loader"
import { Stage1InitialRequirements as Stage1 } from "@/components/stages/stage-1"
import Stage2 from "@/components/stages/stage-2"
import Stage3 from "@/components/stages/stage-3"
import Stage4 from "@/components/stages/stage-4"
import { Stage6Refinement as Stage6 } from "@/components/stages/stage-6"
import Stage7 from "@/components/stages/stage-7"
import { Stage8CompletionDashboard as Stage8 } from "@/components/stages/stage-8"
import { WelcomeScreen } from "@/components/welcome-screen"
import { StageResponsePanel } from "@/components/ui/stage-response-panel"
import type { WorkflowStage, ThinkingProcess } from "@/lib/types"
import { useWebSocket } from "@/hooks/use-websocket"
import { useStageHistory } from "@/hooks/use-stage-history"

const CustomCursor = dynamic(
  () => import("@/components/custom-cursor").then((mod) => ({ default: mod.CustomCursor })),
  { ssr: false }
)

export default function Home() {
  const [workflowStarted, setWorkflowStarted] = useState(false)
  const [projectId, setProjectId] = useState<string | null>(null)
  const [currentStage, setCurrentStage] = useState(1)
  const [stages, setStages] = useState<WorkflowStage[]>([])
  const [progress, setProgress] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [thinkingProcess, setThinkingProcess] = useState<ThinkingProcess | null>(null)
  const [showThinking, setShowThinking] = useState(false)
  const [userInput, setUserInput] = useState("")
  const [selectedConceptIndex, setSelectedConceptIndex] = useState<number | null>(null)
  
  // ✅ Stage history – viewing saved response on right side (same interface as submit)
  const { saveStageResponse, getStageResponse } = useStageHistory()
  const [viewingResponseForStage, setViewingResponseForStage] = useState<number | null>(null)

  // ✅ Stage 7 → 8: Only transition when user has clicked "Complete & Generate BOM Report"
  const [userRequestedBomGeneration, setUserRequestedBomGeneration] = useState(false)

  const {
    isConnected,
    agentState,
    thinkingSteps,
    currentStatus,
    currentStage: wsCurrentStage,
    connect,
    startWorkflow,
    disconnect,
    selectConceptWithFeedback,
    submitClarificationAnswers,
    submitImageFeedback,
    requestBomGeneration,
  } = useWebSocket()

  // ✅ Select concept - instant UI, then notify backend (feedback optional)
  const handleSelectConcept = (conceptIndex: number, feedback?: string) => {
    console.log('[Page] ✓ Concept selected:', conceptIndex)

    setSelectedConceptIndex(conceptIndex)
    setIsLoading(false)
    setShowThinking(false)

    setStages(prev => {
      const updated = [...prev]
      const stage4 = updated.find(s => s.id === 4)
      if (stage4) stage4.status = "completed"

      if (!updated.find(s => s.id === 6)) {
        updated.push({
          id: 6,
          name: "Refinement & Feedback",
          status: "in-progress",
          unlocked: true,
        })
      } else {
        const stage6 = updated.find(s => s.id === 6)
        if (stage6) {
          stage6.status = "in-progress"
          stage6.unlocked = true
        }
      }
      return updated
    })

    setCurrentStage(6)
    setProgress((4 / 6) * 100)

    if (feedback?.trim()) {
      selectConceptWithFeedback(conceptIndex, feedback.trim())
    } else {
      selectConceptWithFeedback(conceptIndex, "NA")
    }

    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleStartWorkflow = async () => {
    setIsLoading(true)
    setUserRequestedBomGeneration(false)
    try {
      const mockProjectId = `project-${Date.now()}`
      setProjectId(mockProjectId)
      setStages([{ id: 1, name: "Initial Requirements", status: "in-progress", unlocked: true }])
      setCurrentStage(1)
      setProgress(0)
      setWorkflowStarted(true)
    } catch (error) {
      console.error("Failed to start workflow:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRestartWorkflow = async () => {
    setIsLoading(true)
    disconnect()
    setUserRequestedBomGeneration(false)

    const mockProjectId = `project-${Date.now()}`
    setProjectId(mockProjectId)
    setStages([{ id: 1, name: "Initial Requirements", status: "in-progress", unlocked: true }])
    setCurrentStage(1)
    setProgress(0)
    setSelectedConceptIndex(null)
    setIsLoading(false)
  }

  const handleNextStage = async (description?: string) => {
    if (!projectId) return

    // ✅ Stage 1: Connect WebSocket and start workflow
    if (currentStage === 1 && description) {
      setIsLoading(true)
      setShowThinking(true)

      // Save Stage 1 response so it can be viewed later from sidebar
      saveStageResponse(1, description, { requirements_description: description })

      try {
        setUserInput(description)
        console.log('[Page] ══════════════════════════')
        console.log('[Page] Connecting WebSocket with description:', description.substring(0, 50) + "...")
        console.log('[Page] ══════════════════════════')

        const newSessionId = await connect(description)
        console.log('[Page] Session created:', newSessionId)

        await new Promise(resolve => setTimeout(resolve, 500))

        console.log('[Page] Starting workflow...')
        startWorkflow(description)

        setIsLoading(false)
        setShowThinking(false)
        return
      } catch (error) {
        console.error('[Page] Failed to connect and start workflow:', error)
        setIsLoading(false)
        setShowThinking(false)
        return
      }
    }

    // ✅ Stage 7 → Stage 8: Request BOM generation (user must click button first)
    if (currentStage === 7) {
      console.log("[Page] Requesting BOM generation...")
      setUserRequestedBomGeneration(true)
      setIsLoading(true)
      requestBomGeneration()

      // Safety timeout: clear loading after 30s if backend doesn't respond
      setTimeout(() => {
        console.warn("[Page] ⚠️ BOM generation timeout (30s)")
        setIsLoading(false)
      }, 30000)

      return
    }

    // ✅ For other stages: Update stage status and progress
    const updatedStages = stages.map((stage) => {
      if (stage.id === currentStage) {
        return { ...stage, status: "completed" as const }
      }
      return stage
    })

    const nextStageId = currentStage + 1

    const stageNames: Record<number, string> = {
      1: "Initial Requirements",
      2: "Clarification Questions",
      3: "Deep Research",
      4: "Concept Variants",
      6: "Refinement & Feedback",
      7: "Image Generation",
      8: "Completion Dashboard",
    }

    if (!updatedStages.find((s) => s.id === nextStageId) && nextStageId <= 8) {
      updatedStages.push({
        id: nextStageId,
        name: stageNames[nextStageId] || "Processing",
        status: "in-progress",
        unlocked: true,
      })
    } else {
      updatedStages.forEach((stage) => {
        if (stage.id === nextStageId) {
          stage.status = "in-progress"
          stage.unlocked = true
        }
      })
    }

    setStages(updatedStages)
    setCurrentStage(nextStageId)

    const completedCount = updatedStages.filter((s) => s.status === "completed").length
    setProgress((completedCount / 6) * 100)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ✅ Capture and persist stage responses
  useEffect(() => {
    if (!agentState) return

    // Save Stage 2 clarification questions as Stage 2 response
    if (agentState.clarification_questions && agentState.clarification_questions.length > 0) {
      const questionsText = agentState.clarification_questions
        .map((q, i) => `Q${i + 1}: ${q.question}${q.hint ? `\nHint: ${q.hint}` : ''}`)
        .join('\n\n')
      
      // Only save if not already saved for this session
      const existing2 = getStageResponse(2)?.response
      if (!existing2 || !existing2.includes(questionsText.substring(0, 50))) {
        saveStageResponse(2, questionsText, {
          questions: agentState.clarification_questions,
          answers: agentState.clarification_answers,
        })
      }
    }

    // Save Stage 2 answers when submitted
    if (agentState.clarification_answers) {
      const existingStage2 = getStageResponse(2)
      if (existingStage2 && !existingStage2.data?.answers) {
        saveStageResponse(2, existingStage2.response, {
          questions: agentState.clarification_questions,
          answers: agentState.clarification_answers,
        })
      }
    }

    // Save Stage 3 research report
    if (agentState.research_report) {
      if (!getStageResponse(3)) {
        saveStageResponse(3, agentState.research_report, {
          report: agentState.research_report,
        })
      }
    }

    // ✅ Save only up to Deep Research (Stage 3). Concept Variants, Refinement, Image Generation – no save/view response.
  }, [agentState, saveStageResponse, getStageResponse])

  // ✅ Monitor backend state and auto-progress stages
  useEffect(() => {
    if (!agentState) return

    console.log('[Page] ━━━━━━━━━━━━ Agent State Update ━━━━━━━━━━━━')
    console.log('[Page] Current frontend stage:', currentStage)
    console.log('[Page] Backend last_completed_stage:', agentState.last_completed_stage)
    console.log('[Page] Backend start_at:', agentState.start_at)
    console.log('[Page] Backend pending_user_action:', agentState.pending_user_action)
    console.log('[Page] Generated concepts:', agentState.generated_concepts?.length || 0)
    console.log('[Page] Generated images:', agentState.generated_images?.length || 0)
    // ✅ FIXED: Direct access
    console.log('[Page] BOM markdown:', agentState.bom_markdown ? 'PRESENT' : 'NOT PRESENT')
    console.log('[Page] User requested BOM:', userRequestedBomGeneration)
    console.log('[Page] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

    // ✅ Stage 1 → Stage 2: Clarification questions received
    if (currentStage === 1 && agentState.clarification_questions && agentState.clarification_questions.length > 0) {
      console.log('[Page] ✓ Clarification questions received, moving to Stage 2')

      setStages(prev => {
        const updated = [...prev]
        const stage1 = updated.find(s => s.id === 1)
        if (stage1) stage1.status = "completed"

        if (!updated.find(s => s.id === 2)) {
          updated.push({
            id: 2,
            name: "Clarification Questions",
            status: "in-progress",
            unlocked: true,
          })
        }
        return updated
      })

      setCurrentStage(2)
      setProgress((1 / 6) * 100)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    // ✅ Stage 2 → Stage 3: as soon as backend says deep_research or requirement_finalization done (no extra checks)
    if (currentStage === 2) {
      const backendMovedToNextStage =
        agentState.start_at === 'deep_research' ||
        agentState.start_at === 'report_structurer' ||
        agentState.start_at === 'concept_generation' ||
        agentState.last_completed_stage === 'requirement_finalization' ||
        agentState.last_completed_stage === 'report_structurer'

      if (backendMovedToNextStage) {
        console.log('[Page] ✓ Backend confirmed (start_at or last_completed), moving to Stage 3')

        setStages(prev => {
          const updated = [...prev]
          const stage2 = updated.find(s => s.id === 2)
          if (stage2) stage2.status = "completed"

          if (!updated.find(s => s.id === 3)) {
            updated.push({
              id: 3,
              name: "Deep Research",
              status: "in-progress",
              unlocked: true,
            })
          } else {
            const stage3 = updated.find(s => s.id === 3)
            if (stage3) {
              stage3.status = "in-progress"
              stage3.unlocked = true
            }
          }

          return updated
        })

        setCurrentStage(3)
        setProgress((2 / 6) * 100)
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }
    }

    // ✅ Stage 3 → Stage 4: Concepts generated
    if (currentStage === 3 && (
      (agentState.generated_concepts && agentState.generated_concepts.length > 0) ||
      agentState.last_completed_stage === 'concept_generation' ||
      agentState.last_completed_stage === 'concept_thumbnail' ||
      agentState.start_at === 'concept_selection' ||
      agentState.start_at === 'concept_thumbnail'
    )) {
      console.log('[Page] ✓ Concepts generated, moving to Stage 4')

      setStages(prev => {
        const updated = [...prev]
        const stage3 = updated.find(s => s.id === 3)
        if (stage3) stage3.status = "completed"

        if (!updated.find(s => s.id === 4)) {
          updated.push({
            id: 4,
            name: "Concept Variants",
            status: "in-progress",
            unlocked: true,
          })
        } else {
          const stage4 = updated.find(s => s.id === 4)
          if (stage4) {
            stage4.status = "in-progress"
            stage4.unlocked = true
          }
        }

        return updated
      })

      setCurrentStage(4)
      setProgress((3 / 6) * 100)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    // ✅ Stage 6 → Stage 7: Only when backend has responded with images (index + feedback sent together, then wait for response)
    if (currentStage === 6) {
      const hasImages = agentState.generated_images && agentState.generated_images.length > 0

      if (hasImages) {
        console.log('[Page] ✓ Backend responded with images, moving to Stage 7')
        console.log('[Page] Generated images:', agentState.generated_images?.length)

        setStages((prev) => {
          const updated = [...prev]
          const stage6 = updated.find(s => s.id === 6)
          if (stage6) stage6.status = "completed"

          if (!updated.find(s => s.id === 7)) {
            updated.push({
              id: 7,
              name: "Image Generation",
              status: "in-progress",
              unlocked: true,
            })
          } else {
            const stage7 = updated.find(s => s.id === 7)
            if (stage7) {
              stage7.status = "in-progress"
              stage7.unlocked = true
            }
          }

          return updated
        })

        setCurrentStage(7)
        setProgress((5 / 6) * 100)
        setIsLoading(false) // ✅ Stop loading
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }
    }

    // ✅ Stage 7 → Stage 8: Only when user clicked button AND BOM markdown received
    const hasBomMarkdown = !!agentState.bom_markdown  // ✅ FIXED: Direct access
    if (currentStage === 7 && userRequestedBomGeneration && hasBomMarkdown) {
      console.log('[Page] ✓ User requested BOM + BOM markdown received, moving to Stage 8')

      setStages((prev) => {
        const updated = [...prev]
        const stage7 = updated.find(s => s.id === 7)
        if (stage7) stage7.status = "completed"

        if (!updated.find(s => s.id === 8)) {
          updated.push({
            id: 8,
            name: "Completion Dashboard",
            status: "in-progress",
            unlocked: true,
          })
        } else {
          const stage8 = updated.find(s => s.id === 8)
          if (stage8) {
            stage8.status = "in-progress"
            stage8.unlocked = true
          }
        }

        return updated
      })

      setCurrentStage(8)
      setProgress(100)
      setIsLoading(false) // ✅ Stop loading
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

  }, [agentState, currentStage, userRequestedBomGeneration])

  const handleStageChange = (stageId: number) => {
    const stage = stages.find((s) => s.id === stageId)
    if (stage?.unlocked) {
      setCurrentStage(stageId)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  // ✅ Show saved response on right side (same interface as when you submitted)
  const handleViewStageResponse = (stageId: number) => {
    setViewingResponseForStage(stageId)
  }

  const renderStage = () => {
    switch (currentStage) {
      case 1:
        return <Stage1 onNext={(desc) => handleNextStage(desc)} />

      case 2:
        return (
          <Stage2
            onNext={() => handleNextStage()}
            agentState={agentState}
            submitClarificationAnswers={submitClarificationAnswers}
            isConnected={isConnected}
          />
        )

      case 3:
        return (
          <Stage3
            onNext={() => handleNextStage()}
            agentState={agentState}
            isConnected={isConnected}
            currentStatus={currentStatus}
          />
        )

      case 4:
        return (
          <Stage4
            onNext={() => handleNextStage()}
            agentState={agentState}
            onSelectConcept={handleSelectConcept}
          />
        )

      case 6:
        return (
          <Stage6
            selectedConceptIndex={selectedConceptIndex}
            agentState={agentState}
            selectConceptWithFeedback={selectConceptWithFeedback}
            setIsLoading={setIsLoading}
          />
        )

      case 7:
        return (
          <Stage7
            onNext={() => handleNextStage()}
            selectedConceptIndex={selectedConceptIndex}
            agentState={agentState}
            submitImageFeedback={submitImageFeedback}
          />
        )

      case 8:
        return <Stage8 agentState={agentState} />

      default:
        return <Stage1 onNext={(desc) => handleNextStage(desc)} />
    }
  }

  return (
    <>
      <CustomCursor />
      {!workflowStarted ? (
        <WelcomeScreen onStart={handleStartWorkflow} isLoading={isLoading} />
      ) : (
        <div className="flex flex-col h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
          <Navbar projectTitle="Engineering Project System" isConnected={isConnected} />
          <div className="flex flex-1 overflow-hidden">
            <WorkflowSidebar
              stages={stages}
              currentStage={currentStage}
              onStageChange={handleStageChange}
              isLoading={isLoading}
              progress={progress}
              onRestart={handleRestartWorkflow}
              thinkingProcess={thinkingProcess}
              showThinking={showThinking}
              onViewResponse={handleViewStageResponse}
            />
            <main className="flex-1 overflow-y-auto overflow-x-hidden bg-white relative">
              {isLoading && currentStage === 1 && showThinking && (
                <div className="absolute top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-sm p-6 border-b border-gray-200 shadow-sm">
                  <ThinkingLoader stage="Connecting..." />
                </div>
              )}
              {viewingResponseForStage != null ? (
                <StageResponsePanel
                  stageId={viewingResponseForStage}
                  stageName={stages.find((s) => s.id === viewingResponseForStage)?.name}
                  response={getStageResponse(viewingResponseForStage)?.response}
                  data={getStageResponse(viewingResponseForStage)?.data}
                  onBack={() => setViewingResponseForStage(null)}
                />
              ) : (
                <div className={isLoading && currentStage === 1 ? "opacity-50 pointer-events-none" : ""}>
                  {renderStage()}
                </div>
              )}
            </main>
          </div>
        </div>
      )}
    </>
  )
}