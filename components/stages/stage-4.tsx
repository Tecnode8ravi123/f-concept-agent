"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { robotVariants } from "@/lib/variants-data"
import { Lightbulb, ArrowLeft, CheckCircle2, Sparkles, TrendingUp, DollarSign, Zap } from "lucide-react"
import Image from "next/image"
import MDEditor from '@uiw/react-md-editor'
import type { AgentState } from "@/lib/websocket-types"
import { motion } from "framer-motion"

const extractName = (reportText: string) => {
  const titleMatch = reportText.match(/\*\*(System Series|FANUC SR-Series|High-Capacity|Project Report):?\s*(.+?)\*\*/)
  if (titleMatch) return titleMatch[2]
  const altMatch = reportText.match(/\*\*(.+?)\*\*/)
  return altMatch ? altMatch[1] : "Robot Variant"
}

const extractFeatures = (reportText: string) => {
  const advantagesMatch = reportText.match(/### 6\. Advantages and Unique Selling Points\s*\n([\s\S]*?)\n\n### 7\./)
  if (!advantagesMatch) return ["High performance", "Reliable"]
  const advantages = advantagesMatch[1]
  return advantages.split(/\*\s+/).filter(f => f.trim()).map(f => {
    let cleaned = f.replace(/^[\*\s]+/, '').replace(/[\*\s]+$/, '')
    cleaned = cleaned.replace(/\*\*(.*?)\*\*/g, '$1')
    return cleaned.trim()
  })
}

const extractCost = (reportText: string) => {
  const costMatch = reportText.match(/### 8\. Cost Estimate\s*\n\*\*([^*]+)\*\*/)
  return costMatch ? costMatch[1] : "Medium"
}

interface Stage4Props {
  onNext: () => void
  agentState?: AgentState | null
  onSelectConcept?: (index: number) => void
}

export default function Stage4ConceptVariants({ onNext, agentState, onSelectConcept }: Stage4Props) {
  const [selectedConcept, setSelectedConcept] = useState<number | null>(null)
  const [viewMode, setViewMode] = useState<"list" | "detail">("list")
  const [detailedConcept, setDetailedConcept] = useState<number | null>(null)

  const concepts = agentState?.generated_concepts || robotVariants.map((variant, i) => ({
    concept_id: i,
    name: extractName(variant.report_text),
    architecture: variant.objective,
    features: extractFeatures(variant.report_text),
    cost: extractCost(variant.report_text),
    pros: "High performance and reliability",
    cons: "Some environmental constraints",
    thumbnail_url: undefined,
    icon: '🤖',
  }))

  const getConceptIcon = (concept: any) => concept.icon || '💡'

  const conceptImages: Record<number, string> = {
    0: "/1e83f5f8-9ad7-4411-8249-9b58a7f6d349_concept_1.png",
    1: "/1e83f5f8-9ad7-4411-8249-9b58a7f6d349_concept_2.png",
    2: "/1e83f5f8-9ad7-4411-8249-9b58a7f6d349_concept_3.png",
  }

  const handleViewDetails = (conceptId: number) => {
    setDetailedConcept(conceptId)
    setViewMode("detail")
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  const handleBack = () => {
    setViewMode("list")
    setDetailedConcept(null)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  const handleSelectConcept = (conceptId: number) => {
    setSelectedConcept(conceptId)
    onSelectConcept?.(conceptId)
    onNext()
  }

  const currentConcept = concepts.find((c) => c.concept_id === detailedConcept)

  if (viewMode === "detail" && currentConcept) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <div className="flex items-center gap-3">
              <div className="text-4xl">{getConceptIcon(currentConcept)}</div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                {currentConcept.name}
              </h1>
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
                <MDEditor.Markdown source={robotVariants[currentConcept.concept_id]?.report_text} />
              </div>
            </Card>

            <Button
              onClick={() => handleSelectConcept(currentConcept.concept_id)}
              size="lg"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
            >
              <CheckCircle2 className="w-5 h-5 mr-2" />
              Select This Concept
            </Button>
          </Card>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              Stage 4: Engineering Concept Variants
            </h1>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        <Card className="p-8 bg-white shadow-2xl border-0 rounded-2xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              {concepts.length} Concept Variants
            </h2>
            <Badge className="bg-blue-100 text-blue-700">
              <Sparkles className="w-4 h-4 mr-1" />
              AI Generated
            </Badge>
          </div>

          <Card className="p-4 bg-amber-50 border-amber-200 mb-6 rounded-xl">
            <div className="flex gap-3 text-amber-900">
              <Lightbulb className="w-5 h-5 text-amber-600" />
              <div>
                <span className="font-semibold">Selection Guide:</span> Review each concept's architecture, features,
                cost, and trade-offs. Select the one that best aligns with your priorities.
              </div>
            </div>
          </Card>

          <div className="grid md:grid-cols-3 gap-6 mb-6">
            {concepts.map((concept) => (
              <Card
                key={concept.concept_id}
                className={`p-6 cursor-pointer transition-all hover:shadow-2xl flex flex-col h-full border-2 rounded-xl ${
                  selectedConcept === concept.concept_id
                    ? "ring-4 ring-blue-500 border-blue-500 bg-blue-50"
                    : "border-gray-200 bg-white hover:border-blue-300"
                }`}
                onClick={() => setSelectedConcept(concept.concept_id)}
              >
                {selectedConcept === concept.concept_id && (
                  <div className="absolute -top-3 -right-3 bg-blue-600 text-white rounded-full p-2">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                )}

                <div className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden mb-4">
                  <Image
                    src={conceptImages[concept.concept_id] || "/placeholder.svg"}
                    alt={concept.name}
                    fill
                    className="object-cover"
                  />
                </div>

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
                      {concept.features.slice(0, 3).map((feature, i) => (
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
                      <p className="text-xs font-semibold text-gray-600">Cost Estimate:</p>
                    </div>
                    <Badge className="bg-green-100 text-green-700 ml-6">
                      {concept.cost}
                    </Badge>
                  </div>
                </div>

                <Button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleViewDetails(concept.concept_id)
                  }}
                  size="sm"
                  variant="outline"
                  className="w-full mt-4"
                >
                  Read Full Details →
                </Button>
              </Card>
            ))}
          </div>

          <div className="flex gap-3">
            <Button
              onClick={() => handleSelectConcept(0)}
              size="lg"
              className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
            >
              <CheckCircle2 className="w-5 h-5 mr-2" />
              Select Concept A
            </Button>
            <Button onClick={() => handleSelectConcept(1)} size="lg" variant="outline" className="flex-1">
              Select Concept B
            </Button>
            <Button onClick={() => handleSelectConcept(2)} size="lg" variant="outline" className="flex-1">
              Select Concept C
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}