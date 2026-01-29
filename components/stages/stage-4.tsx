"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Lightbulb, ArrowLeft, CheckCircle2, Sparkles, TrendingUp, DollarSign, Zap, Loader2, ImageOff, ArrowRight } from "lucide-react"
import Image from "next/image"
import MDEditor from '@uiw/react-md-editor'
import type { AgentState } from "@/lib/websocket-types"
import { motion } from "framer-motion"

const transformBackendConcept = (backendConcept: any, index: number): any => {
  return {
    concept_id: index,
    array_index: index,
    name: backendConcept.name || `Concept ${String.fromCharCode(65 + index)}`,
    architecture: backendConcept.objective || backendConcept.architecture || 'Engineering Solution',
    features: backendConcept.features || ['Advanced features', 'High performance', 'Optimized design'],
    cost: backendConcept.cost || 'Contact for quote',
    pros: backendConcept.pros || "High performance and reliability",
    cons: backendConcept.cons || "Some environmental constraints",
    thumbnail_url: backendConcept.thumbnail_url,
    icon: backendConcept.icon || '🤖',
    report_text: backendConcept.report_text || '',
    variant_id: backendConcept.variant_id,
    objective: backendConcept.objective,
    source_keys_used: backendConcept.source_keys_used,
  }
}

interface Stage4Props {
  onNext: () => void
  agentState?: AgentState | null
  onSelectConcept?: (index: number) => void
}

