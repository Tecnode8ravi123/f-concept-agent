"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Check, MessageSquare, Loader2, Send } from "lucide-react"
import type { AgentState } from "@/lib/websocket-types"
import MDEditor from '@uiw/react-md-editor'
import { motion } from "framer-motion"

interface Stage6Props {
  selectedConceptIndex?: number | null
  agentState?: AgentState | null
  selectConceptWithFeedback: (conceptIndex: number, feedback?: string) => void
  setIsLoading: (loading: boolean) => void
}

export function Stage6Refinement({
  selectedConceptIndex,
  agentState,
  selectConceptWithFeedback,
  setIsLoading,
}: Stage6Props) {
  const [feedback, setFeedback] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // ✅ FIXED: No default to 0, use null
  const selectedIndex = selectedConceptIndex ?? null
  
  // ✅ Sort concepts the same way as stage-4 (A, B, C) to match UI index
  const sortedConcepts = agentState?.generated_concepts 
    ? [...agentState.generated_concepts].sort((a: any, b: any) => {
        const order = { 'A': 0, 'B': 1, 'C': 2 }
        const aOrder = order[a.variant_id as keyof typeof order] ?? 999
        const bOrder = order[b.variant_id as keyof typeof order] ?? 999
        return aOrder - bOrder
      })
    : []
  
  // Use selected index only if in bounds. No fallback – jo select kiya vahi.
  const indexInBounds = selectedIndex !== null && selectedIndex >= 0 && selectedIndex < sortedConcepts.length
  const validIndex = indexInBounds ? selectedIndex : null
  
  // Get variant at selected index (same sorted order as Stage‑4)
  const selectedVariant = validIndex !== null && sortedConcepts.length > 0
    ? sortedConcepts[validIndex]
    : null

  // ✅ Debug logging
  useEffect(() => {
    console.log('[Stage6] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('[Stage6] Component mounted/updated')
    console.log('[Stage6] selectedConceptIndex prop:', selectedConceptIndex)
    console.log('[Stage6] Original selectedIndex (UI):', selectedIndex)
    console.log('[Stage6] Validated index:', validIndex)
    console.log('[Stage6] Total concepts available:', agentState?.generated_concepts?.length || 0)
    console.log('[Stage6] Sorted concepts count:', sortedConcepts.length)
    
    if (selectedIndex !== null && selectedIndex >= sortedConcepts.length) {
      console.warn('[Stage6] ⚠️ Index out of bounds – no fallback')
      console.warn('[Stage6]   - Selected index:', selectedIndex)
      console.warn('[Stage6]   - Available concepts:', sortedConcepts.length)
    }
    
    if (validIndex !== null && selectedVariant) {
      console.log('[Stage6] ✅ Valid selection – jo select kiya vahi:')
      console.log('[Stage6]   - Index:', validIndex)
      console.log('[Stage6]   - Variant ID:', selectedVariant.variant_id)
      console.log('[Stage6]   - Name:', selectedVariant.name || 'N/A')
      console.log('[Stage6]   - Objective:', selectedVariant.objective || 'N/A')
    } else if (validIndex === null) {
      console.error('[Stage6] ✗ No valid concept available!')
      console.error('[Stage6]   - Requested UI index:', selectedIndex)
      console.error('[Stage6]   - Available concepts:', agentState?.generated_concepts?.length || 0)
      console.error('[Stage6]   - Sorted concepts:', sortedConcepts.length)
    } else {
      console.warn('[Stage6] ⚠️ No concept selected')
    }
    console.log('[Stage6] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  }, [selectedConceptIndex, selectedIndex, validIndex, selectedVariant, agentState?.generated_concepts, sortedConcepts])

  // ✅ Handle submit: Send ONLY concept selection + feedback to backend
  const handleApplyRefinements = () => {
    if (validIndex === null || !selectedVariant) {
      console.error('[Stage6] ✗ Cannot submit - no valid concept selected!')
      alert('Error: No valid concept selected. Please go back and select a concept.')
      return
    }

    const concepts = agentState?.generated_concepts ?? []
    const n = concepts.length

    // Guard: avoid "list index out of range" – index must be 0..n-1
    if (validIndex < 0 || validIndex >= n) {
      console.error('[Stage6] ✗ Invalid index:', validIndex, '| concepts length:', n)
      alert(`Invalid concept index (${validIndex}). Backend has ${n} concept(s). Please go back and select again.`)
      return
    }

    const feedbackToSend = (feedback != null && String(feedback).trim()) ? String(feedback).trim() : "NA"

    // Send: action_start → payload (session_id, index, feedback). Use UI index (0,1,2).
    const indexToSend = validIndex

    console.log('[Stage6] ══════════════════════════')
    console.log('[Stage6] 🎯 Submitting: action_start → payload (session_id, index, feedback)')
    console.log('[Stage6] → Index (UI):', indexToSend, '| Feedback:', feedbackToSend)
    console.log('[Stage6] ══════════════════════════')

    if (!selectConceptWithFeedback) {
      console.error('[Stage6] ✗ selectConceptWithFeedback not provided')
      alert('Error: selectConceptWithFeedback not available.')
      return
    }

    setIsSubmitting(true)
    setIsLoading(true)

    selectConceptWithFeedback(indexToSend, feedbackToSend)

    console.log('[Stage6] ✓ Sent. Backend handles → state_sync → Stage 7 when ready.')
  }

  // ✅ FIXED: Error state - No concept selected
  if (validIndex === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <Card className="p-8 max-w-2xl">
          <div className="text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">No Concept Selected</h2>
            <p className="text-gray-600 mb-6">
              Please go back to Stage 4 and select a concept variant before proceeding to refinement.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-800">
                <strong>Debugging Info:</strong><br />
                selectedConceptIndex: {String(selectedConceptIndex)}<br />
                Available concepts: {agentState?.generated_concepts?.length || 0}<br />
                Sorted concepts: {sortedConcepts.length}
              </p>
            </div>
            <Button 
              onClick={() => window.history.back()} 
              className="mt-6"
              variant="outline"
            >
              ← Go Back to Stage 4
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  // ✅ FIXED: Error state - Invalid index
  if (!selectedVariant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <Card className="p-8 max-w-2xl">
          <div className="text-center">
            <div className="text-6xl mb-4">❌</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Invalid Concept Selection</h2>
            <p className="text-gray-600 mb-6">
              The selected concept (index {selectedIndex}) was not found. {selectedIndex !== null && selectedIndex >= sortedConcepts.length && `Index ${selectedIndex} is out of bounds - only ${sortedConcepts.length} concept(s) available.`}
            </p>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800">
                <strong>Debugging Info:</strong><br />
                Selected index: {String(selectedIndex)}<br />
                Available concepts: {agentState?.generated_concepts?.length || 0}<br />
                Sorted concepts: {sortedConcepts.length}<br />
                Valid indices: {sortedConcepts.length > 0 ? `0 to ${sortedConcepts.length - 1}` : 'none'}
              </p>
            </div>
            <Button 
              onClick={() => window.history.back()} 
              className="mt-6"
              variant="outline"
            >
              ← Go Back to Stage 4
            </Button>
          </div>
        </Card>
      </div>
    )
  }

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
                    <span className="font-semibold">Selected Concept:</span> Index {validIndex} – Variant {selectedVariant.variant_id} – {selectedVariant.objective || selectedVariant.name || 'N/A'}
                  </div>
                </div>
              </Card>
            </div>

            <div className="space-y-8">
              {/* Concept Report */}
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-1.5 h-6 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full" />
                  <h3 className="text-2xl font-bold text-gray-800">Selected Concept Report</h3>
                </div>
                <Card className="p-8 border-l-4 border-l-blue-600 bg-gradient-to-br from-slate-50 to-gray-50 shadow-lg rounded-xl">
                  <div data-color-mode="light" className="prose prose-sm max-w-none">
                    <MDEditor.Markdown
                      source={selectedVariant.report_text || selectedVariant.objective || 'No report available'}
                    />
                  </div>
                </Card>
              </section>

              {/* Feedback Section */}
              <section>
                <Card className="p-6 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 border-2 border-amber-200 rounded-xl shadow-md">
                  <div className="flex items-start gap-3 mb-4">
                    <MessageSquare className="w-6 h-6 text-amber-600 shrink-0" />
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-800 mb-1">
                        Provide Feedback for Refinement
                      </h3>
                      <p className="text-sm text-gray-600">
                        Describe any modifications, improvements, or concerns you'd like to address
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Optional - leave blank to proceed without changes
                      </p>
                    </div>
                  </div>

                  <Textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    disabled={isSubmitting}
                    placeholder="Example: 'Can we increase the daily output to 1000L/day? I'm concerned about battery life in high-temperature conditions...'"
                    className="min-h-32 bg-white border-amber-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-200 rounded-lg"
                  />

                  {/* Character count helper */}
                  <div className="mt-2 text-xs text-gray-500 text-right">
                    {feedback.length} characters
                  </div>
                </Card>
              </section>

              {/* Info Card - What gets sent */}
              <Card className="p-4 bg-blue-50 border-blue-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <Send className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-900">
                    <p className="font-semibold mb-1">What gets sent to the backend:</p>
                    <ul className="list-disc list-inside space-y-1 text-blue-800">
                      <li>Type: <span className="font-mono font-bold">action_start</span></li>
                      <li>Payload: <span className="font-mono">session_id</span>, <span className="font-mono">selected_concept_index</span>, <span className="font-mono">concept_feedback</span></li>
                      <li>Index sent: <span className="font-mono font-bold">{validIndex}</span></li>
                      <li>Variant ID: <span className="font-mono">{selectedVariant?.variant_id ?? 'N/A'}</span></li>
                      <li>Feedback: <span className="font-mono">{(feedback != null && String(feedback).trim()) ? feedback.trim() : 'NA'}</span></li>
                    </ul>
                  </div>
                </div>
              </Card>

              {/* Submit Button */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex gap-4 pt-4"
              >
                <Button
                  onClick={handleApplyRefinements}
                  disabled={isSubmitting}
                  size="lg"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing Your Refinement...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5 mr-2" />
                      Continue to Image Generation →
                    </>
                  )}
                </Button>
              </motion.div>

              {/* Loading Status */}
              {isSubmitting && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="p-4 bg-indigo-50 border-indigo-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
                      <div>
                        <p className="text-indigo-900 font-medium">
                          Backend is processing your selection...
                        </p>
                        <p className="text-sm text-indigo-700 mt-1">
                          Your feedback is being incorporated into the image generation process
                        </p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

export default Stage6Refinement