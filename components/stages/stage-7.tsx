"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { finalConcept } from "@/lib/mock-data"
import { robotVariants } from "@/lib/variants-data"
import type { DiagramImage } from "@/lib/types"
import type { AgentState } from "@/lib/websocket-types"
import { API_BASE_URL } from "@/lib/config"
import { Check, Pencil, Save, ChevronLeft, ChevronRight, X, ZoomIn, Grid3x3, Maximize2, Loader2, ImageOff, CheckCircle2 } from "lucide-react"
import { useState, useEffect } from "react"
import Image from "next/image"
import MDEditor from '@uiw/react-md-editor'
import { motion, AnimatePresence } from "framer-motion"

interface Stage7Props {
  onNext: () => void
  selectedConceptIndex?: number | null
  agentState?: AgentState | null
  submitImageFeedback: (targetImageId: number, message: string, promptId?: number) => void
  imageRegenerationComplete?: boolean
  regeneratedImageId?: number | null  // ✅ NEW: Know which specific image regenerated
}

export function Stage7FinalConcept({
  onNext,
  selectedConceptIndex,
  agentState,
  submitImageFeedback,
  imageRegenerationComplete = false,
  regeneratedImageId = null,
}: Stage7Props) {
  const selectedIndex = selectedConceptIndex ?? 0
  const selectedVariant = robotVariants[selectedIndex]

  const initialMarkdown = `# Final Concept: ${selectedVariant.variant_id}

${selectedVariant.objective}

## Selected Concept Report
${selectedVariant.report_text}

## Refined Design

### Refinements Applied
${finalConcept.refinements.map(ref => `- ${ref}`).join('\n')}

### System Architecture
${finalConcept.architecture}

### Technical Specifications

#### Power System
${finalConcept.specifications[0].items.map(item => `- ${item}`).join('\n')}

#### Filtration System
${finalConcept.specifications[1].items.map(item => `- ${item}`).join('\n')}
`

  const [isEditing, setIsEditing] = useState(false)
  const [markdownContent, setMarkdownContent] = useState(initialMarkdown)
  const [diagrams, setDiagrams] = useState<DiagramImage[]>([])
  const [editingDiagram, setEditingDiagram] = useState<DiagramImage | null>(null)
  const [imageFeedback, setImageFeedback] = useState("")
  const [isRegenerating, setIsRegenerating] = useState(false)
  const [selectedDiagramIndex, setSelectedDiagramIndex] = useState<number | null>(null)
  const [isLoadingDiagrams, setIsLoadingDiagrams] = useState(false)
  const [regeneratingImageId, setRegeneratingImageId] = useState<number | null>(null)
  
  // ✅ NEW: Success feedback state
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)

  const apiBase = API_BASE_URL

  // ✅ Load images from WebSocket state
  useEffect(() => {
    if (!agentState?.generated_images || agentState.generated_images.length === 0) {
      setDiagrams([])
      setIsLoadingDiagrams(true)
      return
    }
    setIsLoadingDiagrams(false)
    const wsImages: DiagramImage[] = agentState.generated_images.map((img: any) => {
      let url = img.file_path || ""
      if (!url.startsWith("http")) {
        url = url.startsWith("artifacts/") ? `${apiBase}/${url}` : `${apiBase}${url.startsWith("/") ? "" : "/"}${url}`
      }
      const t = img.updated_at || Date.now()
      url = `${url}${url.includes("?") ? "&" : "?"}t=${t}`
      return {
        id: String(img.image_id ?? 0),
        title: img.title || "",
        imageUrl: url,
        description: img.brief_description || img.detailed_description || "",
        prompt_id: img.prompt_id,
      }
    })
    setDiagrams(wsImages)
  }, [agentState?.generated_images, apiBase])

  // ✅ IMPROVED: Handle regeneration completion with specific image tracking
  useEffect(() => {
    if (imageRegenerationComplete && isRegenerating) {
      console.log("[Stage7] Image regeneration detected")
      
      // ✅ Check if the regenerated image matches the one we're editing
      const editingImageId = editingDiagram ? parseInt(editingDiagram.id) : null
      const matchesEditingImage = regeneratedImageId === editingImageId
      
      console.log("[Stage7] Editing image ID:", editingImageId)
      console.log("[Stage7] Regenerated image ID:", regeneratedImageId)
      console.log("[Stage7] Match:", matchesEditingImage)
      
      if (matchesEditingImage) {
        // ✅ Close dialog and reset state
        setIsRegenerating(false)
        setEditingDiagram(null)
        setImageFeedback("")
        setRegeneratingImageId(null)
        
        // ✅ Show success message
        setShowSuccessMessage(true)
        setTimeout(() => setShowSuccessMessage(false), 4000)
      } else {
        // Still regenerating, but not our image yet
        console.log("[Stage7] Different image regenerated, waiting for ours...")
      }
    }
  }, [imageRegenerationComplete, isRegenerating, editingDiagram, regeneratedImageId])

  const handleSave = () => {
    setIsEditing(false)
  }

  const handleEditDiagram = (diagram: DiagramImage) => {
    setEditingDiagram(diagram)
    setImageFeedback("")
    setIsRegenerating(false)
  }

  // ✅ IMPROVED: Better validation and error handling
  const handleRegenerateImage = () => {
    if (!editingDiagram || !submitImageFeedback) {
      console.error("[Stage7] Missing editingDiagram or submitImageFeedback")
      return
    }

    const feedbackText = imageFeedback.trim()
    if (!feedbackText) {
      console.warn("[Stage7] No feedback text provided")
      return
    }

    const imageId = parseInt(editingDiagram.id, 10)
    if (isNaN(imageId) || imageId < 0) {
      console.error("[Stage7] Invalid image ID:", editingDiagram.id ?? "unknown")
      return
    }

    console.log("[Stage7] ══════════════════════════════════")
    console.log("[Stage7] Submitting image feedback")
    console.log("[Stage7] Image ID:", imageId)
    console.log("[Stage7] Feedback:", feedbackText)
    console.log("[Stage7] Prompt ID:", editingDiagram.prompt_id)
    console.log("[Stage7] ══════════════════════════════════")

    // ✅ STRICT TYPE CHECK
    if (typeof feedbackText !== "string") {
      console.error("[Stage7] 💥 CRITICAL: feedbackText is not a string!")
      return
    }

    setIsRegenerating(true)
    setRegeneratingImageId(imageId)
    
    // ✅ Pass ONLY the string message
    submitImageFeedback(imageId, feedbackText, editingDiagram.prompt_id)
  }

  const handlePrevDiagram = () => {
    if (selectedDiagramIndex !== null && selectedDiagramIndex > 0) {
      setSelectedDiagramIndex(selectedDiagramIndex - 1)
    }
  }

  const handleNextDiagram = () => {
    if (selectedDiagramIndex !== null && selectedDiagramIndex < diagrams.length - 1) {
      setSelectedDiagramIndex(selectedDiagramIndex + 1)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100
      }
    }
  }

  if (isLoadingDiagrams && diagrams.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <Card className="p-10 max-w-lg text-center">
          <Loader2 className="w-14 h-14 mx-auto mb-4 text-indigo-600 animate-spin" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Loading Generated Images</h2>
          <p className="text-gray-600 mb-4">
            Backend is sending image generation results. Please wait...
          </p>
          <p className="text-sm text-gray-500">Using WebSocket state only.</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* ✅ Success Message Toast */}
      <AnimatePresence>
        {showSuccessMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 right-4 z-50"
          >
            <Card className="p-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-2xl border-0 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6" />
              <div>
                <p className="font-bold">Image Regenerated Successfully!</p>
                <p className="text-sm text-green-100">Your updated diagram is now ready.</p>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-gradient-to-b from-green-600 to-emerald-600 rounded-full" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-green-700 to-emerald-600 bg-clip-text text-transparent">
              Stage 7: Final Engineering Concept
            </h1>
          </div>
          <div className="flex gap-2">
            {!isEditing ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="gap-2 hover:bg-gray-50"
              >
                <Pencil className="w-4 h-4" />
                Edit Document
              </Button>
            ) : (
              <Button
                variant="default"
                size="sm"
                onClick={handleSave}
                className="gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-md"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="p-10 bg-white shadow-2xl border-0 rounded-2xl">
            <div className="mb-8">
              <h2 className="text-4xl font-bold mb-3 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Final Concept: {selectedVariant.variant_id}
              </h2>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: 128 }}
                transition={{ delay: 0.2 }}
                className="h-1.5 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 rounded-full mb-4" 
              />
              <p className="text-gray-600">{selectedVariant.objective}</p>
            </div>

            <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 mb-8 rounded-xl shadow-sm">
              <div className="flex items-start gap-3">
                <div className="bg-blue-600 rounded-full p-1">
                  <Check className="w-4 h-4 text-white" />
                </div>
                <div className="text-blue-900">
                  <span className="font-semibold">Selected Concept Report:</span>
                </div>
              </div>
            </Card>

            {/* Markdown Editor/Viewer */}
            {isEditing ? (
              <div data-color-mode="light" className="mb-8">
                <MDEditor
                  value={markdownContent}
                  onChange={(val) => setMarkdownContent(val || '')}
                  height={600}
                  preview="edit"
                />
              </div>
            ) : (
              <Card className="p-8 bg-gradient-to-br from-slate-50 to-gray-50 mb-8 border-l-4 border-l-blue-600 shadow-lg rounded-xl">
                <div data-color-mode="light" className="prose prose-sm max-w-none">
                  <MDEditor.Markdown source={markdownContent} />
                </div>
              </Card>
            )}

            <div className="space-y-8">
              {/* Technical Diagrams Section */}
              <motion.section
                initial="hidden"
                animate="visible"
                variants={containerVariants}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-8 bg-gradient-to-b from-indigo-600 to-purple-600 rounded-full" />
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800">Technical Diagrams</h3>
                      <p className="text-sm text-gray-500">{diagrams.length} diagrams available</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-lg">
                      <Grid3x3 className="w-4 h-4 text-indigo-600" />
                      <span className="text-sm font-medium text-indigo-700">Gallery View</span>
                    </div>
                  </div>
                </div>

                {/* Image Grid */}
                <motion.div 
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                  variants={containerVariants}
                >
                  {diagrams.map((diagram, index) => {
                    const isThisImageRegenerating = regeneratingImageId === parseInt(diagram.id)
                    
                    return (
                      <motion.div
                        key={diagram.id}
                        variants={itemVariants}
                        whileHover={{ y: -8, transition: { duration: 0.2 } }}
                      >
                        <Card className="overflow-hidden border-2 border-gray-200 hover:border-indigo-400 hover:shadow-2xl transition-all duration-300 group bg-white rounded-xl">
                          <div
                            className="relative aspect-video bg-gray-100 cursor-pointer overflow-hidden rounded-xl"
                            onClick={() => !isThisImageRegenerating && setSelectedDiagramIndex(index)}
                          >
                            {diagram.imageUrl ? (
                              <Image
                                src={diagram.imageUrl}
                                alt={diagram.title}
                                fill
                                className="object-cover"
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                unoptimized
                                loading="eager"
                                key={diagram.imageUrl} // Force re-render on URL change
                              />
                            ) : (
                              <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <ImageOff className="w-12 h-12 text-gray-400 mb-2" />
                                <p className="text-gray-500 text-sm">Image loading...</p>
                              </div>
                            )}
                            
                            {/* Regenerating overlay */}
                            {isThisImageRegenerating && (
                              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-10">
                                <div className="text-center">
                                  <Loader2 className="w-12 h-12 text-white mx-auto mb-2 animate-spin" />
                                  <p className="text-white text-sm font-medium">Regenerating...</p>
                                  <p className="text-white/70 text-xs mt-1">Processing your feedback</p>
                                </div>
                              </div>
                            )}
                            
                            {!isThisImageRegenerating && (
                              <>
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                  <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                                    <div className="flex items-center gap-2 text-white">
                                      <Maximize2 className="w-5 h-5" />
                                      <span className="text-sm font-medium">Click to expand</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                  <div className="bg-white/20 backdrop-blur-sm rounded-full p-4">
                                    <ZoomIn className="w-8 h-8 text-white drop-shadow-lg" />
                                  </div>
                                </div>
                              </>
                            )}
                            
                            {/* Badge */}
                            <div className="absolute top-3 left-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                              #{index + 1}
                            </div>
                          </div>
                          <div className="p-4">
                            <div className="flex items-start justify-between gap-3 mb-3">
                              <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-gray-800 text-base mb-1 truncate">{diagram.title}</h4>
                                <p className="text-sm text-gray-600 line-clamp-2">{diagram.description}</p>
                              </div>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleEditDiagram(diagram)
                              }}
                              disabled={isThisImageRegenerating}
                              className="w-full hover:bg-indigo-50 hover:border-indigo-300 transition-colors disabled:opacity-50"
                            >
                              <Pencil className="w-3.5 h-3.5 mr-1.5" />
                              {isThisImageRegenerating ? "Regenerating..." : "Edit Image"}
                            </Button>
                          </div>
                        </Card>
                      </motion.div>
                    )
                  })}
                </motion.div>
              </motion.section>

              {/* BOM Generation Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Button 
                  onClick={onNext}
                  size="lg" 
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/30 text-white text-lg py-6"
                >
                  Complete & Generate BOM Report →
                </Button>
              </motion.div>
            </div>
          </Card>
        </motion.div>
      </div>
      
      {/* Full Screen Image Viewer Dialog */}
      <AnimatePresence>
        {selectedDiagramIndex !== null && (
          <Dialog
            open={selectedDiagramIndex !== null}
            onOpenChange={() => setSelectedDiagramIndex(null)}
          >
            <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 bg-gradient-to-br from-gray-900 to-slate-900 border-0">
              <DialogHeader className="sr-only">
                <DialogTitle>Diagram Viewer</DialogTitle>
              </DialogHeader>
              {diagrams[selectedDiagramIndex] && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="relative"
                >
                  {/* Close button */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedDiagramIndex(null)}
                    className="absolute top-4 right-4 z-10 text-white hover:bg-white/20 rounded-full w-10 h-10 p-0"
                  >
                    <X className="w-5 h-5" />
                  </Button>

                  {/* Navigation */}
                  {selectedDiagramIndex > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handlePrevDiagram}
                      className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-white hover:bg-white/20 rounded-full w-12 h-12 p-0"
                    >
                      <ChevronLeft className="w-8 h-8" />
                    </Button>
                  )}
                  {selectedDiagramIndex < diagrams.length - 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleNextDiagram}
                      className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-white hover:bg-white/20 rounded-full w-12 h-12 p-0"
                    >
                      <ChevronRight className="w-8 h-8" />
                    </Button>
                  )}

                  {/* Main image */}
                  <div className="relative w-full h-[80vh] bg-black">
                    <Image
                      src={diagrams[selectedDiagramIndex].imageUrl || "/placeholder.svg"}
                      alt={diagrams[selectedDiagramIndex].title}
                      fill
                      className="object-contain"
                      priority
                      key={diagrams[selectedDiagramIndex].id}
                    />
                  </div>

                  {/* Image info footer */}
                  <div className="p-6 bg-gradient-to-br from-gray-800 to-slate-800 text-white">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                            {selectedDiagramIndex + 1} / {diagrams.length}
                          </span>
                          <h4 className="text-xl font-bold">{diagrams[selectedDiagramIndex].title}</h4>
                        </div>
                        {diagrams[selectedDiagramIndex].description && (
                          <p className="text-sm text-gray-300">{diagrams[selectedDiagramIndex].description}</p>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditDiagram(diagrams[selectedDiagramIndex])}
                        className="border-gray-600 text-white hover:bg-gray-700 bg-transparent"
                      >
                        <Pencil className="w-4 h-4 mr-1.5" />
                        Edit Image
                      </Button>
                    </div>

                    {/* Thumbnail strip */}
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
                      {diagrams.map((diagram, index) => (
                        <motion.button
                          key={diagram.id}
                          onClick={() => setSelectedDiagramIndex(index)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className={`relative flex-shrink-0 w-20 h-16 rounded-lg overflow-hidden border-3 transition-all ${
                            selectedDiagramIndex === index
                              ? "border-indigo-500 ring-2 ring-indigo-400 shadow-lg shadow-indigo-500/50"
                              : "border-gray-600 opacity-60 hover:opacity-100 hover:border-gray-400"
                          }`}
                        >
                          <Image
                            src={diagram.imageUrl || "/placeholder.svg"}
                            alt={diagram.title}
                            fill
                            className="object-cover"
                          />
                          {selectedDiagramIndex === index && (
                            <div className="absolute inset-0 bg-indigo-500/20" />
                          )}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>

      {/* Edit Image Dialog - ✅ Improved with better feedback */}
      <Dialog 
        open={!!editingDiagram} 
        onOpenChange={(open) => {
          if (!open && !isRegenerating) {
            setEditingDiagram(null)
            setImageFeedback("")
          }
        }}
      >
        <DialogContent className="max-w-5xl rounded-xl p-6">
          <DialogHeader className="pb-4">
            <DialogTitle className="text-xl font-semibold">Edit Image: {editingDiagram?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {editingDiagram && (
              <div className="relative w-full h-[60vh] bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg overflow-hidden border-2 border-gray-300">
                <Image
                  src={editingDiagram.imageUrl || "/placeholder.svg"}
                  alt={editingDiagram.title}
                  fill
                  className="object-contain p-4"
                  key={editingDiagram.id}
                />
                
                {/* Regenerating overlay */}
                {isRegenerating && (
                  <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                    <Loader2 className="w-16 h-16 text-indigo-600 mx-auto mb-4 animate-spin" />
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Regenerating Image...</h3>
                    <p className="text-gray-600 text-center max-w-md mb-4">
                      AI is processing your feedback and generating a new version of this image. This may take 20-40 seconds.
                    </p>
                    <div className="flex gap-2">
                      <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                    <p className="text-xs text-gray-500 mt-4">
                      The dialog will close automatically when complete
                    </p>
                  </div>
                )}
              </div>
            )}
            
            <div>
              <Label className="text-sm font-semibold mb-2 block">Describe the changes you want:</Label>
              <Textarea
                value={imageFeedback}
                onChange={(e) => setImageFeedback(e.target.value)}
                placeholder="Example: Add safety guards, change the color scheme to blue, increase arrow sizes, add dimension labels..."
                className="min-h-[100px] text-base border-2 focus:border-indigo-400 rounded-lg resize-none"
                disabled={isRegenerating}
              />
              <p className="text-xs text-gray-500 mt-2">
                💡 Tip: Be specific about what you want changed for best results
              </p>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => {
                if (!isRegenerating) {
                  setEditingDiagram(null)
                  setImageFeedback("")
                }
              }}
              disabled={isRegenerating}
              className="flex-1 bg-transparent"
            >
              {isRegenerating ? "Processing..." : "Cancel"}
            </Button>
            <Button 
              size="lg"
              onClick={handleRegenerateImage}
              disabled={!imageFeedback.trim() || isRegenerating}
              className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50"
            >
              {isRegenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Regenerating...
                </>
              ) : (
                "Regenerate Image"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default Stage7FinalConcept