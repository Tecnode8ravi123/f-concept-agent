"use client"

import React, { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, CheckCircle2, FileText, Sparkles, TrendingUp, Loader2, Search, Database, Brain, Zap } from "lucide-react"
import type { AgentState } from "@/lib/websocket-types"
import MDEditor from '@uiw/react-md-editor'
import { motion } from "framer-motion"

interface Stage3Props {
  onNext: () => void
  agentState?: AgentState | null
  isConnected?: boolean
  currentStatus?: string
}

export default function Stage3DeepResearch({ onNext, agentState, isConnected = true, currentStatus }: Stage3Props) {
  const [currentProcessingStage, setCurrentProcessingStage] = useState(0)

  // Check if research is complete based on WebSocket data
  // Backend will send research_report when complete
  const researchComplete = agentState?.research_report && agentState.research_report.length > 100
  const researchReport = agentState?.research_report || ""
  const researched_data = agentState?.researched_data

  // ✅ Monitor backend state changes
  useEffect(() => {
    if (agentState) {
      console.log('[Stage3] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      console.log('[Stage3] Backend State Update:')
      console.log('[Stage3] last_completed_stage:', agentState.last_completed_stage)
      console.log('[Stage3] pending_user_action:', agentState.pending_user_action)
      console.log('[Stage3] waiting_for_user:', agentState.waiting_for_user)
      console.log('[Stage3] research_report length:', agentState.research_report?.length || 0)
      console.log('[Stage3] isConnected:', isConnected)
      console.log('[Stage3] currentStatus:', currentStatus)
      console.log('[Stage3] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    }
  }, [agentState, isConnected, currentStatus])

  // Processing stages for animation (purely UI, no real data)
  const processingStages = [
    { icon: Search, label: "Searching Internet", description: "Gathering information from web sources" },
    { icon: Database, label: "Querying VectorDB (Qdrant)", description: "Accessing knowledge base" },
    { icon: Brain, label: "Analyzing Data", description: "Processing and synthesizing information" },
    { icon: Sparkles, label: "Generating Report", description: "Creating comprehensive research report" },
  ]

  // Cycle through processing stages (just for animation)
  useEffect(() => {
    if (!researchComplete) {
      const interval = setInterval(() => {
        setCurrentProcessingStage((prev) => (prev + 1) % processingStages.length)
      }, 3000) // Change stage every 3 seconds

      return () => clearInterval(interval)
    }
  }, [researchComplete, processingStages.length])

  // PROCESSING STATE - Show only processing indicators
  // Wait for backend to send research_report via WebSocket
  if (!researchComplete) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-indigo-50"
      >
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

        <div className="max-w-6xl mx-auto p-6 flex items-center justify-center min-h-[calc(100vh-200px)]">
          <Card className="p-12 bg-white shadow-2xl border-0 rounded-2xl w-full max-w-3xl">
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
                Our AI agent is conducting comprehensive research using Gemini Deep Research
              </p>
            </div>

            {/* Processing Stages - Pure UI Animation */}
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
                    <Card className={`p-4 transition-all duration-500 ${isActive
                      ? 'bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-300 shadow-lg scale-105'
                      : isCompleted
                        ? 'bg-green-50 border-green-200'
                        : 'bg-gray-50 border-gray-200'
                      }`}>
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-full transition-all ${isActive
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
                          <h3 className={`font-bold text-lg ${isActive ? 'text-purple-900' : isCompleted ? 'text-green-900' : 'text-gray-600'
                            }`}>
                            {stage.label}
                          </h3>
                          <p className={`text-sm ${isActive ? 'text-purple-700' : isCompleted ? 'text-green-700' : 'text-gray-500'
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

            {/* Status Message from WebSocket */}
            <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
              <div className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                <div className="flex-1">
                  <p className="text-blue-900 font-medium">
                    {currentStatus || agentState?.pending_user_action || "Conducting deep research and analysis..."}
                  </p>
                  {!isConnected && (
                    <p className="text-sm text-orange-600 mt-1">
                      ⚠️ Connection lost - Auto-reconnecting... Backend processing continues.
                    </p>
                  )}
                </div>
              </div>
            </Card>

            <div className="mt-6 text-center space-y-4">
              <p className="text-sm text-gray-500">
                {isConnected 
                  ? "Backend is processing your request. This may take 7-8 minutes..."
                  : "Connection lost - attempting to reconnect. Backend processing continues in the background."
                }
              </p>
              {!isConnected && (
                <Card className="p-3 bg-orange-50 border-orange-200">
                  <p className="text-sm text-orange-800">
                    💡 Don't worry! If the WebSocket disconnects during processing, it will automatically reconnect.
                    The backend continues working and you'll receive all updates once reconnected.
                  </p>
                </Card>
              )}
            </div>
          </Card>
        </div>
      </motion.div>
    )
  }

  // COMPLETED STATE - Show research results from WebSocket
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-indigo-50"
    >
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-gradient-to-b from-purple-600 to-indigo-600 rounded-full" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              Stage 3: Deep Research
            </h1>
          </div>
          <Badge className="bg-green-100 text-green-700">
            <CheckCircle2 className="w-4 h-4 mr-1" />
            Research Complete
          </Badge>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <Card className="p-8 bg-white shadow-2xl border-0 rounded-2xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-xl">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Comprehensive Research Report
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  In-depth analysis and technical findings
                </p>
              </div>
            </div>
          </div>

          <Card className="p-4 bg-blue-50 border-blue-200 mb-6 rounded-xl">
            <div className="flex gap-3 text-blue-900">
              <FileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Research Overview:</span> This comprehensive report
                contains detailed technical specifications, industry best practices, cost breakdowns,
                and implementation guidelines based on extensive research.
              </div>
            </div>
          </Card>

          {/* Research Report Content from WebSocket */}
          <Card className="p-8 bg-gradient-to-br from-slate-50 to-gray-50 mb-6 border-0 shadow-lg rounded-xl">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              <h3 className="text-xl font-bold text-gray-800">Research Findings</h3>
            </div>
            <div data-color-mode="light" className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-li:text-gray-700">
              <MDEditor.Markdown source={researchReport} />
            </div>
          </Card>

          {/* Data Sources Section from WebSocket */}
          {researched_data?.sources && researched_data.sources.length > 0 && (
            <Card className="p-6 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200 mb-6 rounded-xl">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-600" />
                Research Sources ({researched_data.sources.length})
              </h3>
              <div className="grid gap-3">
                {researched_data.sources.slice(0, 10).map((source, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-white rounded-lg">
                    <Badge className="bg-amber-100 text-amber-700 flex-shrink-0">
                      {index + 1}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm">{source.title}</p>
                      {source.description && (
                        <p className="text-xs text-gray-600 mt-1 line-clamp-2">{source.description}</p>
                      )}
                      {source.year && (
                        <Badge variant="outline" className="mt-2 text-xs">
                          {source.year}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Next Stage Button */}
          <div className="flex justify-end gap-4">
            <Button
              onClick={onNext}
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-8"
            >
              <CheckCircle2 className="w-5 h-5 mr-2" />
              Next: Concept Generation
            </Button>
          </div>
        </Card>
      </div>
    </motion.div>
  )
}
