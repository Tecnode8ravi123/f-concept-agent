"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { nextStepModules } from "@/lib/mock-data"
import { PartyPopper, Check } from "lucide-react"

type Stage8Props = {
  onRestart?: () => void
}

export default function Stage8NextSteps({ onRestart }: Stage8Props) {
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
          <div className="flex gap-2">
            <Button variant="default" size="sm" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-md">
              Dashboard
            </Button>
            <Button variant="outline" size="sm" className="hover:bg-gray-50 bg-transparent">
              All Stages
            </Button>
            <Button variant="outline" size="sm" className="hover:bg-gray-50 bg-transparent">
              Project Summary
            </Button>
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

          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🎯</span>
              <h3 className="text-2xl font-bold text-gray-800">Choose Your Next Step</h3>
            </div>
            <p className="text-base text-gray-600 mb-6">
              Select from the modular features below to continue developing your engineering concept.
            </p>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {nextStepModules.map((module) => (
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

            <div className="flex gap-4">
              <Button
                onClick={onRestart}
                size="lg"
                variant="outline"
                className="flex-1 border-2 hover:bg-gray-50"
              >
                Start New Project
              </Button>
              <Button
                size="lg"
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg text-white"
              >
                Export Final Report
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}