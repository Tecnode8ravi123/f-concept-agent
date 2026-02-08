"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { AgentState } from "@/lib/websocket-types"
import { CheckCircle2, Loader2, Package, Sparkles } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import MDEditor from '@uiw/react-md-editor'

interface Stage8Props {
  agentState?: AgentState | null
}

export function Stage8CompletionDashboard({ agentState }: Stage8Props) {
  const bomMarkdown = typeof agentState?.bom_markdown === 'string'
    ? agentState.bom_markdown
    : (agentState?.bom_markdown as { bom_markdown?: string } | undefined)?.bom_markdown || ""
  const isLoading = !bomMarkdown

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="p-12 max-w-2xl text-center shadow-2xl border-0 rounded-2xl bg-white">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="mx-auto mb-6"
            >
              <Loader2 className="w-16 h-16 text-indigo-600" />
            </motion.div>
            
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Generating Bill of Materials
            </h2>
            
            <p className="text-gray-600 mb-8 text-lg">
              Our AI is analyzing your final concept and generating a comprehensive BOM report with cost estimates, part numbers, and technical specifications.
            </p>

            <div className="space-y-3 text-left bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-xl">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-3"
              >
                <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse" />
                <span className="text-sm text-gray-700">Processing component breakdown...</span>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="flex items-center gap-3"
              >
                <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse" />
                <span className="text-sm text-gray-700">Calculating cost estimates...</span>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="flex items-center gap-3"
              >
                <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse" />
                <span className="text-sm text-gray-700">Formatting technical specifications...</span>
              </motion.div>
            </div>

            <p className="text-sm text-gray-500 mt-6">
              This may take 30-60 seconds depending on complexity
            </p>
          </Card>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-gradient-to-b from-green-600 to-emerald-600 rounded-full" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-green-700 to-emerald-600 bg-clip-text text-transparent">
              Stage 8: Bill of Materials & Completion
            </h1>
          </div>
          
          <Badge className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 text-sm font-semibold shadow-lg">
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Workflow Complete
          </Badge>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <Card className="p-8 bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 border-2 border-green-200 rounded-2xl shadow-lg print:shadow-none">
              <div className="flex items-start gap-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                  className="bg-gradient-to-br from-green-600 to-emerald-600 rounded-full p-4 shadow-xl"
                >
                  <Sparkles className="w-8 h-8 text-white" />
                </motion.div>
                
                <div className="flex-1">
                  <h2 className="text-3xl font-bold text-gray-900 mb-3">
                    🎉 Engineering Project Complete!
                  </h2>
                  <p className="text-gray-700 text-lg leading-relaxed">
                    Your comprehensive Bill of Materials has been generated. Review the detailed breakdown below.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-white shadow-xl border-0 rounded-2xl">
              <div className="flex items-center gap-3 mb-6">
                <Package className="w-6 h-6 text-indigo-600" />
                <h3 className="text-xl font-bold text-gray-900">BOM Report</h3>
              </div>

              <Card className="p-8 bg-gradient-to-br from-slate-50 to-gray-50 border-l-4 border-l-blue-600 shadow-lg rounded-xl">
                <div data-color-mode="light" className="prose prose-sm max-w-none">
                  <MDEditor.Markdown source={bomMarkdown} />
                </div>
              </Card>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Stage8CompletionDashboard