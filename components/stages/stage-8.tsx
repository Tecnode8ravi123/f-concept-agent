"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import type { AgentState } from "@/lib/websocket-types"
import { PartyPopper, Check, Pencil, Save } from "lucide-react"
import { useState, useEffect } from "react"
import MDEditor from "@uiw/react-md-editor"

type Stage8Props = {
  agentState?: AgentState | null
}

export default function Stage8NextSteps({ agentState }: Stage8Props) {
  // BOM from backend - jo backend generate karke bhejega wahi dikhega (editable like final concept)
  // ✅ Ensure bomFromBackend is always a string (backend may send object/undefined)
  const bomFromBackend = typeof agentState?.bom_markdown === 'string' ? agentState.bom_markdown : ""
  const [bomMarkdown, setBomMarkdown] = useState(bomFromBackend)
  const [isEditingBom, setIsEditingBom] = useState(false)
  // ✅ Safe trim check - ensure bomMarkdown is string before calling .trim()
  const hasBom = (typeof bomMarkdown === 'string' ? bomMarkdown.trim() : "").length > 0

  const nextStepModules = agentState?.next_step_modules ?? []

  // Backend se bom_markdown aaye to sync
  useEffect(() => {
    if (bomFromBackend && typeof bomFromBackend === 'string') {
      setBomMarkdown(bomFromBackend)
    }
  }, [bomFromBackend])

  const handleSaveBom = () => {
    setIsEditingBom(false)
    // TODO: Optionally send updated BOM to backend via WebSocket when API is ready
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-gradient-to-b from-purple-600 to-pink-600 rounded-full" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-700 to-pink-600 bg-clip-text text-transparent">
              Stage 8: Next Steps Dashboard
            </h1>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-8">
        <Card className="p-10 bg-white shadow-2xl border-0 rounded-2xl">
          <div className="flex items-center gap-3 mb-3">
            <PartyPopper className="w-8 h-8 text-purple-600" />
            <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              Your Engineering Concept is Ready!
            </h2>
          </div>
          <div className="h-1.5 w-32 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 rounded-full mb-8" />

          <Card className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200 mb-8 rounded-xl shadow-sm">
            <div className="flex items-start gap-3">
              <Check className="w-6 h-6 text-green-700 shrink-0 mt-1" />
              <div>
                <p className="font-bold text-green-900 text-lg mb-2">
                  Project Complete: Engineering Project System
                </p>
                <p className="text-sm text-green-900">
                  All 7 workflow stages completed successfully. Your final concept is ready for next steps.
                </p>
              </div>
            </div>
          </Card>

          {/* Bill of Materials - Editable like Final Concept Report */}
          <section className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-8 bg-gradient-to-b from-amber-600 to-orange-600 rounded-full" />
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Bill of Materials (BOM)</h3>
                  <p className="text-sm text-gray-500">
                    {hasBom ? "Edit the BOM report below as needed" : "BOM will appear when backend sends it via state_sync"}
                  </p>
                </div>
              </div>
              {hasBom && (
                <>
                  {!isEditingBom ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditingBom(true)}
                      className="gap-2 hover:bg-gray-50"
                    >
                      <Pencil className="w-4 h-4" />
                      Edit BOM Report
                    </Button>
                  ) : (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={handleSaveBom}
                      className="gap-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-md"
                    >
                      <Save className="w-4 h-4" />
                      Save Changes
                    </Button>
                  )}
                </>
              )}
            </div>

            {hasBom ? (
              isEditingBom ? (
                <div data-color-mode="light" className="mb-6">
                  <MDEditor
                    value={bomMarkdown}
                    onChange={(val) => setBomMarkdown(val || "")}
                    height={500}
                    preview="edit"
                  />
                </div>
              ) : (
                <Card className="p-8 bg-gradient-to-br from-amber-50/50 to-orange-50/50 border-l-4 border-l-amber-600 shadow-lg rounded-xl mb-6">
                  <div data-color-mode="light" className="prose prose-sm max-w-none">
                    <MDEditor.Markdown source={bomMarkdown} />
                  </div>
                </Card>
              )
            ) : (
              <Card className="p-12 bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl mb-6 text-center">
                <p className="text-gray-500 mb-2">BOM will appear here</p>
                <p className="text-sm text-gray-400">
                  Backend will send bom_markdown via state_sync. It will show automatically when ready.
                </p>
              </Card>
            )}
          </section>

          {/* Next Steps */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🎯</span>
              <h3 className="text-2xl font-bold text-gray-800">Choose Your Next Step</h3>
            </div>
            <p className="text-base text-gray-600 mb-6">
              Select from the modular features below to continue developing your engineering concept.
            </p>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {nextStepModules.length === 0 ? (
                <div className="col-span-full p-8 text-center text-gray-500 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                  Next steps will appear when backend provides them via state_sync
                </div>
              ) : nextStepModules.map((module) => (
                <Card key={module.id} className="p-6 hover:shadow-2xl transition-all cursor-pointer group border-2 border-gray-200 hover:border-purple-300 rounded-xl bg-white">
                  <div className="text-5xl mb-4">{module.icon}</div>
                  <h4 className="text-xl font-bold mb-3 text-gray-800">{module.name}</h4>
                  <p className="text-sm text-gray-600 mb-4 leading-relaxed">{module.description}</p>
                  <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 group-hover:shadow-lg text-white" size="sm">
                    {module.action}
                  </Button>
                </Card>
              ))}
            </div>

          </div>
        </Card>
      </div>
    </div>
  )
}
