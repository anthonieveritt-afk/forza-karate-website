import { shouldShowChristmasDecorations } from '@/lib/christmas'
import './christmas.css'

const FLAKE_COUNT = 36

function flakes() {
  return Array.from({ length: FLAKE_COUNT }, (_, i) => {
    const left = ((i * 53) % 100) + (i % 7) * 0.15
    const size = 3 + (i % 5) * 1.4
    const duration = 9 + (i % 8) * 1.6
    const delay = -((i * 1.37) % 14)
    const drift = ((i % 2 === 0 ? 1 : -1) * (12 + (i % 6) * 10))
    const opacity = 0.55 + (i % 5) * 0.08
    return { left, size, duration, delay, drift, opacity }
  })
}

export default function ChristmasDecorations() {
  if (!shouldShowChristmasDecorations()) return null

  return (
    <div className="forza-snow" aria-hidden>
      {flakes().map((flake, i) => (
        <span
          key={i}
          className="forza-snow-flake"
          style={{
            left: `${flake.left}%`,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
            ['--snow-drift']: `${flake.drift}px`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  )
}