export default function Stage4ConceptVariants({ onNext, agentState, onSelectConcept }: Stage4Props) {
  const [selectedConceptIndex, setSelectedConceptIndex] = useState<number | null>(null)
  const [viewMode, setViewMode] = useState<"list" | "detail">("list")
  const [detailedConceptIndex, setDetailedConceptIndex] = useState<number | null>(null)
  
  const [concepts, setConcepts] = useState<any[]>([])

  // Use only current backend concepts – no merge. Same count as backend.
  // Sorted A, B, C so index 0 = first variant, 1 = second, etc. Jo select kiya vahi refinement me.
  useEffect(() => {
    console.log('[Stage4] ══════════════════════════════════════')
    console.log('[Stage4] Processing concepts from backend')
    console.log('[Stage4] Backend concepts count:', agentState?.generated_concepts?.length || 0)
    
    if (!agentState?.generated_concepts || agentState.generated_concepts.length === 0) {
      console.log('[Stage4] No concepts - clearing')
      setConcepts([])
      return
    }
    
    // Log all backend concepts
    agentState.generated_concepts.forEach((c: any, i: number) => {
      console.log(`[Stage4] Backend concept ${i}:`, {
        variant_id: c.variant_id,
        objective: c.objective?.substring(0, 50) || 'N/A',
        has_report: !!c.report_text
      })
    })
    
    const raw = agentState.generated_concepts.map((concept: any, i: number) =>
      transformBackendConcept(concept, i)
    )
    
    console.log('[Stage4] Raw concepts after transform:', raw.length)
    raw.forEach((c, i) => {
      console.log(`[Stage4] Raw concept ${i}:`, { variant_id: c.variant_id, array_index: c.array_index })
    })
    
    const sorted = [...raw].sort((a, b) => {
      const order = { A: 0, B: 1, C: 2 }
      const aO = order[a.variant_id as keyof typeof order] ?? 999
      const bO = order[b.variant_id as keyof typeof order] ?? 999
      return aO - bO
    })
    
    console.log('[Stage4] Sorted concepts:', sorted.length)
    sorted.forEach((c, i) => {
      console.log(`[Stage4] Sorted concept ${i}:`, { variant_id: c.variant_id, array_index: c.array_index })
    })
    
    const final = sorted.map((c, i) => ({ ...c, concept_id: i, array_index: i }))
    
    console.log('[Stage4] Final concepts to display:', final.length)
    final.forEach((c, i) => {
      console.log(`[Stage4] Final concept ${i}:`, { variant_id: c.variant_id, array_index: c.array_index, name: c.name })
    })
    console.log('[Stage4] ══════════════════════════════════════')
    
    setConcepts(final)
  }, [agentState?.generated_concepts])

  // Restore previous selection
  useEffect(() => {
    if (agentState?.selected_concept_index !== undefined && agentState.selected_concept_index !== null) {
      setSelectedConceptIndex(agentState.selected_concept_index)
    }
  }, [agentState?.selected_concept_index])

  const getConceptIcon = (concept: any) => concept.icon || '💡'

  const getConceptThumbnail = (arrayIndex: number, variantId?: string) => {
    if (agentState?.concept_thumbnails) {
      const thumbnailKey = variantId 
        ? `concept_${variantId === 'A' ? 1 : variantId === 'B' ? 2 : 3}` 
        : `concept_${arrayIndex + 1}`
      
      const thumbnailPath = agentState.concept_thumbnails[thumbnailKey as keyof typeof agentState.concept_thumbnails]
      
      if (thumbnailPath) {
        if (thumbnailPath.startsWith('artifacts/')) {
          const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || 'https://concept-agent-api.tecnod8.me'
          return `${apiBaseUrl}/${thumbnailPath}`
        }
        return thumbnailPath
      }
    }
    return null
  }

  const handleViewDetails = (arrayIndex: number) => {
    setDetailedConceptIndex(arrayIndex)
    setViewMode("detail")
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleBack = () => {
    setViewMode("list")
    setDetailedConceptIndex(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ✅ FIXED: Simple selection - NO backend call, just move to next stage
  const handleSelectAndProceed = (arrayIndex: number) => {
    const selectedConcept = concepts[arrayIndex]
    
    console.log('[Stage4] ══════════════════════════════════════')
    console.log('[Stage4] ✅ USER SELECTED CONCEPT')
    console.log('[Stage4] Selected UI index:', arrayIndex)
    console.log('[Stage4] Variant ID:', selectedConcept?.variant_id)
    console.log('[Stage4] Concept name:', selectedConcept?.name)
    console.log('[Stage4] ══════════════════════════════════════')
    console.log('[Stage4] ⚠️ IMPORTANT: NO BACKEND CALL!')
    console.log('[Stage4] → This is frontend-only selection')
    console.log('[Stage4] → Moving directly to next stage (Refinement)')
    console.log('[Stage4] ══════════════════════════════════════')
    
    // ✅ Step 1: Update local state
    setSelectedConceptIndex(arrayIndex)
    
    // ✅ Step 2: Pass UI INDEX (0, 1, 2) to parent - this matches what user sees
    // We'll find the backend concept by variant_id in stage-6
    if (onSelectConcept) {
      onSelectConcept(arrayIndex)
    }
    
    // ✅ Step 3: DO NOT call onNext - parent handleSelectConcept handles transition
    // This prevents any processing screen from showing
    
    console.log('[Stage4] ✓ UI index passed to parent:', arrayIndex)
    console.log('[Stage4] ✓ Parent will handle stage transition')
    console.log('[Stage4] ✓ No backend call, no processing screen')
    console.log('[Stage4] ══════════════════════════════════════')
  }

  const currentConcept = detailedConceptIndex !== null ? concepts[detailedConceptIndex] : null

  if (concepts.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <Card className="p-8 max-w-md">
          <div className="text-center">
            <Loader2 className="w-12 h-12 mx-auto mb-4 text-blue-600 animate-spin" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Waiting for Concepts</h3>
            <p className="text-gray-600 text-sm">Backend is generating concept variants...</p>
          </div>
        </Card>
      </div>
    )
  }

  // Detail view
  if (viewMode === "detail" && currentConcept) {
    const reportText = currentConcept.report_text || currentConcept.architecture || "No detailed report available."
    const thumbnailUrl = getConceptThumbnail(currentConcept.array_index, currentConcept.variant_id)

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <div className="flex items-center gap-3">
              <div className="text-4xl">{getConceptIcon(currentConcept)}</div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                {currentConcept.name}
              </h1>
              <Badge className="bg-indigo-100 text-indigo-700">
                Variant {currentConcept.variant_id} - Index: {currentConcept.array_index}
              </Badge>
            </div>
            <Button variant="outline" size="sm" onClick={handleBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to All Concepts
            </Button>
          </div>
        </header>

        <div className="max-w-5xl mx-auto p-6">
          <Card className="p-8 bg-white shadow-2xl border-0 rounded-2xl">
            <div className="mb-8">
              {thumbnailUrl ? (
                <div className="relative w-full aspect-video bg-gray-100 rounded-2xl overflow-hidden mb-6">
                  <Image src={thumbnailUrl} alt={currentConcept.name} fill className="object-cover" priority />
                </div>
              ) : (
                <div className="relative w-full aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl overflow-hidden mb-6 flex items-center justify-center">
                  <div className="text-center">
                    <ImageOff className="w-16 h-16 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">Thumbnail generating...</p>
                  </div>
                </div>
              )}
              <div className="h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-full mb-4" />
              <Badge className="bg-blue-100 text-blue-700">
                <Zap className="w-3 h-3 mr-1" />
                {currentConcept.architecture}
              </Badge>
            </div>

            <Card className="p-8 bg-gradient-to-br from-slate-50 to-gray-50 mb-8 border-0 shadow-lg rounded-xl">
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp className="w-5 h-5 text-indigo-600" />
                <h3 className="text-xl font-bold text-gray-800">Concept Report</h3>
              </div>
              <div data-color-mode="light" className="prose prose-sm max-w-none">
                <MDEditor.Markdown source={reportText} />
              </div>
            </Card>

            <div className="flex gap-3">
              <Button onClick={handleBack} size="lg" variant="outline" className="flex-1">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to List
              </Button>
              
              <Button
                onClick={() => handleSelectAndProceed(currentConcept.array_index)}
                size="lg"
                className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
              >
                <CheckCircle2 className="w-5 h-5 mr-2" />
                Select & Continue
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </Card>
        </div>
      </motion.div>
    )
  }

  // List view
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              Stage 4: Engineering Concept Variants
            </h1>
          </div>
          <Badge className="bg-green-100 text-green-700">
            <CheckCircle2 className="w-4 h-4 mr-1" />
            {concepts.length} Concepts Ready
          </Badge>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        <Card className="p-8 bg-white shadow-2xl border-0 rounded-2xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              {concepts.length} Concept Variants
            </h2>
            <Badge className="bg-green-100 text-green-700">
              <Sparkles className="w-4 h-4 mr-1" />
              Backend Generated
            </Badge>
          </div>

          <Card className="p-4 bg-amber-50 border-amber-200 mb-6 rounded-xl">
            <div className="flex gap-3 text-amber-900">
              <Lightbulb className="w-5 h-5 text-amber-600" />
              <div>
                <span className="font-semibold">Selection Guide:</span> Review each concept. 
                Click <strong>"Read Full Details"</strong> to see the complete report, or 
                click <strong>"Select & Continue"</strong> to proceed to refinement stage.
              </div>
            </div>
          </Card>

          {/* Debug info */}
          <Card className="p-3 bg-blue-50 border-blue-200 mb-4 rounded-lg">
            <p className="text-xs text-blue-800">
              <strong>Debug:</strong> Backend concepts: {agentState?.generated_concepts?.length || 0} | 
              Displayed concepts: {concepts.length} | 
              Variants: {concepts.map(c => c.variant_id).join(', ') || 'none'}
            </p>
          </Card>

          <div className="grid md:grid-cols-3 gap-6 mb-6">
            {concepts.length === 0 ? (
              <div className="col-span-3 text-center py-8 text-gray-500">
                No concepts to display
              </div>
            ) : (
              concepts.map((concept, arrayIndex) => {
                const thumbnailUrl = getConceptThumbnail(arrayIndex, concept.variant_id)
                
                return (
                  <Card
                    key={`concept-${concept.variant_id}-${arrayIndex}`}
                    className="p-6 transition-all hover:shadow-2xl flex flex-col h-full border-2 rounded-xl relative border-gray-200 bg-white"
                  >
                    <div className="absolute top-2 left-2 bg-indigo-600 text-white text-xs px-2 py-1 rounded-full z-10">
                      Variant {concept.variant_id} | Index: {arrayIndex}
                    </div>

                  {thumbnailUrl ? (
                    <div className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden mb-4">
                      <Image src={thumbnailUrl} alt={concept.name} fill className="object-cover" />
                    </div>
                  ) : (
                    <div className="relative aspect-square bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl overflow-hidden mb-4 flex items-center justify-center">
                      <ImageOff className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    </div>
                  )}

                  <div className="text-4xl mb-3">{getConceptIcon(concept)}</div>
                  <h3 className="text-xl font-bold mb-3 text-gray-900">{concept.name}</h3>

                  <div className="space-y-3 flex-grow">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Zap className="w-4 h-4 text-indigo-600" />
                        <p className="text-xs font-semibold text-gray-600">Architecture:</p>
                      </div>
                      <p className="text-sm text-gray-800 pl-6">{concept.architecture}</p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-4 h-4 text-indigo-600" />
                        <p className="text-xs font-semibold text-gray-600">Key Features:</p>
                      </div>
                      <ul className="space-y-1 pl-6">
                        {concept.features.slice(0, 3).map((feature: string, i: number) => (
                          <li key={i} className="text-sm flex items-start gap-2">
                            <span className="text-blue-600">•</span>
                            <span className="text-gray-700">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <DollarSign className="w-4 h-4 text-green-600" />
                        <p className="text-xs font-semibold text-gray-600">Cost:</p>
                      </div>
                      <Badge className="bg-green-100 text-green-700 ml-6">{concept.cost}</Badge>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 mt-4">
                    <Button onClick={() => handleViewDetails(arrayIndex)} size="sm" variant="outline" className="w-full">
                      Read Full Details →
                    </Button>
                    
                    <Button
                      onClick={() => handleSelectAndProceed(arrayIndex)}
                      size="sm"
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Select & Continue
                    </Button>
                  </div>
                </Card>
              )
              })
            )}
          </div>

          <Card className="p-4 bg-blue-50 border-blue-200 rounded-xl">
            <p className="text-sm text-blue-900 font-semibold mb-3 text-center">
              Quick Selection - Choose any concept to proceed:
            </p>
            <div className="flex gap-3">
              {concepts.map((concept, arrayIndex) => (
                <Button
                  key={arrayIndex}
                  onClick={() => handleSelectAndProceed(arrayIndex)}
                  size="lg"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                >
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  Select Concept {String.fromCharCode(65 + arrayIndex)}
                </Button>
              ))}
            </div>
          </Card>
        </Card>
      </div>
    </motion.div>
  )
}