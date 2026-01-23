"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { clarificationQuestions } from "@/lib/mock-data"
import { HelpCircle, CheckCircle2, AlertCircle, Sparkles, ArrowRight, Loader2, Clock } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "@/hooks/use-toast"

import type { AgentState } from "@/lib/websocket-types"

interface Stage2Props {
  onNext: () => void
  agentState: AgentState | null
  submitClarificationAnswers: (answers: string) => void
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
  const [isWaitingForBackend, setIsWaitingForBackend] = useState(false)
  const [waitingTime, setWaitingTime] = useState(0) // ✅ Track waiting time

  // Use questions from backend if available, otherwise use mock data
  const questions = agentState?.clarification_questions || clarificationQuestions
  const userInput = agentState?.user_input || "Design a engineering project system for rural communities..."

  const answeredCount = Object.values(answers).filter(a => a.trim().length > 0).length
  const totalQuestions = questions.length
  const progressPercentage = (answeredCount / totalQuestions) * 100
  const allAnswered = answeredCount === totalQuestions

  // ✅ Track waiting time
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    
    if (isWaitingForBackend) {
      setWaitingTime(0)
      interval = setInterval(() => {
        setWaitingTime(prev => prev + 1)
      }, 1000)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isWaitingForBackend])

  // ✅ REMOVED: No longer waiting in Stage 2
  // After submitting answers, immediately move to Stage 3
  // Stage 3 will handle the backend processing and show progress

  // ✅ REMOVED: No timeout needed in Stage 2
  // Timeout handling moved to Stage 3 where backend processing happens

  const handleSubmit = async () => {
    if (!isConnected) {
      console.warn('[Stage2] Cannot submit - not connected')
      toast({
        variant: 'destructive',
        title: 'Not Connected',
        description: 'WebSocket is not connected. Please refresh the page.',
      })
      return
    }

    console.log('[Stage2] ══════════════════════════')
    console.log('[Stage2] Submitting clarification answers')
    console.log('[Stage2] ══════════════════════════')
    
    setIsSubmitting(true)

    try {
      const answersArray = questions.map((q: any) => answers[q.id || q.question] || "")
      const answersString = answersArray.join('. ')
      console.log('[Stage2] Answers string:', answersString)
      console.log('[Stage2] Total answers:', answersArray.length)
      console.log('[Stage2] Questions count:', questions.length)
      // Submit to backend
      submitClarificationAnswers(answersString)
      console.log('[Stage2] ✓ Answers string submitted to backend')
      console.log('[Stage2] → Immediately moving to Stage 3 (Research)')
      console.log('[Stage2] Backend will process in Stage 3 (7-8 minutes)')
      
      // ✅ Immediately move to Stage 3 - don't wait for backend
      // Stage 3 will show the processing status
      setTimeout(() => {
        console.log('[Stage2] Moving to Stage 3...')
        onNext()
      }, 500) // Small delay for smooth transition
      
    } catch (error) {
      console.error('[Stage2] ✗ Error submitting answers:', error)
      setIsSubmitting(false)
      toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description: 'Failed to submit clarification answers. Please try again.',
      })
    }
  }

  // ✅ Format waiting time as MM:SS
  const formatWaitingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50 to-purple-50">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-gradient-to-b from-violet-600 to-purple-600 rounded-full" />
            <h1 className="text-2xl font-bold text-black">
              Stage 2: Clarification Questions
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant={isConnected ? "default" : "destructive"} className={isConnected ? "bg-green-500" : "bg-red-500"}>
              {isConnected ? "Connected" : "Disconnected"}
            </Badge>
            {isWaitingForBackend && (
              <Badge className="bg-blue-500 animate-pulse">
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                Processing {formatWaitingTime(waitingTime)}
              </Badge>
            )}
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

              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">Completion Progress</span>
                  <span className="text-sm font-bold text-violet-700">{Math.round(progressPercentage)}%</span>
                </div>
                <Progress value={progressPercentage} className="h-3" />
              </div>

              <Card className="p-5 bg-gradient-to-r from-blue-50 via-indigo-50 to-violet-50 border-blue-200 rounded-xl shadow-sm">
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
            </div>

            <motion.div
              className="space-y-5"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {questions.map((q, index) => {
                return (
                  <motion.div
                    key={q.id || `question-${index}`}
                    variants={itemVariants}
                  >
                    <Card className="p-6 border-2 transition-all duration-300 rounded-xl border-gray-200 bg-white hover:border-violet-300 hover:shadow-lg">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-md bg-gradient-to-br from-violet-100 to-purple-100 text-violet-700">
                          {index + 1}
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
                            value={answers[q.id || q.question] || ""}
                            onChange={(e) => setAnswers({ ...answers, [q.id || q.question]: e.target.value })}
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

            {!allAnswered && !isWaitingForBackend && (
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

            {/* ✅ Processing Info Card */}
            {isWaitingForBackend && (
              <Card className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 mt-6 rounded-xl">
                <div className="flex items-start gap-4">
                  <Loader2 className="w-6 h-6 text-blue-600 animate-spin flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-base font-bold text-blue-900">
                        Backend Processing...
                      </h3>
                      <Badge className="bg-blue-600 text-white">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatWaitingTime(waitingTime)}
                      </Badge>
                    </div>
                    <p className="text-sm text-blue-800 mb-3">
                      The AI is performing deep research and analysis. This typically takes <strong>7-8 minutes</strong>.
                    </p>
                    <div className="space-y-2 text-xs text-blue-700">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                        <span>Analyzing your clarification answers</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse animation-delay-200" />
                        <span>Conducting comprehensive research</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse animation-delay-400" />
                        <span>Generating requirements document</span>
                      </div>
                    </div>
                    <div className="mt-4 p-3 bg-white/50 rounded-lg">
                      <p className="text-xs text-blue-800">
                        <strong>💓 Connection Status:</strong> WebSocket connection is being kept alive with heartbeat pings. 
                        Timeout set to 10 minutes.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-8"
            >
              <Button
                onClick={handleSubmit}
                disabled={!isConnected || isSubmitting || isWaitingForBackend}
                size="lg"
                className={`w-full text-lg py-6 shadow-lg transition-all ${
                  allAnswered && isConnected && !isWaitingForBackend
                    ? 'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-violet-500/30'
                    : 'bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 opacity-70 cursor-not-allowed'
                }`}
              >
                {!isConnected ? (
                  <>
                    <AlertCircle className="w-5 h-5 mr-2" />
                    Not Connected
                  </>
                ) : isWaitingForBackend ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing... ({formatWaitingTime(waitingTime)})
                  </>
                ) : isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : allAnswered ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    Generate Requirements Document (Takes ~7-8 min)
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                ) : (
                  <>
                    Continue with Current Answers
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
// ```

// ---

// ## **Summary of Changes**

// ### **Key Updates:**

// 1. **✅ 10-Minute Timeout** - Increased from 60 seconds to 600 seconds (10 minutes)
// 2. **✅ Heartbeat Re-enabled** - Sends `ping` every 30 seconds to keep WebSocket alive
// 3. **✅ Connection Health Monitoring** - Tracks time since last message
// 4. **✅ Waiting Time Display** - Shows elapsed time in MM:SS format
// 5. **✅ Processing Info Card** - Visual feedback showing backend is working
// 6. **✅ Better Logging** - Clear indication that backend takes 7-8 minutes

// ### **How It Works:**
// ```
// Frontend submits answers
//     ↓
// WebSocket sends ping every 30 seconds (keeps connection alive)
//     ↓
// Backend processes for 7-8 minutes
//     ↓
// Backend sends state_sync with results
//     ↓
// Frontend receives and progresses to next stage