"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { AgentState } from "@/lib/websocket-types"
import { 
  CheckCircle2, 
  Download, 
  FileText, 
  Loader2, 
  Package, 
  ArrowRight,
  Sparkles,
  Copy,
  Share2,
  PrinterIcon
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useState } from "react"
import MDEditor from '@uiw/react-md-editor'

interface Stage8Props {
  agentState?: AgentState | null
}

export function Stage8CompletionDashboard({ agentState }: Stage8Props) {
  const [copied, setCopied] = useState(false)
  
  // ✅ FIX: Access nested property
  const bomMarkdown = agentState?.bom_markdown?.bom_markdown || ""
  const isLoading = !bomMarkdown

  const handleDownload = () => {
    if (!bomMarkdown) return
    
    const blob = new Blob([bomMarkdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `BOM_Report_${new Date().toISOString().split('T')[0]}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleCopy = () => {
    if (!bomMarkdown) return
    
    navigator.clipboard.writeText(bomMarkdown)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePrint = () => {
    window.print()
  }

  const handleShare = () => {
    if (!bomMarkdown) return
    
    const shareData = {
      title: 'Engineering BOM Report',
      text: 'Check out this Bill of Materials report',
    }
    
    if (navigator.share) {
      navigator.share(shareData).catch(err => console.log('Share failed:', err))
    } else {
      handleDownload()
    }
  }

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
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10 print:hidden">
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

            <Card className="p-6 bg-white shadow-xl border-0 rounded-2xl print:hidden">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Package className="w-6 h-6 text-indigo-600" />
                  <h3 className="text-xl font-bold text-gray-900">BOM Report Actions</h3>
                </div>
                
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopy}
                    className="gap-2 hover:bg-gray-50"
                  >
                    {copied ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy
                      </>
                    )}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrint}
                    className="gap-2 hover:bg-gray-50"
                  >
                    <PrinterIcon className="w-4 h-4" />
                    Print
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleShare}
                    className="gap-2 hover:bg-gray-50"
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </Button>
                  
                  <Button
                    size="sm"
                    onClick={handleDownload}
                    className="gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </Button>
                </div>
              </div>

              {/* BOM Content - same markdown style as Stage 7 */}
              <Card className="p-8 bg-gradient-to-br from-slate-50 to-gray-50 border-l-4 border-l-blue-600 shadow-lg rounded-xl">
                <div data-color-mode="light" className="prose prose-sm max-w-none">
                  <MDEditor.Markdown source={bomMarkdown} />
                </div>
              </Card>
            </Card>

            <Card className="p-8 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border-2 border-blue-200 rounded-2xl shadow-lg">
              <div className="flex items-start gap-4 mb-6">
                <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full p-3 shadow-lg">
                  <ArrowRight className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Next Steps</h3>
                  <p className="text-gray-700">Continue your engineering journey</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <motion.div whileHover={{ scale: 1.02 }} className="p-5 bg-white rounded-xl shadow-md">
                  <h4 className="font-bold text-gray-900 mb-2">Procurement Planning</h4>
                  <p className="text-sm text-gray-600">Source components and negotiate with suppliers</p>
                </motion.div>

                <motion.div whileHover={{ scale: 1.02 }} className="p-5 bg-white rounded-xl shadow-md">
                  <h4 className="font-bold text-gray-900 mb-2">Technical Review</h4>
                  <p className="text-sm text-gray-600">Share with engineering team for validation</p>
                </motion.div>

                <motion.div whileHover={{ scale: 1.02 }} className="p-5 bg-white rounded-xl shadow-md">
                  <h4 className="font-bold text-gray-900 mb-2">Cost Optimization</h4>
                  <p className="text-sm text-gray-600">Analyze and explore alternatives</p>
                </motion.div>

                <motion.div whileHover={{ scale: 1.02 }} className="p-5 bg-white rounded-xl shadow-md">
                  <h4 className="font-bold text-gray-900 mb-2">Documentation</h4>
                  <p className="text-sm text-gray-600">Export and integrate into documentation</p>
                </motion.div>
              </div>
            </Card>

            <div className="flex gap-4 print:hidden">
              <Button
                variant="outline"
                size="lg"
                className="flex-1"
                onClick={() => window.location.reload()}
              >
                Start New Project
              </Button>
              
              <Button
                size="lg"
                onClick={handleDownload}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg"
              >
                <FileText className="w-5 h-5 mr-2" />
                Export Full Report
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Stage8CompletionDashboard