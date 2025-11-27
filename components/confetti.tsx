"use client"

import { useEffect, useState } from "react"

interface ConfettiPiece {
  id: number
  x: number
  color: string
  delay: number
  duration: number
  size: number
}

const COLORS = [
  "oklch(0.85 0.18 85)", // Gold
  "oklch(0.75 0.15 195)", // Cyan
  "oklch(0.6 0.18 155)", // Green
  "oklch(0.7 0.2 330)", // Pink
  "oklch(0.7 0.15 250)", // Blue
  "oklch(0.8 0.15 50)", // Orange
]

export function Confetti() {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([])

  useEffect(() => {
    const newPieces: ConfettiPiece[] = []
    for (let i = 0; i < 30; i++) {
      newPieces.push({
        id: i,
        x: Math.random() * 100,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        delay: Math.random() * 0.5,
        duration: 1 + Math.random() * 1,
        size: 6 + Math.random() * 8,
      })
    }
    setPieces(newPieces)
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="absolute top-0"
          style={{
            left: `${piece.x}%`,
            width: piece.size,
            height: piece.size,
            backgroundColor: piece.color,
            borderRadius: Math.random() > 0.5 ? "50%" : "2px",
            animation: `confetti-fall ${piece.duration}s ease-out ${piece.delay}s forwards`,
            boxShadow: `0 0 6px ${piece.color}`,
          }}
        />
      ))}
    </div>
  )
}
