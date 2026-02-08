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
  const [imageRegenerationComplete, setImageRegenerationComplete] = useState(false)
  
  // ✅ NEW: Track which specific image was regenerated
  const [regeneratedImageId, setRegeneratedImageId] = useState<number | null>(null)
  
  // ✅ NEW: Use ref to prevent race conditions with timeout
  const regenerationTimeoutRef = useRef<NodeJS.Timeout | null>(null)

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

          // ✅ IMPROVED: Image regeneration detection with better tracking
          const prevImages = prevState?.generated_images || []
          const newImages = state.generated_images || []

          if (prevImages.length > 0 && newImages.length > 0) {
            const regeneratedImages = newImages.filter((newImg: any) => {
              const prevImg = prevImages.find((prev: any) => prev.image_id === newImg.image_id)
              if (!prevImg) return false
              
              // Check both file_path and updated_at
              const fileChanged = prevImg.file_path !== newImg.file_path
              const timeChanged = prevImg.updated_at !== newImg.updated_at
              
              return fileChanged || timeChanged
            })
            
            if (regeneratedImages.length > 0) {
              console.log(
                `[useWebSocket] ✓ ${regeneratedImages.length} image(s) regenerated:`,
                regeneratedImages.map((img: any) => img.image_id)
              )
              
              // ✅ Clear any existing timeout
              if (regenerationTimeoutRef.current) {
                clearTimeout(regenerationTimeoutRef.current)
              }
              
              // ✅ Set the specific image ID that was regenerated
              setRegeneratedImageId(regeneratedImages[0].image_id)
              setImageRegenerationComplete(true)
              
              // ✅ Longer timeout (3 seconds) to ensure UI can react
              regenerationTimeoutRef.current = setTimeout(() => {
                setImageRegenerationComplete(false)
                setRegeneratedImageId(null)
                regenerationTimeoutRef.current = null
              }, 3000)
            }
          } else if (newImages.length > prevImages.length && prevImages.length === 0) {
            console.log("[useWebSocket] Initial images loaded:", newImages.length)
          }

          // ✅ Verify prompt-image relationship
          if (state.image_gen_prompts && state.generated_images) {
            const orphanedImages = state.generated_images.filter((img: any) => {
              const hasPrompt = state.image_gen_prompts?.some(
                (prompt: any) => prompt.prompt_id === img.prompt_id
              )
              return !hasPrompt
            })
            if (orphanedImages.length > 0) {
              console.warn(
                "[useWebSocket] ⚠️ Orphaned images (no matching prompt):",
                orphanedImages.map((img: any) => img.image_id)
              )
            }
          }

          // ✅ Handle bom_markdown type (string or nested object)
          const bomMarkdown =
            typeof state.bom_markdown === "string"
              ? state.bom_markdown
              : (state.bom_markdown as { bom_markdown?: string } | undefined)?.bom_markdown ?? state.bom_markdown

          return { ...state, generated_concepts: merged, bom_markdown: bomMarkdown }
        })

        if (state.last_completed_stage != null) {
          setCurrentStage(String(state.last_completed_stage))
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

      // ✅ IMPROVED: Explicit image regeneration handler
      wsService.onImageRegenerated = (imageId?: number) => {
        console.log("[useWebSocket] ✓ Explicit image_regenerated message received", imageId)
        
        // ✅ Clear any existing timeout
        if (regenerationTimeoutRef.current) {
          clearTimeout(regenerationTimeoutRef.current)
        }
        
        if (imageId) {
          setRegeneratedImageId(imageId)
        }
        
        setImageRegenerationComplete(true)
        
        // ✅ Longer timeout
        regenerationTimeoutRef.current = setTimeout(() => {
          setImageRegenerationComplete(false)
          setRegeneratedImageId(null)
          regenerationTimeoutRef.current = null
        }, 3000)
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
  }, [])

  /**
   * ✅ IMPROVED: Better type safety and error handling
   */
  const submitImageFeedback = useCallback((targetImageId: number, message: string, promptId?: number) => {
    if (!wsServiceRef.current || !wsServiceRef.current.isConnected()) {
      console.error('[useWebSocket] ✗ Not connected')
      return
    }

    // ✅ STRICT: Only accept strings
    if (typeof message !== 'string') {
      console.error('[useWebSocket] 💥 ERROR: Message must be a string!', typeof message, message)
      return
    }

    const safeMessage = message.trim() || "No feedback provided"

    console.log(`[useWebSocket] Submitting image feedback for ID ${targetImageId}`)
    console.log('[useWebSocket] Message:', safeMessage)
    
    wsServiceRef.current.submitImageFeedback(targetImageId, safeMessage, promptId)
  }, [])

  const requestBomGeneration = useCallback(() => {
    if (wsServiceRef.current && wsServiceRef.current.isConnected()) {
      wsServiceRef.current.requestBomGeneration()
    } else {
      console.error('[useWebSocket] ✗ Not connected')
    }
  }, [])

  const disconnect = useCallback(() => {
    // ✅ Clear timeout on disconnect
    if (regenerationTimeoutRef.current) {
      clearTimeout(regenerationTimeoutRef.current)
      regenerationTimeoutRef.current = null
    }
    
    if (wsServiceRef.current) {
      wsServiceRef.current.disconnect()
      wsServiceRef.current = null
    }
    setIsConnected(false)
    setAgentState(null)
    setThinkingSteps([])
    setCurrentStatus('')
    setCurrentStage('')
    setImageRegenerationComplete(false)
    setRegeneratedImageId(null)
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
    imageRegenerationComplete,
    regeneratedImageId, // ✅ NEW: Expose which image was regenerated
    connect,
    startWorkflow,
    disconnect,
    selectConceptWithFeedback,
    submitClarificationAnswers,
    submitImageFeedback,
    requestBomGeneration,
  }
}