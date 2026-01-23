"use client"

import { useEffect, useState } from "react"

interface ThinkingLoaderProps {
  stage: string
}

const thinkingSteps = [
  "Analyzing your requirements...",
  "Processing information...",
  "Consulting knowledge base...",
  "Generating insights...",
  "Optimizing results...",
  "Finalizing response...",
]

export function ThinkingLoader({ stage }: ThinkingLoaderProps) {
  const [dots, setDots] = useState(1)
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots((prev) => (prev === 3 ? 1 : prev + 1))
    }, 500)
    return () => clearInterval(dotsInterval)
  }, [])

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % thinkingSteps.length)
    }, 2000)
    return () => clearInterval(stepInterval)
  }, [])

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-background flex items-center justify-center p-8">
      <div className="max-w-2xl w-full">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 border border-gray-200 dark:border-gray-700">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center text-white text-sm font-semibold shrink-0 animate-pulse">
              AI
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Thinking</h3>
                <div className="flex gap-1">
                  <span
                    className={`w-2 h-2 rounded-full bg-gray-400 transition-opacity ${dots >= 1 ? "opacity-100" : "opacity-30"}`}
                  />
                  <span
                    className={`w-2 h-2 rounded-full bg-gray-400 transition-opacity ${dots >= 2 ? "opacity-100" : "opacity-30"}`}
                  />
                  <span
                    className={`w-2 h-2 rounded-full bg-gray-400 transition-opacity ${dots >= 3 ? "opacity-100" : "opacity-30"}`}
                  />
                </div>
              </div>

              <div className="mb-4 min-h-[24px]">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 animate-fade-in">
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-pulse" />
                  <span key={currentStep} className="animate-fade-in">
                    {thinkingSteps[currentStep]}
                  </span>
                </div>
              </div>

              <div className="text-xs text-gray-500 dark:text-gray-500 mb-3">Processing {stage}</div>

              <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-gray-400 to-gray-600 rounded-full animate-progress" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
