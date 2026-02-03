"use client"

import React, { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Loader2, Search, Database, Brain, CheckCircle2, Zap } from "lucide-react"
import type { AgentState } from "@/lib/websocket-types"
import { motion } from "framer-motion"

interface Stage3Props {
  onNext: () => void
  agentState?: AgentState | null
  isConnected?: boolean
  currentStatus?: string
}

export default function Stage3DeepResearch({ onNext, agentState, isConnected = true, currentStatus }: Stage3Props) {
  const [currentProcessingStage, setCurrentProcessingStage] = useState(0)

  // ✅ ONLY log backend state - DON'T DISPLAY ANYTHING
  useEffect(() => {
    if (agentState) {
      console.log('[Stage3] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      console.log('[Stage3] Backend state received (NOT displayed to user)')
      console.log('[Stage3] last_completed_stage:', agentState.last_completed_stage)
      console.log('[Stage3] start_at:', agentState.start_at)
      console.log('[Stage3] research_report length:', agentState.research_report?.length || 0)
      console.log('[Stage3] generated_concepts:', agentState.generated_concepts?.length || 0)
      console.log('[Stage3] Auto-transition will be handled by page.tsx')
      console.log('[Stage3] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    }
  }, [agentState])

  // Processing stages - PURE UI ANIMATION ONLY
  const processingStages = [
    { icon: Search, label: "Searching Internet", description: "Gathering information from web sources" },
    { icon: Database, label: "Querying VectorDB", description: "Accessing knowledge base" },
    { icon: Brain, label: "Analyzing Data", description: "Processing and synthesizing information" },
    { icon: Sparkles, label: "Generating Report", description: "Creating comprehensive research report" },
  ]

  // Cycle through animation stages
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentProcessingStage((prev) => (prev + 1) % processingStages.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [processingStages.length])

  // ✅ ONLY SHOW LOADING - NOTHING FROM BACKEND
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-indigo-50"
    >
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-gradient-to-b from-purple-600 to-indigo-600 rounded-full" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              Stage 3: Deep Research
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={isConnected ? "default" : "destructive"} className={isConnected ? "bg-green-500" : "bg-red-500"}>
              {isConnected ? "Connected" : "Disconnected"}
            </Badge>
            <Badge className="bg-purple-100 text-purple-700 animate-pulse">
              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              Processing
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content - ONLY LOADING ANIMATION */}
      <div className="max-w-6xl mx-auto p-6 flex items-center justify-center min-h-[calc(100vh-200px)]">
        <Card className="p-12 bg-white shadow-2xl border-0 rounded-2xl w-full max-w-3xl">
          
          {/* Animated Icon */}
          <div className="text-center mb-8">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="inline-block mb-6"
            >
              <div className="p-6 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full">
                <Sparkles className="w-16 h-16 text-purple-600" />
              </div>
            </motion.div>

            <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-4">
              Deep Research in Progress
            </h2>

            <p className="text-gray-600 text-lg mb-8">
              AI is conducting comprehensive research using advanced algorithms
            </p>
          </div>

          {/* Processing Stages Animation */}
          <div className="space-y-4 mb-8">
            {processingStages.map((stage, index) => {
              const Icon = stage.icon
              const isActive = index === currentProcessingStage
              const isCompleted = index < currentProcessingStage

              return (
                <motion.div
                  key={stage.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={`p-4 transition-all duration-500 ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-300 shadow-lg scale-105'
                      : isCompleted
                        ? 'bg-green-50 border-green-200'
                        : 'bg-gray-50 border-gray-200'
                  }`}>
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-full transition-all ${
                        isActive
                          ? 'bg-purple-600 animate-pulse'
                          : isCompleted
                            ? 'bg-green-600'
                            : 'bg-gray-400'
                      }`}>
                        {isActive ? (
                          <Loader2 className="w-6 h-6 text-white animate-spin" />
                        ) : isCompleted ? (
                          <CheckCircle2 className="w-6 h-6 text-white" />
                        ) : (
                          <Icon className="w-6 h-6 text-white" />
                        )}
                      </div>

                      <div className="flex-1">
                        <h3 className={`font-bold text-lg ${
                          isActive ? 'text-purple-900' : isCompleted ? 'text-green-900' : 'text-gray-600'
                        }`}>
                          {stage.label}
                        </h3>
                        <p className={`text-sm ${
                          isActive ? 'text-purple-700' : isCompleted ? 'text-green-700' : 'text-gray-500'
                        }`}>
                          {stage.description}
                        </p>
                      </div>

                      {isActive && (
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        >
                          <Zap className="w-6 h-6 text-purple-600" />
                        </motion.div>
                      )}
                    </div>
                  </Card>
                </motion.div>
              )
            })}
          </div>

          {/* Status Message */}
          <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <div className="flex items-center gap-3">
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
              <div className="flex-1">
                <p className="text-blue-900 font-medium">
                  {currentStatus || "Conducting deep research and analysis..."}
                </p>
                {!isConnected && (
                  <p className="text-sm text-orange-600 mt-1">
                    ⚠️ Connection lost - Auto-reconnecting...
                  </p>
                )}
              </div>
            </div>
          </Card>

          {/* Info Message */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              This may take 2-5 minutes. Please wait while the backend processes your request.
            </p>
            {!isConnected && (
              <Card className="p-3 bg-orange-50 border-orange-200 mt-3">
                <p className="text-xs text-orange-800">
                  💡 Backend continues working even if disconnected. Auto-reconnecting...
                </p>
              </Card>
            )}
          </div>
        </Card>
      </div>
    </motion.div>
  )
}