"use client"

import { ArrowLeft, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { motion } from "framer-motion"
import { StageResponseContent } from "./stage-response-viewer"

interface StageResponsePanelProps {
  stageId: number
  stageName?: string
  response?: string
  data?: any
  onBack: () => void
}

const stageStyles: Record<
  number,
  { gradient: string; bar: string; title: string }
> = {
  1: {
    gradient: "min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50",
    bar: "bg-gradient-to-b from-blue-600 to-indigo-600",
    title: "bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent",
  },
  2: {
    gradient: "min-h-screen bg-gradient-to-br from-slate-50 via-violet-50 to-purple-50",
    bar: "bg-gradient-to-b from-violet-600 to-purple-600",
    title: "text-black",
  },
  3: {
    gradient: "min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-indigo-50",
    bar: "bg-gradient-to-b from-purple-600 to-indigo-600",
    title: "bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent",
  },
  4: {
    gradient: "min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50",
    bar: "bg-gradient-to-b from-blue-600 to-indigo-600",
    title: "bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent",
  },
  6: {
    gradient: "min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50",
    bar: "bg-gradient-to-b from-indigo-600 to-purple-600",
    title: "bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent",
  },
  7: {
    gradient: "min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50",
    bar: "bg-gradient-to-b from-green-600 to-emerald-600",
    title: "bg-gradient-to-r from-green-700 to-emerald-600 bg-clip-text text-transparent",
  },
}

const defaultStyle = {
  gradient: "min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-gray-100",
  bar: "bg-gradient-to-b from-purple-600 to-indigo-600",
  title: "text-gray-800",
}

export function StageResponsePanel({
  stageId,
  stageName,
  response,
  data,
  onBack,
}: StageResponsePanelProps) {
  const style = stageStyles[stageId] ?? defaultStyle
  const hasContent =
    (stageId === 1 && (response || data?.requirements_description)) ||
    (stageId === 2 && (data?.questions?.length || response)) ||
    (stageId === 3) ||
    (stageId === 4 && (data?.concepts?.length || data?.generated_concepts?.length)) ||
    (stageId === 6 && (data?.feedbackIterations?.length || data?.selectedConceptReport)) ||
    (stageId === 7 && (data?.images?.length || data?.generated_images?.length)) ||
    !!response

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={style.gradient}
    >
      {/* Header – same style as stage screens */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={onBack}
                className="gap-2 shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to current stage
              </Button>
              <div className={`w-2 h-8 rounded-full shrink-0 ${style.bar}`} />
              <h1 className={`text-2xl font-bold ${style.title}`}>
                {stageName || `Stage ${stageId}`}
              </h1>
            </div>
            <Badge className="bg-green-100 text-green-800 shrink-0">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              Saved response (read-only)
            </Badge>
          </div>
        </div>
      </header>

      {/* Content – same layout as when you submitted */}
      <div className="max-w-5xl mx-auto p-6 md:p-8">
        {hasContent ? (
          <Card className="p-8 md:p-10 bg-white shadow-2xl border-0 rounded-2xl">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Response jo aapne submit kiya tha
              </h2>
              <div
                className="h-1.5 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 rounded-full max-w-[8rem]"
                aria-hidden
              />
            </div>
            <StageResponseContent
              stageId={stageId}
              response={response}
              data={data}
            />
          </Card>
        ) : (
          <Card className="p-12 bg-white shadow-2xl border-0 rounded-2xl text-center">
            <p className="text-gray-500 font-medium">No response available</p>
            <p className="text-sm text-gray-400 mt-1">
              Is stage ka response abhi save nahi hua
            </p>
            <Button variant="outline" onClick={onBack} className="mt-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to current stage
            </Button>
          </Card>
        )}
      </div>
    </motion.div>
  )
}
