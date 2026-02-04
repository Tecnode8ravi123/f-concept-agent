"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Sparkles, FileText, Search, Lightbulb, CheckCircle2, Zap, ArrowRight, Rocket, Brain, Settings, Package, TrendingUp, Award, Target } from "lucide-react"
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
        staggerChildren: 0.08,
        delayChildren: 0.1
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
        stiffness: 120,
        damping: 12
      }
    }
  }

  const highlights = [
    {
      icon: Zap,
      title: "8-Stage Workflow",
      description: "Automated intelligent process",
      color: "from-amber-500 to-orange-600",
      bgColor: "from-amber-50 to-orange-50"
    },
    {
      icon: Brain,
      title: "AI-Powered",
      description: "Advanced research & analysis",
      color: "from-purple-500 to-indigo-600",
      bgColor: "from-purple-50 to-indigo-50"
    },
    {
      icon: Target,
      title: "Complete Deliverables",
      description: "BOM, CAD, & manufacturing plans",
      color: "from-green-500 to-emerald-600",
      bgColor: "from-green-50 to-emerald-50"
    },
    {
      icon: Award,
      title: "Production-Ready",
      description: "Industry-grade outputs",
      color: "from-blue-500 to-cyan-600",
      bgColor: "from-blue-50 to-cyan-50"
    }
  ]

  const keyFeatures = [
    { icon: FileText, text: "Requirements Analysis", color: "text-gray-600" },
    { icon: Search, text: "Deep Research", color: "text-slate-600" },
    { icon: Lightbulb, text: "Concept Generation", color: "text-gray-700" },
    { icon: CheckCircle2, text: "Auto-Save Progress", color: "text-emerald-600" }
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
          className="max-w-5xl w-full space-y-8"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          {/* Logo */}
          <motion.div variants={itemVariants} className="flex justify-center">
            <motion.div
              className="relative"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-gray-600 to-slate-700 blur-2xl opacity-30 rounded-full" />
              <Image
                src="/tecnod8-logo.svg"
                alt="Tecnod8.ai"
                width={200}
                height={50}
                className="h-12 w-auto relative z-10"
                priority
              />
            </motion.div>
          </motion.div>

          {/* Header Section */}
          <motion.div variants={itemVariants} className="text-center space-y-4">
            <Badge className="bg-gradient-to-r from-gray-700 to-gray-800 text-white px-4 py-1.5">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              AI-Powered Engineering Platform
            </Badge>

            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-gray-900 via-slate-800 to-gray-900 bg-clip-text text-transparent leading-tight">
              Engineering Concept
              <br />
              <span className="text-4xl md:text-5xl">Workflow</span>
            </h1>

            <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Transform your ideas into comprehensive engineering concepts through our
              <span className="font-semibold text-gray-800"> AI-powered workflow</span>
            </p>
          </motion.div>

          {/* ✅ START BUTTON - At Top */}
          <motion.div variants={itemVariants} className="flex flex-col items-center gap-4">
            <Button
              onClick={onStart}
              disabled={isLoading}
              size="lg"
              className="bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-800 hover:to-gray-900 text-white px-12 py-7 text-xl font-bold rounded-2xl shadow-2xl shadow-gray-500/40 hover:shadow-gray-500/60 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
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

            {/* Quick Stats */}
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse" />
                <span className="font-medium">Backend-controlled</span>
              </div>
              <div className="w-1 h-1 bg-gray-400 rounded-full" />
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span className="font-medium">Auto-saved</span>
              </div>
              <div className="w-1 h-1 bg-gray-400 rounded-full" />
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span className="font-medium">8 Stages</span>
              </div>
            </div>
          </motion.div>

          {/* ✅ KEY HIGHLIGHTS - Attractive Grid */}
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
            variants={containerVariants}
          >
            {highlights.map((highlight, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                <Card className={`p-5 border-0 shadow-xl rounded-2xl bg-gradient-to-br ${highlight.bgColor} hover:shadow-2xl transition-all duration-300 group relative overflow-hidden h-full`}>
                  <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 rounded-full blur-2xl" />
                  <div className="relative flex flex-col items-center text-center gap-3">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${highlight.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <highlight.icon className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-gray-900 mb-1">{highlight.title}</h3>
                      <p className="text-xs text-gray-700">{highlight.description}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          {/* Key Features List */}
          <motion.div variants={itemVariants}>
            <Card className="p-6 bg-white/80 backdrop-blur-sm shadow-xl border-0 rounded-2xl">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {keyFeatures.map((feature, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group"
                    whileHover={{ x: 4 }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-100 to-slate-100 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                      <feature.icon className={`w-5 h-5 ${feature.color}`} />
                    </div>
                    <span className="text-sm font-semibold text-gray-700">{feature.text}</span>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Bottom Info Card */}
          <motion.div variants={itemVariants}>
            <Card className="p-5 bg-gradient-to-r from-gray-50 via-slate-50 to-gray-100 border-2 border-gray-200 rounded-2xl shadow-lg">
              <div className="flex items-start gap-4">
                <div className="bg-gradient-to-br from-gray-700 to-gray-800 rounded-2xl p-3 shrink-0">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900 mb-1 flex items-center gap-2">
                    Powered by Advanced AI
                    <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                      Production-Ready
                    </Badge>
                  </h4>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    Leveraging cutting-edge AI to analyze requirements, conduct deep research, 
                    generate innovative concepts, and deliver comprehensive engineering solutions 
                    tailored to your specific needs.
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Workflow Preview Badge */}
          <motion.div variants={itemVariants} className="flex justify-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur-sm rounded-full border border-gray-200 shadow-md">
              <TrendingUp className="w-4 h-4 text-gray-600" />
              <span className="text-xs font-medium text-gray-700">From concept to deliverables in 8 intelligent stages</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}