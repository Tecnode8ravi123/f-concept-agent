"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Loader2, Copy, CheckCircle2, HelpCircle, Sparkles, Zap, DollarSign, ImageOff, MessageSquare, FileText, Search, Image as ImageIcon, Grid3x3, Database, Brain } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import Image from "next/image"
import { API_BASE_URL } from "@/lib/config"

interface StageResponseViewerProps {
  isOpen: boolean
  onClose: () => void
  stageId?: number
  stageName?: string
  response?: string
  data?: any
  isLoading?: boolean
}

/** Render Stage 1: Initial requirements – same card style as Stage 1 */
function RenderStage1Response({ response, data }: { response?: string; data?: any }) {
  const text = response || data?.requirements_description || ""
  if (!text) {
    return (
      <div className="text-gray-500 text-sm">No requirements description saved.</div>
    )
  }
  return (
    <div className="space-y-4">
      <Card className="p-6 bg-gradient-to-r from-blue-50 via-indigo-50 to-violet-50 border-blue-200 rounded-xl">
        <div className="flex items-start gap-3">
          <div className="bg-blue-600 rounded-full p-2 shrink-0">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-blue-900 font-semibold text-sm mb-2">Your initial requirements (submitted)</p>
            <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{text}</p>
          </div>
        </div>
      </Card>
    </div>
  )
}

