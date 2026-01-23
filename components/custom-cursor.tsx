"use client"

import { useEffect, useState } from "react"

export function CustomCursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isPointer, setIsPointer] = useState(false)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY })

      const target = e.target as HTMLElement
      if (target) {
        const cursor = window.getComputedStyle(target).cursor
        setIsPointer(
          cursor === "pointer" ||
            target.tagName === "BUTTON" ||
            target.tagName === "A" ||
            !!target.closest("button") ||
            !!target.closest("a"),
        )
      }
    }

    window.addEventListener("mousemove", handleMouseMove)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
    }
  }, [])

  return (
    <>
      <div
        className="custom-cursor-dot"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: isPointer ? "translate(-50%, -50%) scale(0.8)" : "translate(-50%, -50%) scale(1)",
          background: isPointer
            ? "linear-gradient(135deg, #1d4ed8, #1e3a8a)"
            : "linear-gradient(135deg, #3b82f6, #1d4ed8)",
        }}
      />
      <div
        className="custom-cursor-ring"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transform: isPointer ? "translate(-50%, -50%) scale(1.5)" : "translate(-50%, -50%) scale(1)",
          borderColor: isPointer ? "rgba(59, 130, 246, 0.6)" : "rgba(29, 78, 216, 0.4)",
        }}
      />
    </>
  )
}
