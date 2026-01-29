"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { HelpCircle, CheckCircle2, AlertCircle, Sparkles, ArrowRight, Loader2, RotateCcw } from "lucide-react"
import { motion } from "framer-motion"
import type { AgentState } from "@/lib/websocket-types"

interface Stage2Props {
  onNext: () => void
  agentState: AgentState | null
  submitClarificationAnswers: (answersString: string) => void
  isConnected: boolean
}

// Auto-expanding textarea component
const AutoExpandTextarea = ({
  value,
  onChange,
  placeholder,
  className
}: {
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  placeholder: string
  className: string
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [value])

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`${className} resize-none overflow-hidden min-h-[42px]`}
      rows={1}
    />
  )
}

export function Stage2ClarificationQuestions({ onNext, agentState, submitClarificationAnswers, isConnected }: Stage2Props) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingPreviousAnswers, setIsLoadingPreviousAnswers] = useState(false)
  const [previousAnswersLoaded, setPreviousAnswersLoaded] = useState(false)

  // ✅ ONLY use backend questions
  const questions = agentState?.clarification_questions || []
  const userInput = agentState?.user_input || ""

  // ✅ Parse previous answers from backend and pre-populate
  useEffect(() => {
    if (questions.length > 0 && agentState?.clarification_answers && !previousAnswersLoaded) {
      setIsLoadingPreviousAnswers(true)
      
      console.log('[Stage2] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      console.log('[Stage2] Loading previous answers from backend')
      console.log('[Stage2] Raw clarification_answers:', agentState.clarification_answers)
      
      // ✅ Simulate async loading to show loading state
      setTimeout(() => {
        try {
          // Parse the numbered list format: "1. Answer\n\n2. Answer\n\n3. Answer"
          const answersString = agentState.clarification_answers
          const answerLines = answersString.split('\n\n')
          
          console.log('[Stage2] Parsed answer lines:', answerLines.length)
          
          const parsedAnswers: Record<string, string> = {}
          
          answerLines.forEach((line, index) => {
            // Remove the number prefix: "1. " or "2. " etc
            const cleanAnswer = line.replace(/^\d+\.\s*/, '').trim()
            
            if (cleanAnswer && index < questions.length) {
              const question = questions[index]
              const key = question.id || question.question
              parsedAnswers[key] = cleanAnswer
              console.log(`[Stage2] Restored answer ${index + 1}:`, cleanAnswer.substring(0, 50) + '...')
            }
          })
          
          console.log('[Stage2] Total answers restored:', Object.keys(parsedAnswers).length)
          console.log('[Stage2] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
          
          setAnswers(parsedAnswers)
          setPreviousAnswersLoaded(true)
          setIsLoadingPreviousAnswers(false)
        } catch (error) {
          console.error('[Stage2] Error parsing previous answers:', error)
          setIsLoadingPreviousAnswers(false)
        }
      }, 800) // Small delay to show loading state
    } else if (questions.length > 0 && !agentState?.clarification_answers) {
      // No previous answers, just mark as loaded
      setPreviousAnswersLoaded(true)
      setIsLoadingPreviousAnswers(false)
    }
  }, [questions, agentState?.clarification_answers, previousAnswersLoaded])

  const answeredCount = Object.values(answers).filter(a => a.trim().length > 0).length
  const totalQuestions = questions.length
  const progressPercentage = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0
  const allAnswered = answeredCount === totalQuestions && totalQuestions > 0
  const hasPreviousAnswers = agentState?.clarification_answers && Object.keys(answers).length > 0

  const handleSubmit = async () => {
    if (!isConnected) {
      console.warn('[Stage2] Cannot submit - not connected')
      return
    }

    console.log('[Stage2] ══════════════════════════')
    console.log('[Stage2] Submitting clarification answers')
    console.log('[Stage2] ══════════════════════════')
    
    setIsSubmitting(true)

    try {
      const answersArray = questions.map((q: any) => {
        const key = q.id || q.question
        const answer = answers[key] || ""
        return answer.trim()
      })
      
      const answersString = answersArray
        .filter((a, index) => {
          if (!a) {
            console.log(`[Stage2] Skipping empty answer for question ${index + 1}`)
            return false
          }
          return true
        })
        .map((answer, index) => `${index + 1}. ${answer}`)
        .join("\n\n")
      
      console.log('[Stage2] ──────────────────────────')
      console.log('[Stage2] Formatted answers:')
      console.log(answersString)
      console.log('[Stage2] ──────────────────────────')
      console.log('[Stage2] Total questions:', questions.length)
      console.log('[Stage2] Answered questions:', answersArray.filter(a => a).length)
      console.log('[Stage2] String length:', answersString.length, 'characters')
      console.log('[Stage2] ══════════════════════════')
      
      submitClarificationAnswers(answersString)
      
      console.log('[Stage2] ✓ Answers submitted to backend')
      console.log('[Stage2] → Waiting for backend to process and send state_sync')
      
      setIsSubmitting(false)
      
    } catch (error) {
      console.error('[Stage2] ✗ Error submitting answers:', error)
      setIsSubmitting(false)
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

  // ✅ LOADING STATE - Wait for questions from backend
  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50 to-purple-50">
        <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-2 h-8 bg-gradient-to-b from-violet-600 to-purple-600 rounded-full" />
                <h1 className="text-2xl font-bold text-black">
                  Stage 2: Clarification Questions
                </h1>
              </div>
              <Badge className="bg-blue-100 text-blue-700 animate-pulse">
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                Loading Questions
              </Badge>
            </div>
          </div>
        </header>

        <div className="max-w-5xl mx-auto p-8 flex items-center justify-center min-h-[calc(100vh-200px)]">
          <Card className="p-12 bg-white shadow-2xl border-0 rounded-2xl w-full max-w-3xl">
            <div className="text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="inline-block mb-6"
              >
                <div className="p-6 bg-gradient-to-br from-violet-100 to-purple-100 rounded-full">
                  <Sparkles className="w-16 h-16 text-violet-600" />
                </div>
              </motion.div>

              <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-4">
                Generating Questions
              </h2>

              <p className="text-gray-600 text-lg mb-8">
                AI is analyzing your requirements and preparing clarification questions...
              </p>

              <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                <div className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                  <p className="text-blue-900 font-medium">
                    Waiting for backend response...
                  </p>
                </div>
              </Card>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  // ✅ LOADING STATE - Wait for previous answers to be loaded
  if (isLoadingPreviousAnswers) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50 to-purple-50">
        <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-2 h-8 bg-gradient-to-b from-violet-600 to-purple-600 rounded-full" />
                <h1 className="text-2xl font-bold text-black">
                  Stage 2: Clarification Questions
                </h1>
              </div>
              <Badge className="bg-green-100 text-green-700 animate-pulse">
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                Loading Previous Answers
              </Badge>
            </div>
          </div>
        </header>

        <div className="max-w-5xl mx-auto p-8 flex items-center justify-center min-h-[calc(100vh-200px)]">
          <Card className="p-12 bg-white shadow-2xl border-0 rounded-2xl w-full max-w-3xl">
            <div className="text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="inline-block mb-6"
              >
                <div className="p-6 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full">
                  <RotateCcw className="w-16 h-16 text-green-600" />
                </div>
              </motion.div>

              <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-4">
                Loading Your Previous Answers
              </h2>

              <p className="text-gray-600 text-lg mb-8">
                Retrieving your previously submitted answers...
              </p>

              <Card className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
                <div className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 text-green-600 animate-spin" />
                  <p className="text-green-900 font-medium">
                    Processing previous responses...
                  </p>
                </div>
              </Card>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  // ✅ MAIN UI - Only shows after all loading is complete
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50 to-purple-50">
      {/* ✅ NAVBAR WITH PROGRESS */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-2 h-8 bg-gradient-to-b from-violet-600 to-purple-600 rounded-full" />
              <h1 className="text-2xl font-bold text-black">
                Stage 2: Clarification Questions
              </h1>
            </div>
            <div className="flex items-center gap-3">
              {hasPreviousAnswers && (
                <Badge className="bg-green-100 text-green-700">
                  <RotateCcw className="w-3 h-3 mr-1" />
                  Previous Answers Loaded
                </Badge>
              )}
              <Badge 
                variant={isConnected ? "default" : "destructive"} 
                className={isConnected ? "bg-green-500" : "bg-red-500"}
              >
                {isConnected ? "Connected" : "Disconnected"}
              </Badge>
            </div>
          </div>
          
          {/* ✅ PROGRESS BAR IN NAVBAR */}
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-gray-600">
                  {answeredCount} of {totalQuestions} answered
                </span>
                <span className="text-xs font-bold text-violet-700">
                  {Math.round(progressPercentage)}%
                </span>
              </div>
              <Progress value={progressPercentage} className="h-2" />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="p-10 bg-white shadow-2xl border-0 rounded-2xl">
            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Clarification Questions
                </h2>
              </div>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: 128 }}
                transition={{ delay: 0.2 }}
                className="h-1.5 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 rounded-full mb-6"
              />

              {userInput && (
                <Card className="p-5 bg-gradient-to-r from-blue-50 via-indigo-50 to-violet-50 border-blue-200 rounded-xl shadow-sm mb-4">
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-600 rounded-full p-1.5">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-blue-900 font-medium text-sm mb-1">
                        Your Original Requirement:
                      </p>
                      <p className="text-blue-800 text-sm">
                        "{userInput}"
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {/* ✅ Show info when previous answers are loaded */}
              {hasPreviousAnswers && (
                <Card className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200 rounded-xl shadow-sm">
                  <div className="flex items-center gap-3">
                    <RotateCcw className="w-5 h-5 text-green-600" />
                    <p className="text-green-900 text-sm">
                      <span className="font-semibold">Your previous answers have been loaded.</span> You can review and modify them before resubmitting.
                    </p>
                  </div>
                </Card>
              )}
            </div>

            <motion.div
              className="space-y-5"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {questions.map((q, index) => {
                const key = q.id || q.question
                const hasAnswer = answers[key] && answers[key].trim().length > 0
                
                return (
                  <motion.div
                    key={key}
                    variants={itemVariants}
                  >
                    <Card className={`p-6 border-2 transition-all duration-300 rounded-xl ${
                      hasAnswer 
                        ? 'border-green-300 bg-green-50/30' 
                        : 'border-gray-200 bg-white'
                    } hover:border-violet-300 hover:shadow-lg`}>
                      <div className="flex items-start gap-4">
                        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-md ${
                          hasAnswer
                            ? 'bg-gradient-to-br from-green-100 to-emerald-100 text-green-700'
                            : 'bg-gradient-to-br from-violet-100 to-purple-100 text-violet-700'
                        }`}>
                          {hasAnswer ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <h3 className="font-bold text-lg text-gray-800 leading-relaxed">
                              {q.question}
                            </h3>
                          </div>

                          {q.hint && (
                            <div className="flex items-start gap-2 mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                              <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                              <p className="text-sm text-amber-800 italic">
                                <span className="font-semibold">Hint:</span> {q.hint}
                              </p>
                            </div>
                          )}

                          <AutoExpandTextarea
                            value={answers[key] || ""}
                            onChange={(e) => setAnswers({ ...answers, [key]: e.target.value })}
                            placeholder="Type your answer here..."
                            className="w-full text-base border-2 transition-all border-gray-300 focus:border-violet-500 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-opacity-50"
                          />
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                )
              })}
            </motion.div>

            {!allAnswered && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <Card className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200 mt-6 rounded-xl">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-600" />
                    <p className="text-sm text-amber-900">
                      <span className="font-semibold">Note:</span> You can proceed with partial answers, but completing all questions will help generate a more accurate requirements document.
                    </p>
                  </div>
                </Card>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-8"
            >
              <Button
                onClick={handleSubmit}
                disabled={!isConnected || isSubmitting || answeredCount === 0}
                size="lg"
                className={`w-full text-lg py-6 shadow-lg transition-all ${
                  allAnswered && isConnected
                    ? 'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-violet-500/30'
                    : 'bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800'
                }`}
              >
                {!isConnected ? (
                  <>
                    <AlertCircle className="w-5 h-5 mr-2" />
                    Not Connected
                  </>
                ) : isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : answeredCount === 0 ? (
                  <>
                    <AlertCircle className="w-5 h-5 mr-2" />
                    Please answer at least one question
                  </>
                ) : allAnswered ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    {hasPreviousAnswers ? 'Update Answers & Continue' : 'Submit Answers & Start Research'}
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                ) : (
                  <>
                    Continue with Partial Answers
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </motion.div>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

export default Stage2ClarificationQuestions