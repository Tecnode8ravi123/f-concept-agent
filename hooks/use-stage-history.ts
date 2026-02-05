'use client';

import { useState, useCallback, useEffect } from "react"

export interface StageHistory {
  [stageId: number]: {
    response: string
    timestamp: number
    data?: any
  }
}

/**
 * Hook to manage stage response history
 * Persists responses for each stage so they can be viewed after completion
 */
function useStageHistory() {
  const [history, setHistory] = useState<StageHistory>({})

  // Load history from sessionStorage on mount
  useEffect(() => {
    const stored = sessionStorage.getItem("stage-history")
    if (stored) {
      try {
        setHistory(JSON.parse(stored))
      } catch (error) {
        console.error("[useStageHistory] Error loading history:", error)
      }
    }
  }, [])

  // Save a stage response
  const saveStageResponse = useCallback(
    (stageId: number, response: string, data?: any) => {
      const updated = {
        ...history,
        [stageId]: {
          response,
          timestamp: Date.now(),
          data,
        },
      }
      setHistory(updated)
      sessionStorage.setItem("stage-history", JSON.stringify(updated))
      console.log(`[useStageHistory] Saved response for stage ${stageId}`)
    },
    [history]
  )

  // Get a stage response
  const getStageResponse = useCallback(
    (stageId: number) => {
      return history[stageId] || null
    },
    [history]
  )

  // Check if stage has response
  const hasStageResponse = useCallback(
    (stageId: number) => {
      return !!history[stageId]
    },
    [history]
  )

  // Get all stage responses
  const getAllResponses = useCallback(() => {
    return history
  }, [history])

  // Clear history
  const clearHistory = useCallback(() => {
    setHistory({})
    sessionStorage.removeItem("stage-history")
    console.log("[useStageHistory] Cleared history")
  }, [])

  return {
    history,
    saveStageResponse,
    getStageResponse,
    hasStageResponse,
    getAllResponses,
    clearHistory,
  }
}

export { useStageHistory }
