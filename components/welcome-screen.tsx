"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Sparkles, FileText, Search, Lightbulb, CheckCircle2, Zap, ArrowRight, Rocket, Brain, Settings, Package } from "lucide-react"
import Image from "next/image"
import { motion } from "framer-motion"

interface WelcomeScreenProps {
  onStart: () => void
  isLoading: boolean
}

export function WelcomeScreen({ onStart, isLoading }: WelcomeScreenProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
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

  const features = [
    {
      icon: FileText,
      title: "Requirements Analysis",
      description: "Capture and clarify your engineering requirements with AI guidance",
      gradient: "from-gray-600 to-gray-700",
      bgGradient: "from-gray-50 to-slate-50"
    },
    {
      icon: Search,
      title: "Deep Research",
      description: "AI-powered research from academic and industry sources",
      gradient: "from-gray-700 to-gray-800",
      bgGradient: "from-slate-50 to-gray-100"
    },
    {
      icon: Lightbulb,
      title: "Concept Generation",
      description: "Multiple concept variants with comprehensive trade-off analysis",
      gradient: "from-gray-600 to-slate-700",
      bgGradient: "from-gray-50 to-slate-50"
    },
    {
      icon: CheckCircle2,
      title: "Final Deliverables",
      description: "Complete BOM, CAD files, and manufacturing plans",
      gradient: "from-slate-600 to-gray-700",
      bgGradient: "from-slate-50 to-gray-100"
    }
  ]

  const stages = [
    { name: "Requirements", icon: FileText },
    { name: "Research", icon: Brain },
    { name: "Concepts", icon: Lightbulb },
    { name: "Refinement", icon: Settings },
    { name: "Deliverables", icon: Package }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-slate-50 to-gray-100 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-gray-300/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-slate-300/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-gray-200/20 to-slate-200/20 rounded-full blur-3xl" />
      </div>

      <div className="relative flex flex-col items-center justify-center min-h-screen p-8">
        <motion.div
          className="max-w-6xl w-full space-y-8"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          {/* Header Section */}
          <motion.div variants={itemVariants} className="text-center space-y-6">
            <motion.div
              className="flex justify-center mb-6"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-gray-600 to-slate-700 blur-2xl opacity-30 rounded-full" />
                <Image
                  src="/tecnod8-logo.svg"
                  alt="Tecnod8.ai"
                  width={240}
                  height={60}
                  className="h-14 w-auto relative z-10"
                  priority
                />
              </div>
            </motion.div>

            <div>
              <Badge className="bg-gradient-to-r from-gray-700 to-gray-800 text-white px-4 py-1.5 mb-4">
                <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                AI-Powered Engineering Platform
              </Badge>

              <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-gray-900 via-slate-800 to-gray-900 bg-clip-text text-transparent">
                Engineering Concept Workflow
              </h1>

              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Transform your engineering ideas into comprehensive concepts through our AI-powered workflow.
                <span className="font-semibold text-gray-800"> From initial requirements to final designs</span> in 8 intelligent stages.
              </p>
            </div>
          </motion.div>

          {/* Workflow Timeline */}
          <motion.div variants={itemVariants}>
            <Card className="p-6 bg-white/80 backdrop-blur-sm shadow-xl border-0 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-gray-700" />
                  8-Stage Workflow
                </h3>
                <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                  Automated Process
                </Badge>
              </div>
              <div className="flex items-center justify-between gap-2">
                {stages.map((stage, index) => (
                  <div key={index} className="flex items-center flex-1">
                    <div className="flex flex-col items-center gap-2 flex-1">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-100 to-slate-100 flex items-center justify-center shadow-md border-2 border-gray-200">
                        <stage.icon className="w-5 h-5 text-gray-700" />
                      </div>
                      <span className="text-xs font-medium text-gray-600 text-center">{stage.name}</span>
                    </div>
                    {index < stages.length - 1 && (
                      <div className="w-full h-0.5 bg-gradient-to-r from-gray-200 to-slate-200 mb-6" />
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Features Grid */}
          <motion.div
            className="grid md:grid-cols-2 gap-5"
            variants={containerVariants}
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ y: -8, transition: { duration: 0.2 } }}
              >
                <Card className={`p-6 border-0 shadow-xl rounded-2xl bg-gradient-to-br ${feature.bgGradient} hover:shadow-2xl transition-all duration-300 group relative overflow-hidden`}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/50 rounded-full blur-2xl" />
                  <div className="relative flex items-start gap-4">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shadow-lg shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-900 mb-2">{feature.title}</h3>
                      <p className="text-sm text-gray-700 leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          {/* CTA Section */}
          <motion.div variants={itemVariants} className="text-center space-y-4">
            <Button
              onClick={onStart}
              disabled={isLoading}
              size="lg"
              className="bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-800 hover:to-gray-900 text-white px-10 py-7 text-xl font-bold rounded-2xl shadow-2xl shadow-gray-500/40 hover:shadow-gray-500/60 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                  Initializing Workflow...
                </>
              ) : (
                <>
                  <Rocket className="w-6 h-6 mr-3" />
                  Start New Project
                  <ArrowRight className="w-6 h-6 ml-3" />
                </>
              )}
            </Button>

            <div className="flex items-center justify-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-gray-600 rounded-full animate-pulse" />
                <span>Backend-controlled workflow</span>
              </div>
              <div className="w-1 h-1 bg-gray-400 rounded-full" />
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gray-700" />
                <span>Progress auto-saved</span>
              </div>
              <div className="w-1 h-1 bg-gray-400 rounded-full" />
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gray-700" />
                <span>8 intelligent stages</span>
              </div>
            </div>
          </motion.div>

          {/* Additional Info */}
          <motion.div variants={itemVariants}>
            <Card className="p-5 bg-gradient-to-r from-gray-50 via-slate-50 to-gray-100 border-2 border-gray-200 rounded-2xl shadow-lg">
              <div className="flex items-center gap-3 text-sm text-gray-800">
                <div className="bg-gray-700 rounded-full p-2">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold mb-1">Powered by Advanced AI</p>
                  <p className="text-xs text-gray-700">
                    Our platform leverages cutting-edge AI to analyze requirements, conduct research, generate concepts, and deliver comprehensive engineering solutions tailored to your needs.
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
