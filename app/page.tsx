"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import { WorkflowSidebar } from "@/components/workflow-sidebar"
import { Navbar } from "@/components/navbar"
import { ThinkingLoader } from "@/components/thinking-loader"
import Stage1 from "@/components/stages/stage-1"
import Stage2 from "@/components/stages/stage-2"
import Stage3 from "@/components/stages/stage-3"
import Stage4 from "@/components/stages/stage-4"
import Stage5 from "@/components/stages/stage-5"
import Stage6 from "@/components/stages/stage-6"
import Stage7 from "@/components/stages/stage-7"
import Stage8 from "@/components/stages/stage-8"
import { WelcomeScreen } from "@/components/welcome-screen"
import type { WorkflowStage, ThinkingProcess } from "@/lib/types"
import { useWebSocket } from "@/hooks/use-websocket"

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

  const {
    isConnected,
    agentState,
    thinkingSteps,
    currentStatus,
    currentStage: wsCurrentStage,
    connect,
    startWorkflow,
    disconnect,
    selectConcept: wsSelectConcept,
    submitClarificationAnswers,
    submitConceptFeedback,
    submitImageFeedback,
  } = useWebSocket()

  const handleSelectConcept = (conceptIndex: number) => {
    console.log('[Page] Concept selected:', conceptIndex)
    setSelectedConceptIndex(conceptIndex)
    wsSelectConcept(conceptIndex)
  }

  const handleStartWorkflow = async () => {
    setIsLoading(true)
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

    // ✅ For other stages: Update stage status and progress
    setIsLoading(true)
    setShowThinking(true)

    const updatedStages = stages.map((stage) => {
      if (stage.id === currentStage) {
        return { ...stage, status: "completed" as const }
      }
      return stage
    })

    const nextStageId = currentStage + 1
    const stageNames = [
      "Initial Requirements",
      "Clarification Questions",
      "Deep Research",
      "Concept Variants",
      "Refinement & Feedback",
      "Final Concept",
      "Next Steps Dashboard",
    ]

    if (!updatedStages.find((s) => s.id === nextStageId) && nextStageId <= 7) {
      updatedStages.push({
        id: nextStageId,
        name: stageNames[nextStageId - 1],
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

    setTimeout(() => {
      if (nextStageId <= 7) {
        setCurrentStage(nextStageId)
        const completedCount = updatedStages.filter((s) => s.status === "completed").length
        setProgress((completedCount / 7) * 100)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
      setIsLoading(false)
      setShowThinking(false)
    }, 1500)
  }

  // ✅ FIXED: Monitor backend state and auto-progress stages
  useEffect(() => {
    if (!agentState) return

    console.log('[Page] ━━━━━━━━━━━ Agent State Update ━━━━━━━━━━━')
    console.log('[Page] Current frontend stage:', currentStage)
    console.log('[Page] Backend last_completed_stage:', agentState.last_completed_stage)
    console.log('[Page] Clarification questions:', agentState.clarification_questions?.length || 0)
    console.log('[Page] Research report length:', agentState.research_report?.length || 0)
    console.log('[Page] Generated concepts:', agentState.generated_concepts?.length || 0)
    console.log('[Page] Generated images:', agentState.generated_images?.length || 0)
    console.log('[Page] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

    // ✅ Stage 1 → Stage 2: Clarification questions received
    if (currentStage === 1 && agentState.clarification_questions && agentState.clarification_questions.length > 0) {
      console.log('[Page] ✓ Clarification questions received, moving to Stage 2')
      setTimeout(() => handleNextStage(), 1000)
      return
    }

    // ✅ Stage 2 → Stage 3: Backend confirms clarification complete
    if (currentStage === 2 && agentState.last_completed_stage === 'clarification') {
      console.log('[Page] ✓ Clarification complete (backend confirmed), moving to Stage 3')
      setTimeout(() => handleNextStage(), 1000)
      return
    }

    // ✅ Stage 3 → Stage 4: Research report ready
    if (currentStage === 3 && agentState.research_report && agentState.research_report.length > 100) {
      console.log('[Page] ✓ Research complete, moving to Stage 4')
      setTimeout(() => handleNextStage(), 1000)
      return
    }

    // ✅ Stage 4: Concepts generated - WAIT for user selection (don't auto-advance)
    if (currentStage === 4 && agentState.generated_concepts && agentState.generated_concepts.length > 0) {
      console.log('[Page] ✓ Concepts generated, waiting for user selection')
      // Don't auto-advance - user must manually select a concept
      return
    }

    // ✅ Stage 5 → Stage 6: Concept selected and feedback submitted
    if (currentStage === 5 && selectedConceptIndex !== null && agentState.last_completed_stage === 'concept_feedback') {
      console.log('[Page] ✓ Concept feedback submitted, moving to Stage 6')
      setTimeout(() => handleNextStage(), 1000)
      return
    }

    // ✅ Stage 6 → Stage 7: Images generated
    if (currentStage === 6 && agentState.generated_images && agentState.generated_images.length > 0) {
      console.log('[Page] ✓ Images generated, moving to Stage 7')
      setTimeout(() => handleNextStage(), 1000)
      return
    }

    // ✅ Stage 7 → Stage 8: Workflow complete
    if (currentStage === 7 && agentState.workflow_complete) {
      console.log('[Page] ✓ Workflow complete, moving to Stage 8')
      setTimeout(() => handleNextStage(), 1000)
      return
    }

  }, [agentState, currentStage, selectedConceptIndex])

  const handleStageChange = (stageId: number) => {
    const stage = stages.find((s) => s.id === stageId)
    if (stage?.unlocked) {
      setCurrentStage(stageId)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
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
        return <Stage4 onNext={() => handleNextStage()} agentState={agentState} onSelectConcept={handleSelectConcept} />
      case 5:
        return <Stage5 onNext={() => handleNextStage()} agentState={agentState} onSelectConcept={handleSelectConcept} />
      case 6:
        return (
          <Stage6
            onNext={() => handleNextStage()}
            selectedConceptIndex={selectedConceptIndex}
            agentState={agentState}
            submitConceptFeedback={submitConceptFeedback}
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
        return <Stage8 onRestart={handleRestartWorkflow} />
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
            />
            <main className="flex-1 overflow-y-auto overflow-x-hidden bg-white relative">
              {isLoading && !showThinking && (
                <div className="absolute top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-sm p-6 border-b border-gray-200 shadow-sm">
                  <ThinkingLoader stage={stages.find((s) => s.id === currentStage + 1)?.name || "Next Stage"} />
                </div>
              )}
              <div className={isLoading ? "opacity-50 pointer-events-none" : ""}>{renderStage()}</div>
            </main>
          </div>
        </div>
      )}
    </>
  )
}