/** Render Stage 2: Clarification Q&A like the stage submit screen */
function RenderStage2Response({ data, response }: { data?: any; response?: string }) {
  const questions = data?.questions as Array<{ question: string; hint?: string; id?: string }> | undefined
  const answersRaw = data?.answers
  const answers: Record<string, string> =
    answersRaw && typeof answersRaw === "object" && !Array.isArray(answersRaw)
      ? answersRaw
      : typeof answersRaw === "string"
        ? parseNumberedAnswers(answersRaw)
        : {}

  if (questions && questions.length > 0) {
    return (
      <div className="space-y-4">
        {questions.map((q, index) => {
          const key = (q as any).id || q.question
          const answer = answers[key] ?? answers[String(index + 1)] ?? ""
          return (
            <Card
              key={index}
              className={`p-5 border-2 rounded-xl ${answer ? "border-green-200 bg-green-50/40" : "border-gray-200 bg-white"}`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm ${
                    answer ? "bg-green-100 text-green-700" : "bg-violet-100 text-violet-700"
                  }`}
                >
                  {answer ? <CheckCircle2 className="w-4 h-4" /> : index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-800 mb-2">{q.question}</h3>
                  {q.hint && (
                    <div className="flex items-start gap-2 mb-3 p-2.5 bg-amber-50 border border-amber-200 rounded-lg">
                      <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <p className="text-sm text-amber-800 italic">
                        <span className="font-semibold">Hint:</span> {q.hint}
                      </p>
                    </div>
                  )}
                  {answer && (
                    <div className="mt-2 p-3 bg-white border border-green-200 rounded-lg">
                      <p className="text-xs font-semibold text-green-700 mb-1">Your answer</p>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">{answer}</p>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )
        })}
      </div>
    )
  }
  return (
    <div className="text-gray-700 whitespace-pre-wrap text-sm leading-relaxed">
      {response}
    </div>
  )
}

function parseNumberedAnswers(text: string): Record<string, string> {
  const out: Record<string, string> = {}
  const blocks = text.split(/\n\s*\n/)
  blocks.forEach((block, i) => {
    const numMatch = block.match(/^\d+\.\s*/)
    const clean = numMatch ? block.replace(/^\d+\.\s*/, "").trim() : block.trim()
    if (clean) {
      out[String(i + 1)] = clean
    }
  })
  return out
}

/** Stage 3: Deep Research – only runtime UI (no report), jo running time dikh raha tha wahi */
const STAGE3_PROCESSING_STEPS = [
  { icon: Search, label: "Searching Internet", description: "Gathering information from web sources" },
  { icon: Database, label: "Querying VectorDB", description: "Accessing knowledge base" },
  { icon: Brain, label: "Analyzing Data", description: "Processing and synthesizing information" },
  { icon: Sparkles, label: "Generating Report", description: "Creating comprehensive research report" },
]

function RenderStage3Response() {
  return (
    <div className="max-w-3xl mx-auto">
      {/* Same card as Stage 3 runtime – no report, sirf wahi UI */}
      <Card className="p-12 bg-white shadow-2xl border-0 rounded-2xl w-full">
        {/* Icon + title – same as running page */}
        <div className="text-center mb-8">
          <div className="inline-block mb-6">
            <div className="p-6 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full">
              <Sparkles className="w-16 h-16 text-purple-600" />
            </div>
          </div>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-4">
            Deep Research in Progress
          </h2>
          <p className="text-gray-600 text-lg mb-8">
            AI is conducting comprehensive research using advanced algorithms
          </p>
        </div>

        {/* All 4 steps shown as completed – same UI as runtime */}
        <div className="space-y-4 mb-8">
          {STAGE3_PROCESSING_STEPS.map((stage) => (
            <Card
              key={stage.label}
              className="p-4 bg-green-50 border-green-200 transition-all duration-500"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-green-600">
                  <CheckCircle2 className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-green-900">{stage.label}</h3>
                  <p className="text-sm text-green-700">{stage.description}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Status Message – same as runtime (no report text) */}
        <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <div className="flex-1">
              <p className="text-blue-900 font-medium">Deep research completed</p>
            </div>
          </div>
        </Card>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Jo UI running time dikh raha tha, wahi yahan dikh raha hai.
          </p>
        </div>
      </Card>
    </div>
  )
}

/** Stage 4: Concept Variants – backend jis format me bheja (generated_concepts) wahi use */
function RenderStage4Response({ data }: { data?: any }) {
  const concepts = (data?.generated_concepts ?? data?.concepts) as any[] | undefined
  const selectedConceptIndex = data?.selectedConceptIndex as number | undefined
  const selectedConcept = data?.selectedConcept as any
  if (!concepts?.length) return null

  const getIcon = (c: any) => c?.icon || "💡"

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1.5 h-6 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full" />
        <h3 className="text-xl font-bold text-gray-800">Concept Variants (saved)</h3>
        <Badge className="bg-green-100 text-green-700">{concepts.length} variants</Badge>
      </div>
      {selectedConcept != null && (
        <Card className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200 rounded-xl mb-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
            <p className="text-green-900 font-medium">
              Aapne is variant ko select karke next stage par move kiye:{" "}
              <strong>Variant {selectedConcept?.variant_id ?? selectedConceptIndex ?? "—"}</strong>
              {selectedConcept?.name && ` – ${selectedConcept.name}`}
            </p>
          </div>
        </Card>
      )}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {concepts.map((concept: any, idx: number) => {
          const isSelected = selectedConceptIndex === idx
          return (
            <Card
              key={idx}
              className={`p-6 rounded-xl flex flex-col h-full relative border-2 ${
                isSelected ? "border-green-500 bg-green-50/50 shadow-lg" : "border-gray-200 bg-white"
              }`}
            >
              <div className="absolute top-2 left-2 bg-indigo-600 text-white text-xs px-2 py-1 rounded-full z-10">
                Variant {concept.variant_id ?? String.fromCharCode(65 + idx)} | Index: {idx}
              </div>
              {isSelected && (
                <div className="absolute top-2 right-2 bg-green-600 text-white text-xs px-2 py-1 rounded-full z-10 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Selected
                </div>
              )}
              <div className="text-4xl mb-3 pt-4">{getIcon(concept)}</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{concept.name || `Concept ${idx + 1}`}</h3>
              <div className="space-y-3 grow">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-4 h-4 text-indigo-600" />
                    <span className="text-xs font-semibold text-gray-600">Architecture</span>
                  </div>
                  <p className="text-sm text-gray-800 pl-6">{concept.architecture || concept.objective || "—"}</p>
                </div>
                {concept.features?.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <span className="text-xs font-semibold text-gray-600">Key Features</span>
                    </div>
                    <ul className="space-y-1 pl-6">
                      {(Array.isArray(concept.features) ? concept.features.slice(0, 4) : []).map((f: string, i: number) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="text-blue-600">•</span>
                          <span className="text-gray-700">{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {concept.cost != null && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="w-4 h-4 text-green-600" />
                      <span className="text-xs font-semibold text-gray-600">Cost</span>
                    </div>
                    <Badge className="bg-green-100 text-green-700 ml-6">{concept.cost}</Badge>
                  </div>
                )}
                {concept.report_text && (
                  <div className="pt-2 border-t border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4 text-indigo-600" />
                      <span className="text-xs font-semibold text-gray-600">Report</span>
                    </div>
                    <p className="text-xs text-gray-600 pl-6 line-clamp-3">{concept.report_text}</p>
                  </div>
                )}
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

/** Stage 6: Refinement & Feedback – selected concept report + jo feedback submit ki */
function RenderStage6Response({ data }: { data?: any }) {
  const iterations = data?.feedbackIterations as Array<{ iteration_number?: number; feedback?: string; changes_applied?: string[] }> | undefined
  const selectedConceptReport = data?.selectedConceptReport as string | undefined
  const selectedConcept = data?.selectedConcept as any
  const hasReport = !!selectedConceptReport?.trim()
  const hasIterations = !!iterations?.length

  if (!hasReport && !hasIterations) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1.5 h-6 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full" />
        <h3 className="text-xl font-bold text-gray-800">Refinement & Feedback (saved)</h3>
        <MessageSquare className="w-5 h-5 text-indigo-600" />
      </div>

      {/* Selected concept report – jo select karke is stage par aaye */}
      {hasReport && (
        <>
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <h4 className="font-bold text-gray-800">Selected Concept Report (jo aapne select kiya)</h4>
          </div>
          <Card className="p-6 border-l-4 border-l-blue-600 bg-gradient-to-br from-slate-50 to-gray-50 rounded-xl mb-6">
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700 max-h-[40vh] overflow-y-auto">
              {selectedConceptReport}
            </div>
          </Card>
        </>
      )}

      {/* Feedback jo user ne submit ki */}
      {hasIterations && (
        <>
          <Card className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200 rounded-xl mb-4">
            <p className="text-sm text-amber-900">
              <span className="font-semibold">Aapki feedback</span> – jo aapne submit ki, wahi neeche dikh rahi hai.
            </p>
          </Card>
          <div className="space-y-4">
            {iterations!.map((it, i) => (
              <Card key={i} className="p-5 border-2 border-indigo-200 bg-indigo-50/30 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <MessageSquare className="w-4 h-4 text-indigo-600" />
                  <span className="font-semibold text-indigo-900">Iteration {it.iteration_number ?? i + 1}</span>
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{it.feedback ?? ""}</p>
                {it.changes_applied?.length ? (
                  <ul className="mt-2 text-xs text-gray-600 list-disc list-inside">
                    {it.changes_applied.map((c, j) => (
                      <li key={j}>{c}</li>
                    ))}
                  </ul>
                ) : null}
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

/** Stage 7: Image Generation – backend jis format me bheja (generated_images) wahi use */
function RenderStage7Response({ data }: { data?: any }) {
  const images = (data?.generated_images ?? data?.images) as Array<{
    url?: string
    file_path?: string
    image_id?: number
    updated_at?: string | number
    title?: string
    brief_description?: string
    detailed_description?: string
    prompt?: string
  }> | undefined
  if (!images?.length) return null

  const apiBase = API_BASE_URL

  const getImageUrl = (img: (typeof images)[0]) => {
    const raw = img.file_path
    if (!raw) return ""
    let url = raw.startsWith("http") ? raw : raw.startsWith("artifacts/") ? `${apiBase}/${raw}` : `${apiBase}${raw.startsWith("/") ? "" : "/"}${raw}`
    const t = img.updated_at ?? Date.now()
    url = `${url}${url.includes("?") ? "&" : "?"}t=${t}`
    return url
  }

  const getTitle = (img: (typeof images)[0], i: number) =>
    img.title ?? img.prompt ?? `Image ${i + 1}`
  const getDescription = (img: (typeof images)[0]) =>
    img.brief_description ?? img.detailed_description ?? img.prompt ?? ""

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-1.5 h-8 bg-gradient-to-b from-indigo-600 to-purple-600 rounded-full" />
          <div>
            <h3 className="text-2xl font-bold text-gray-800">Image Generation (saved)</h3>
            <p className="text-sm text-gray-500">{images.length} images + report</p>
          </div>
        </div>
        <Badge className="bg-indigo-100 text-indigo-700">
          <Grid3x3 className="w-3 h-3 mr-1" />
          Gallery View
        </Badge>
      </div>

      {/* Images grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.map((img, i) => {
          const src = getImageUrl(img)
          const title = getTitle(img, i)
          const description = getDescription(img)
          return (
            <Card
              key={img.image_id ?? i}
              className="overflow-hidden border-2 border-gray-200 hover:border-indigo-400 hover:shadow-xl transition-all duration-300 bg-white rounded-xl"
            >
              <div className="relative aspect-video bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                {src ? (
                  <Image
                    src={src}
                    alt={title}
                    fill
                    className="object-contain p-2"
                    unoptimized
                    key={img.image_id ?? i}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ImageOff className="w-12 h-12 text-gray-400" />
                  </div>
                )}
                <div className="absolute top-3 left-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                  #{i + 1}
                </div>
              </div>
              <div className="p-4">
                <h4 className="font-bold text-gray-800 text-base mb-1 truncate">{title}</h4>
                {description && (
                  <p className="text-sm text-gray-600 line-clamp-2">{description}</p>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      {/* Report section – sab images ka title + description ek saath read karne ke liye */}
      <div className="mt-8">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="w-5 h-5 text-indigo-600" />
          <h4 className="text-lg font-bold text-gray-800">Report – Images ka description</h4>
        </div>
        <Card className="p-6 border-l-4 border-l-indigo-600 bg-gradient-to-br from-slate-50 to-gray-50 rounded-xl">
          <div className="space-y-4 max-h-[50vh] overflow-y-auto">
            {images.map((img, i) => {
              const title = getTitle(img, i)
              const description = getDescription(img)
              return (
                <div key={i} className="pb-4 border-b border-gray-200 last:border-0 last:pb-0">
                  <h5 className="font-semibold text-gray-800 mb-1">#{i + 1} – {title}</h5>
                  {description ? (
                    <p className="text-sm text-gray-600 whitespace-pre-wrap">{description}</p>
                  ) : (
                    <p className="text-xs text-gray-400">No description</p>
                  )}
                </div>
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}

export function StageResponseViewer({
  isOpen,
  onClose,
  stageId,
  stageName,
  response,
  data,
  isLoading = false,
}: StageResponseViewerProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    if (response) {
      navigator.clipboard.writeText(response)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const renderContent = () => {
    if (stageId === 1) return <RenderStage1Response response={response} data={data} />
    if (stageId === 2) return <RenderStage2Response data={data} response={response} />
    if (stageId === 3) return <RenderStage3Response />
    if (stageId === 4) return <RenderStage4Response data={data} />
    if (stageId === 6) return <RenderStage6Response data={data} />
    if (stageId === 7) return <RenderStage7Response data={data} />
    return (
      <div className="text-gray-700 whitespace-pre-wrap text-sm leading-relaxed font-sans">
        {response}
      </div>
    )
  }

  const hasStructuredContent =
    (stageId === 1 && (response || data?.requirements_description)) ||
    (stageId === 2 && (data?.questions?.length || response)) ||
    (stageId === 3) ||
    (stageId === 4 && (data?.concepts?.length || data?.generated_concepts?.length)) ||
    (stageId === 6 && (data?.feedbackIterations?.length || data?.selectedConceptReport)) ||
    (stageId === 7 && (data?.images?.length || data?.generated_images?.length)) ||
    !!response

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <DialogTitle className="text-2xl">
              {stageName || `Stage ${stageId}`} Response
            </DialogTitle>
            {stageId != null && (
              <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                Stage {stageId}
              </Badge>
            )}
          </div>
          <DialogDescription>
            Response jo submit karte waqt aaya tha, wahi yahan dikh raha hai
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity }}>
              <Loader2 className="w-8 h-8 text-purple-600" />
            </motion.div>
          </div>
        ) : hasStructuredContent || response ? (
          <div className="flex-1 flex flex-col gap-3">
            <div className="flex items-center gap-2 justify-end">
              {response && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  className="gap-2 bg-transparent"
                >
                  {copied ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy
                    </>
                  )}
                </Button>
              )}
            </div>

            <ScrollArea className="flex-1 rounded-lg border border-gray-200 bg-gray-50/50">
              <div className="m-4 p-4">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {renderContent()}
                </motion.div>
              </div>
            </ScrollArea>
          </div>
        ) : (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <p className="text-gray-500 font-medium">No response available</p>
              <p className="text-sm text-gray-400 mt-1">
                Is stage ka response abhi generate nahi hua
              </p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

/** For right-side panel: render only the stage response content (no dialog) */
export function StageResponseContent({
  stageId,
  response,
  data,
}: {
  stageId?: number
  response?: string
  data?: any
}) {
  if (stageId === 1) return <RenderStage1Response response={response} data={data} />
  if (stageId === 2) return <RenderStage2Response data={data} response={response} />
  if (stageId === 3) return <RenderStage3Response />
  if (stageId === 4) return <RenderStage4Response data={data} />
  if (stageId === 6) return <RenderStage6Response data={data} />
  if (stageId === 7) return <RenderStage7Response data={data} />
  return (
    <div className="text-gray-700 whitespace-pre-wrap text-sm leading-relaxed font-sans">
      {response}
    </div>
  )
}
