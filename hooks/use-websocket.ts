"use client"

import { useState, useEffect, useRef, useCallback } from 'react'
import { createSession, WebSocketService } from '@/lib/websocket-api'
import type { AgentState, ThinkingStep } from '@/lib/websocket-types'

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false)
  const [agentState, setAgentState] = useState<AgentState | null>(null)
  const [thinkingSteps, setThinkingSteps] = useState<ThinkingStep[]>([])
  const [currentStatus, setCurrentStatus] = useState<string>('')
  const [currentStage, setCurrentStage] = useState<string>('')
  const [sessionId, setSessionId] = useState<string | null>(null)

  const wsServiceRef = useRef<WebSocketService | null>(null)

  const connect = useCallback(async (userInput: string) => {
    try {
      console.log('[useWebSocket] Creating session...')

      const sessionData = await createSession(userInput)
      const newSessionId = sessionData.session_id

      console.log('[useWebSocket] Session:', newSessionId)
      setSessionId(newSessionId)

      const wsService = new WebSocketService(newSessionId)
      wsServiceRef.current = wsService

      wsService.onConnected = () => {
        console.log('[useWebSocket] ✓ Connected')
        setIsConnected(true)
      }

      wsService.onDisconnected = () => {
        console.log('[useWebSocket] ✗ Disconnected')
        setIsConnected(false)
      }

      wsService.onStateSync = (state: AgentState) => {
        console.log('[useWebSocket] ━━━ STATE SYNC ━━━')
        console.log('[useWebSocket] Stage:', state.last_completed_stage)
        console.log('[useWebSocket] Action:', state.pending_user_action)
        console.log('[useWebSocket] Questions:', state.clarification_questions?.length || 0)
        console.log('[useWebSocket] Research:', state.research_report?.length || 0)
        console.log('[useWebSocket] Concepts:', state.generated_concepts?.length || 0)
        console.log('[useWebSocket] Images:', state.generated_images?.length || 0)

        // ✅ IMPORTANT: Log full concepts array to debug
        if (state.generated_concepts && state.generated_concepts.length > 0) {
          console.log('[useWebSocket] ──────────────────────────')
          console.log('[useWebSocket] 📦 Full generated_concepts array:')
          state.generated_concepts.forEach((concept, idx) => {
            console.log(`[useWebSocket] Concept ${idx}:`, {
              variant_id: concept.variant_id,
              objective: concept.objective,
              has_report_text: !!concept.report_text,
              report_text_length: concept.report_text?.length || 0,
              concept_id: concept.concept_id,
              name: concept.name
            })
          })
          console.log('[useWebSocket] ──────────────────────────')
        }

        console.log('[useWebSocket] ━━━━━━━━━━━━━━━━━━━')

        // ✅ MERGE generated_concepts: backend may send 1-at-a-time or all-3. Accumulate by variant_id.
        setAgentState(prevState => {
          const prevConcepts = prevState?.generated_concepts || []
          const newConcepts = state.generated_concepts || []

          if (newConcepts.length === 0) {
            if (prevConcepts.length > 0) {
              console.log('[useWebSocket] 🔄 No concepts in sync – preserving', prevConcepts.length)
              return { ...state, generated_concepts: prevConcepts }
            }
            return state
          }

          // Merge: update existing by variant_id, append new. Keep backend order for new ones.
          const merged = [...prevConcepts]
          for (const c of newConcepts) {
            const vid = (c as any).variant_id
            const idx = merged.findIndex((x: any) => x.variant_id === vid)
            if (idx >= 0) {
              merged[idx] = { ...merged[idx], ...c }
            } else {
              merged.push({ ...c })
            }
          }
          console.log('[useWebSocket] ✅ Merged concepts: prev', prevConcepts.length, '+ new', newConcepts.length, '→ total', merged.length, '| variants:', merged.map((c: any) => c.variant_id).join(', '))
          return { ...state, generated_concepts: merged }
        })

        if (state.last_completed_stage) {
          setCurrentStage(state.last_completed_stage)
        }
      }

      wsService.onStatusUpdate = (status: string, stage?: string) => {
        console.log('[useWebSocket] Status:', status, 'Stage:', stage)
        setCurrentStatus(status)
        if (stage) setCurrentStage(stage)
      }

      wsService.onThinkingStep = (stepId: string, title: string, status: string) => {
        setThinkingSteps(prev => {
          const existing = prev.find(s => s.step_id === stepId)
          if (existing) {
            return prev.map(s => s.step_id === stepId ? { ...s, status } : s)
          }
          return [...prev, { step_id: stepId, title, status, substeps: [] }]
        })
      }

      wsService.onThinkingSubstep = (stepId: string, substepId: string, description: string, status: string) => {
        setThinkingSteps(prev => prev.map(step => {
          if (step.step_id === stepId) {
            const existingSubstep = step.substeps?.find(s => s.substep_id === substepId)
            if (existingSubstep) {
              return {
                ...step,
                substeps: step.substeps?.map(s =>
                  s.substep_id === substepId ? { ...s, status } : s
                ) || []
              }
            }
            return {
              ...step,
              substeps: [...(step.substeps || []), { substep_id: substepId, description, status }]
            }
          }
          return step
        }))
      }

      wsService.onError = (message: string) => {
        console.error('[useWebSocket] Error:', message)
      }

      wsService.onWorkflowComplete = (payload: any) => {
        console.log('[useWebSocket] ✓ Workflow complete')
        setAgentState(prev => prev ? { ...prev, workflow_complete: true } : null)
      }

      await wsService.connect()

      return newSessionId
    } catch (error) {
      console.error('[useWebSocket] ✗ Failed:', error)
      throw error
    }
  }, [])

  const startWorkflow = useCallback((userInput: string) => {
    if (wsServiceRef.current && wsServiceRef.current.isConnected()) {
      wsServiceRef.current.startWorkflow(userInput)
    } else {
      console.error('[useWebSocket] ✗ Not connected')
    }
  }, [])

  // ✅ CORRECTED: Accept string parameter (not array)
  const submitClarificationAnswers = useCallback((answersString: string) => {
    if (wsServiceRef.current && wsServiceRef.current.isConnected()) {
      console.log('[useWebSocket] → Submitting clarification')
      wsServiceRef.current.submitClarificationAnswers(answersString)
    } else {
      console.error('[useWebSocket] ✗ Not connected')
    }
  }, [])

  const selectConcept = useCallback((conceptIndex: number) => {
    if (!wsServiceRef.current) {
      console.error('[useWebSocket] ✗ WebSocket service not initialized')
      return
    }

    if (!wsServiceRef.current.isConnected()) {
      console.error('[useWebSocket] ✗ Not connected - WebSocket state:', wsServiceRef.current)
      console.error('[useWebSocket] Current connection status:', isConnected)
      return
    }

    console.log('[useWebSocket] → Sending concept selection:', conceptIndex)
    wsServiceRef.current.selectConcept(conceptIndex)
  }, [isConnected])

  // ✅ Send concept index + feedback together in one message
  const selectConceptWithFeedback = useCallback((conceptIndex: number, feedback?: string) => {
    if (!wsServiceRef.current) {
      console.error('[useWebSocket] ✗ WebSocket service not initialized')
      return
    }

    if (!wsServiceRef.current.isConnected()) {
      console.error('[useWebSocket] ✗ Not connected')
      return
    }

    console.log('[useWebSocket] → Sending concept selection + feedback together')
    console.log('[useWebSocket]   Index:', conceptIndex)
    console.log('[useWebSocket]   Feedback:', feedback || 'NA')
    wsServiceRef.current.selectConceptWithFeedback(conceptIndex, feedback)
  }, [isConnected])

  const submitConceptFeedback = useCallback((feedback: string) => {
    if (wsServiceRef.current && wsServiceRef.current.isConnected()) {
      wsServiceRef.current.submitConceptFeedback(feedback)
    } else {
      console.error('[useWebSocket] ✗ Not connected')
    }
  }, [])

  const submitImageFeedback = useCallback((targetImageId: number, message: string) => {
    if (wsServiceRef.current && wsServiceRef.current.isConnected()) {
      wsServiceRef.current.submitImageFeedback(targetImageId, message)
    } else {
      console.error('[useWebSocket] ✗ Not connected')
    }
  }, [])

  const disconnect = useCallback(() => {
    if (wsServiceRef.current) {
      wsServiceRef.current.disconnect()
      wsServiceRef.current = null
    }
    setIsConnected(false)
    setAgentState(null)
    setThinkingSteps([])
    setCurrentStatus('')
    setCurrentStage('')
  }, [])

  useEffect(() => {
    return () => {
      disconnect()
    }
  }, [disconnect])

  return {
    isConnected,
    agentState,
    thinkingSteps,
    currentStatus,
    currentStage,
    sessionId,
    connect,
    startWorkflow,
    disconnect,
    selectConcept,
    selectConceptWithFeedback,
    submitClarificationAnswers,
    submitConceptFeedback,
    submitImageFeedback,
  }
}