"use client"

import { useState, useEffect, useRef, useCallback } from 'react'
import { createSession, WebSocketService } from '@/lib/websocket-service'
import type { AgentState, ThinkingStep } from '@/lib/websocket-types'
import { toast } from '@/hooks/use-toast'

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
      console.log('[useWebSocket] ══════════════════════════')
      console.log('[useWebSocket] Creating session...')
      console.log('[useWebSocket] ══════════════════════════')

      const sessionData = await createSession(userInput)
      const newSessionId = sessionData.session_id

      console.log('[useWebSocket] Session created:', newSessionId)
      setSessionId(newSessionId)

      const wsService = new WebSocketService(newSessionId)
      wsServiceRef.current = wsService

      wsService.onConnected = () => {
        console.log('[useWebSocket] ✓ WebSocket connected')
        setIsConnected(true)
      }

      wsService.onDisconnected = () => {
        console.log('[useWebSocket] ✗ WebSocket disconnected')
        setIsConnected(false)
      }

      wsService.onStateSync = (state: AgentState) => {
        console.log('[useWebSocket] ━━━━━━━━━━━ STATE SYNC ━━━━━━━━━━━')
        console.log('[useWebSocket] last_completed_stage:', state.last_completed_stage)
        console.log('[useWebSocket] pending_user_action:', state.pending_user_action)
        console.log('[useWebSocket] waiting_for_user:', state.waiting_for_user)
        console.log('[useWebSocket] clarification_questions:', state.clarification_questions?.length || 0)
        console.log('[useWebSocket] research_report length:', state.research_report?.length || 0)
        console.log('[useWebSocket] generated_concepts:', state.generated_concepts?.length || 0)
        console.log('[useWebSocket] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        setAgentState(state)

        if (state.last_completed_stage) {
          setCurrentStage(state.last_completed_stage)
        }
      }

      wsService.onStatusUpdate = (status: string, stage?: string) => {
        console.log('[useWebSocket] Status update:', status, 'Stage:', stage)
        setCurrentStatus(status)
        if (stage) {
          setCurrentStage(stage)
        }
      }

      wsService.onThinkingStep = (stepId: string, title: string, status: string) => {
        console.log('[useWebSocket] Thinking step:', stepId, title, status)
        setThinkingSteps(prev => {
          const existing = prev.find(s => s.step_id === stepId)
          if (existing) {
            return prev.map(s => s.step_id === stepId ? { ...s, status } : s)
          }
          return [...prev, { step_id: stepId, title, status, substeps: [] }]
        })
      }

      wsService.onThinkingSubstep = (stepId: string, substepId: string, description: string, status: string) => {
        console.log('[useWebSocket] Thinking substep:', stepId, substepId, description, status)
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
        toast({
          variant: 'destructive',
          title: 'WebSocket Error',
          description: message,
        })
      }

      wsService.onWorkflowComplete = (payload: any) => {
        console.log('[useWebSocket] ✓ Workflow complete:', payload)
        setAgentState(prev => prev ? { ...prev, workflow_complete: true } : null)
      }

      await wsService.connect()

      return newSessionId
    } catch (error) {
      console.error('[useWebSocket] ✗ Connection failed:', error)
      toast({
        variant: 'destructive',
        title: 'Connection Failed',
        description: 'Could not connect to the backend. Please try again.',
      })
      throw error
    }
  }, [])

  const startWorkflow = useCallback((userInput: string) => {
    if (wsServiceRef.current && wsServiceRef.current.isConnected()) {
      console.log('[useWebSocket] → Starting workflow with input:', userInput.substring(0, 50) + "...")
      wsServiceRef.current.startWorkflow(userInput)
    } else {
      console.error('[useWebSocket] ✗ Cannot start workflow - not connected')
      toast({
        variant: 'destructive',
        title: 'Not Connected',
        description: 'WebSocket is not connected. Please refresh the page.',
      })
    }
  }, [])

  const submitClarificationAnswers = useCallback((answers: string[]) => {
    if (wsServiceRef.current && wsServiceRef.current.isConnected()) {
      console.log('[useWebSocket] ══════════════════════════')
      console.log('[useWebSocket] → Submitting clarification answers')
      console.log('[useWebSocket] Answers count:', answers.length)
      console.log('[useWebSocket] ══════════════════════════')
      wsServiceRef.current.submitClarificationAnswers(answers)
    } else {
      console.error('[useWebSocket] ✗ Cannot submit answers - not connected')
      toast({
        variant: 'destructive',
        title: 'Not Connected',
        description: 'WebSocket is not connected. Please refresh the page.',
      })
    }
  }, [])

  const selectConcept = useCallback((conceptIndex: number) => {
    if (wsServiceRef.current && wsServiceRef.current.isConnected()) {
      console.log('[useWebSocket] → Selecting concept:', conceptIndex)
      wsServiceRef.current.selectConcept(conceptIndex)
    } else {
      console.error('[useWebSocket] ✗ Cannot select concept - not connected')
      toast({
        variant: 'destructive',
        title: 'Not Connected',
        description: 'WebSocket is not connected. Please refresh the page.',
      })
    }
  }, [])

  const submitConceptFeedback = useCallback((feedback: string) => {
    if (wsServiceRef.current && wsServiceRef.current.isConnected()) {
      console.log('[useWebSocket] → Submitting concept feedback:', feedback.substring(0, 50) + "...")
      wsServiceRef.current.submitConceptFeedback(feedback)
    } else {
      console.error('[useWebSocket] ✗ Cannot submit feedback - not connected')
      toast({
        variant: 'destructive',
        title: 'Not Connected',
        description: 'WebSocket is not connected. Please refresh the page.',
      })
    }
  }, [])

  const submitImageFeedback = useCallback((targetImageId: number, message: string) => {
    if (wsServiceRef.current && wsServiceRef.current.isConnected()) {
      console.log('[useWebSocket] → Submitting image feedback:', targetImageId, message.substring(0, 50) + "...")
      wsServiceRef.current.submitImageFeedback(targetImageId, message)
    } else {
      console.error('[useWebSocket] ✗ Cannot submit image feedback - not connected')
      toast({
        variant: 'destructive',
        title: 'Not Connected',
        description: 'WebSocket is not connected. Please refresh the page.',
      })
    }
  }, [])

  const disconnect = useCallback(() => {
    if (wsServiceRef.current) {
      console.log('[useWebSocket] Disconnecting...')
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
    submitClarificationAnswers,
    submitConceptFeedback,
    submitImageFeedback,
  }
}