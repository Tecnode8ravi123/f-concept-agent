import { Wifi, WifiOff, Sparkles } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"

interface NavbarProps {
  projectTitle?: string
  isConnected?: boolean
}

export function Navbar({ projectTitle = "Engineering Project System", isConnected }: NavbarProps) {
  return (
    <header className="h-12 border-b border-gray-200/60 bg-gradient-to-r from-gray-50 via-slate-100 to-gray-50 backdrop-blur-2xl shadow-lg sticky top-0 z-50">
      <div className="h-full flex items-center justify-between px-4 max-w-screen-2xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="relative group cursor-pointer">
            <div className="absolute -inset-1 bg-gradient-to-r from-gray-400 to-slate-500 rounded-lg opacity-0 group-hover:opacity-20 blur-md transition-all duration-300" />
            <Image
              src="/tecnod8-logo.svg"
              alt="Tecnod8.ai"
              width={110}
              height={26}
              className="h-6 w-auto relative z-10 transition-all group-hover:scale-105 duration-300"
              priority
            />
          </div>

          <div className="h-5 w-px bg-gradient-to-b from-transparent via-gray-300 to-transparent" />

          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-gray-600" />
            <h1 className="text-sm font-bold bg-gradient-to-r from-gray-800 via-slate-700 to-gray-800 bg-clip-text text-transparent tracking-tight">
              {projectTitle}
            </h1>
          </div>
        </div>

        <Badge
          variant={isConnected ? "default" : "destructive"}
          className={`px-3 py-1 gap-1.5 shadow-md transition-all ${
            isConnected
              ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
              : 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700'
          }`}
        >
          <div className="relative">
            {isConnected ? (
              <>
                <div className="absolute inset-0 bg-white rounded-full blur-sm animate-pulse" />
                <Wifi className="w-3 h-3 text-white relative z-10" />
              </>
            ) : (
              <>
                <div className="absolute inset-0 bg-white rounded-full blur-sm opacity-50" />
                <WifiOff className="w-3 h-3 text-white relative z-10" />
              </>
            )}
          </div>
          <span className="text-xs font-semibold text-white">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </Badge>
      </div>
    </header>
  )
}