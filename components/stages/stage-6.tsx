"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Check, MessageSquare, AlertCircle } from "lucide-react"
import { robotVariants } from "@/lib/variants-data"
import type { AgentState } from "@/lib/websocket-types"
import MDEditor from '@uiw/react-md-editor';
import { motion } from "framer-motion"

interface Stage6Props {
  onNext: () => void
  selectedConceptIndex?: number | null
  agentState?: AgentState | null
  submitConceptFeedback: (feedback: string) => void
}

export function Stage6Refinement({
  onNext,
  selectedConceptIndex,
  agentState,
  submitConceptFeedback,
}: Stage6Props) {
  const [feedback, setFeedback] = useState("")
  const [priority, setPriority] = useState("moderate")

  const handleApplyRefinements = () => {
    // Submit feedback via WebSocket if available
    if (feedback.trim() && submitConceptFeedback) {
      submitConceptFeedback(feedback)
    }
    onNext()
  }

  const selectedIndex = selectedConceptIndex ?? 0
  const selectedVariant = robotVariants[selectedIndex]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              Stage 6: Concept Refinement & Feedback
            </h1>
          </div>
          <div className="flex gap-2">
            <Button variant="default" size="sm" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md">
              Refine
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="p-10 bg-white shadow-2xl border-0 rounded-2xl">
            <div className="mb-8">
              <h2 className="text-4xl font-bold mb-3 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Refine Your Selected Concept
              </h2>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: 128 }}
                transition={{ delay: 0.2 }}
                className="h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-full mb-6" 
              />

              <Card className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200 rounded-xl shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="bg-green-600 rounded-full p-1">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                  <div className="text-green-900">
                    <span className="font-semibold">Selected Concept:</span> Variant {selectedVariant.variant_id} - {selectedVariant.objective}
                  </div>
                </div>
              </Card>
            </div>

            <div className="space-y-8">
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-1.5 h-6 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full" />
                  <h3 className="text-2xl font-bold text-gray-800">Selected Concept Report</h3>
                </div>
                <Card className="p-8 border-l-4 border-l-blue-600 bg-gradient-to-br from-slate-50 to-gray-50 shadow-lg rounded-xl">
                  <div data-color-mode="light" className="prose prose-sm max-w-none">
                    <MDEditor.Markdown source={selectedVariant.report_text} />
                  </div>
                </Card>
              </section>

              <section>
                <Card className="p-6 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 border-2 border-amber-200 rounded-xl shadow-md">
                  <div className="flex items-start gap-3 mb-4">
                    <MessageSquare className="w-6 h-6 text-amber-600 shrink-0" />
                    <div>
                      <h3 className="text-lg font-bold text-gray-800 mb-1">Provide Feedback for Refinement</h3>
                      <p className="text-sm text-gray-600">
                        Describe any modifications, improvements, or concerns (Optional)
                      </p>
                    </div>
                  </div>

                  <Textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Example: 'Can we increase the daily output to 1000L/day? I'm concerned about battery life in high-temperature conditions...'"
                    className="min-h-24 mb-4 bg-white border-amber-200 focus:border-amber-400 rounded-lg"
                  />

                  <div>
                    <Label className="text-sm font-semibold mb-2 block text-gray-700">Priority Level:</Label>
                    <RadioGroup value={priority} onValueChange={setPriority} className="flex gap-4">
                      <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg border-2 border-gray-200 hover:border-blue-400 transition-colors cursor-pointer">
                        <RadioGroupItem value="minor" id="minor" />
                        <Label htmlFor="minor" className="cursor-pointer text-sm font-medium">
                          Minor tweaks
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg border-2 border-gray-200 hover:border-blue-400 transition-colors cursor-pointer">
                        <RadioGroupItem value="moderate" id="moderate" />
                        <Label htmlFor="moderate" className="cursor-pointer text-sm font-medium">
                          Moderate refinement
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg border-2 border-gray-200 hover:border-blue-400 transition-colors cursor-pointer">
                        <RadioGroupItem value="major" id="major" />
                        <Label htmlFor="major" className="cursor-pointer text-sm font-medium">
                          Major revision
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                </Card>
              </section>

              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex gap-4 pt-4"
              >
                <Button 
                  onClick={handleApplyRefinements} 
                  size="lg" 
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 text-white"
                >
                  Apply Refinements & Continue →
                </Button>
              </motion.div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

export default Stage6Refinement