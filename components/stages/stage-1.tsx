"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Upload, Lightbulb, X, FileText, Edit2, Sparkles, CheckCircle2, AlertCircle, Image as ImageIcon, ArrowRight } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface Stage1Props {
  onNext: (description: string) => void
}

export function Stage1InitialRequirements({ onNext }: Stage1Props) {
  const [description, setDescription] = useState("")
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<{ description?: string }>({})
  const [isDragging, setIsDragging] = useState(false)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      setUploadedFiles([...uploadedFiles, ...newFiles])
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = Array.from(e.dataTransfer.files).filter(file => 
      ['.pdf', '.png', '.jpg', '.jpeg', '.docx'].some(ext => 
        file.name.toLowerCase().endsWith(ext)
      )
    )
    
    if (files.length > 0) {
      setUploadedFiles([...uploadedFiles, ...files])
    }
  }

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index))
  }

  const handleSubmit = () => {
    if (!description.trim()) {
      setErrors({ description: "Please provide a description of your concept before continuing." })
      return
    }
    setErrors({})
    onNext(description)
  }

  const wordCount = description.trim().split(/\s+/).filter(w => w.length > 0).length
  const hasContent = description.trim().length > 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">
              Stage 1: Initial Requirements
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Tip Card */}
          <Card className="p-4 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 border-2 border-amber-200 shadow-lg rounded-xl relative mb-6">
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-yellow-200/30 to-orange-200/30 rounded-full blur-2xl" />
            <div className="relative flex gap-3 text-amber-900">
              <div className="bg-amber-500 rounded-full p-2 h-fit shadow-md flex-shrink-0">
                <Lightbulb className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-base flex items-center gap-2 mb-1">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  Tips for Best Results
                </h3>
                <p className="text-sm leading-relaxed text-amber-800">
                  Include <span className="font-semibold">target users</span>, <span className="font-semibold">constraints</span>, <span className="font-semibold">budget</span>, and <span className="font-semibold">goals</span>.
                </p>
              </div>
            </div>
          </Card>

          {/* Main Form Card */}
          <Card className="p-8 bg-white shadow-2xl border-0 rounded-2xl mb-6">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Describe Your Concept
                </h2>
              </div>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: 128 }}
                transition={{ delay: 0.2 }}
                className="h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-full mb-4" 
              />
            </div>

            <div className="mb-4">
              <Label htmlFor="concept-description" className="text-base font-bold text-gray-900 flex items-center gap-2 mb-3">
                <Edit2 className="w-4 h-4 text-blue-600" />
                Concept Description
                <span className="text-red-500">*</span>
              </Label>

              <div className="relative">
                <Textarea
                  id="concept-description"
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value)
                    if (errors.description) setErrors({})
                  }}
                  placeholder="Example: Design an engineering project system for rural communities with limited electricity access. The system should provide clean, WHO-compliant drinking water using renewable energy sources. Target capacity: 500-1000 liters/day, Budget: $2000-3000 per unit..."
                  className={`min-h-[250px] text-base resize-none border-2 rounded-xl transition-all ${
                    errors.description 
                      ? "border-red-300 focus:border-red-500 bg-red-50/30" 
                      : hasContent 
                        ? "border-green-300 focus:border-green-500 bg-green-50/20"
                        : "border-gray-300 focus:border-blue-500"
                  }`}
                />
                {hasContent && !errors.description && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute top-3 right-3 bg-green-500 rounded-full p-1.5 shadow-md"
                  >
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </motion.div>
                )}
              </div>

              <AnimatePresence>
                {errors.description && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mt-3">
                    <Card className="p-3 bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-200 rounded-lg">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                        <p className="text-sm text-red-800 font-medium">{errors.description}</p>
                      </div>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Card>

          {/* File Upload Card */}
          <Card className="p-6 bg-white shadow-2xl border-0 rounded-2xl mb-6">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-3">
                <Label className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Upload className="w-5 h-5 text-blue-600" />
                  Supporting Documents
                  <Badge variant="secondary" className="bg-blue-100 text-blue-700 text-xs">Optional</Badge>
                </Label>
                {uploadedFiles.length > 0 && (
                  <Badge variant="secondary" className="bg-green-100 text-green-700">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    {uploadedFiles.length} file{uploadedFiles.length !== 1 ? 's' : ''}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-gray-600">Upload sketches, specs, or images (PDF, PNG, JPG, DOCX - Max 10MB)</p>
            </div>

            <label 
              htmlFor="file-upload" 
              className="cursor-pointer block mb-4"
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <Card className={`p-6 border-2 border-dashed transition-all duration-300 rounded-xl ${
                isDragging 
                  ? 'border-blue-500 bg-blue-50 shadow-lg' 
                  : 'border-gray-300 bg-gradient-to-br from-gray-50 to-slate-50 hover:border-blue-400 hover:bg-blue-50/30'
              }`}>
                <input
                  id="file-upload"
                  type="file"
                  multiple
                  accept=".pdf,.png,.jpg,.jpeg,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div className="flex flex-col items-center gap-3 text-center">
                  <motion.div
                    animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
                    className={`p-3 rounded-full ${isDragging ? 'bg-blue-500' : 'bg-gradient-to-br from-blue-100 to-indigo-100'}`}
                  >
                    <Upload className={`w-8 h-8 ${isDragging ? 'text-white' : 'text-blue-600'}`} />
                  </motion.div>
                  <div>
                    <p className="text-base font-semibold text-gray-900 mb-1">
                      {isDragging ? 'Drop files here' : 'Click to upload or drag and drop'}
                    </p>
                    <p className="text-sm text-gray-500">PDF, PNG, JPG, DOCX (Max 10MB per file)</p>
                  </div>
                </div>
              </Card>
            </label>

            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                {uploadedFiles.map((file, index) => (
                  <motion.div key={index} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    <Card className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 shadow-sm rounded-lg">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="bg-blue-600 rounded p-2 shadow-md flex-shrink-0">
                            {file.type.includes('image') ? <ImageIcon className="w-4 h-4 text-white" /> : <FileText className="w-4 h-4 text-white" />}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-gray-900 truncate">{file.name}</p>
                            <p className="text-xs text-gray-600">{(file.size / 1024).toFixed(1)} KB</p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault()
                            handleRemoveFile(index)
                          }}
                          className="h-8 w-8 p-0 hover:bg-red-100 hover:text-red-600 flex-shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </Card>

          {/* Note Card - Only show when no content */}
          {!hasContent && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200 rounded-xl mb-6">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                  <p className="text-sm text-amber-900">
                    <span className="font-semibold">Note:</span> Please provide a description of your engineering concept to continue to the next stage.
                  </p>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Submit Button - Similar to Stage 2 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-8"
          >
            <Button
              onClick={handleSubmit}
              size="lg"
              className={`w-full text-lg py-6 shadow-lg transition-all ${
                hasContent
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-blue-500/30'
                  : 'bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800'
              }`}
            >
              {hasContent ? (
                <>
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  Continue to Clarification Questions
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              ) : (
                <>
                  Enter Description to Continue
                  <AlertCircle className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}

export default Stage1InitialRequirements