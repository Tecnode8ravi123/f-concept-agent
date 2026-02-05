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
        setAgentState(prevState => {
          const prevConcepts = prevState?.generated_concepts || []
          const newConcepts = state.generated_concepts || []

          if (newConcepts.length === 0) {
            if (prevConcepts.length > 0) {
              return { ...state, generated_concepts: prevConcepts }
            }
            return state
          }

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
          return { ...state, generated_concepts: merged }
        })

        if (state.last_completed_stage) {
          setCurrentStage(state.last_completed_stage)
        }
      }

      wsService.onStatusUpdate = (status: string, stage?: string) => {
        setCurrentStatus(status)
        if (stage) setCurrentStage(stage)
      }

      wsService.onThinkingStep = (stepId: string, title: string, status: string) => {
        setThinkingSteps(prev => {
          const existing = prev.find(s => s.id === stepId)
          if (existing) {
            return prev.map(s => s.id === stepId ? { ...s, status } : s)
          }
          return [...prev, { id: stepId, title, status, substeps: [] }]
        })
      }

      wsService.onThinkingSubstep = (stepId: string, substepId: string, description: string, status: string) => {
        setThinkingSteps(prev => prev.map(step => {
          if (step.id === stepId) {
            const existingSubstep = step.substeps?.find(s => s.id === substepId)
            if (existingSubstep) {
              return {
                ...step,
                substeps: step.substeps?.map(s =>
                  s.id === substepId ? { ...s, status } : s
                ) || []
              }
            }
            return {
              ...step,
              substeps: [...(step.substeps || []), { id: substepId, description, status }]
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

  const submitClarificationAnswers = useCallback((answersString: string) => {
    if (wsServiceRef.current && wsServiceRef.current.isConnected()) {
      wsServiceRef.current.submitClarificationAnswers(answersString)
    } else {
      console.error('[useWebSocket] ✗ Not connected')
    }
  }, [])

  const selectConceptWithFeedback = useCallback((conceptIndex: number, feedback?: string) => {
    if (!wsServiceRef.current) {
      console.error('[useWebSocket] ✗ WebSocket service not initialized')
      return
    }

    if (!wsServiceRef.current.isConnected()) {
      console.error('[useWebSocket] ✗ Not connected')
      return
    }

    wsServiceRef.current.selectConceptWithFeedback(conceptIndex, feedback)
  }, [isConnected])

  const submitImageFeedback = useCallback((targetImageId: number, message: string) => {
    if (wsServiceRef.current && wsServiceRef.current.isConnected()) {
      wsServiceRef.current.submitImageFeedback(targetImageId, message)
    } else {
      console.error('[useWebSocket] ✗ Not connected')
    }
  }, [])

  const requestBomGeneration = useCallback(() => {
    if (wsServiceRef.current && wsServiceRef.current.isConnected()) {
      wsServiceRef.current.requestBomGeneration()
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
    selectConceptWithFeedback,
    submitClarificationAnswers,
    submitImageFeedback,
    requestBomGeneration,
  }
}
