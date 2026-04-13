import { useEffect, useRef } from 'react'

export default function ConfidenceMeter({ value }) {
  const circleRef = useRef(null)
  const pct = Math.round(value * 100)
  const radius = 70
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (pct / 100) * circumference

  useEffect(() => {
    if (circleRef.current) {
      circleRef.current.style.setProperty('--target-offset', offset)
    }
  }, [offset])

  const getColor = () => {
    if (pct >= 75) return '#10b981'
    if (pct >= 50) return '#3b82f6'
    if (pct >= 30) return '#f59e0b'
    return '#ef4444'
  }

  const getLabel = () => {
    if (pct >= 75) return 'High Confidence'
    if (pct >= 50) return 'Moderate Confidence'
    if (pct >= 30) return 'Low Confidence'
    return 'Very Low'
  }

  const color = getColor()

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: 180, height: 180 }}>
        {/* Background glow */}
        <div className="absolute inset-0 rounded-full opacity-20 blur-xl"
          style={{ background: color }} />

        <svg width="180" height="180" viewBox="0 0 180 180">
          {/* Track */}
          <circle
            cx="90" cy="90" r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Progress */}
          <circle
            ref={circleRef}
            cx="90" cy="90" r={radius}
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 90 90)"
            style={{
              transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)',
              filter: `drop-shadow(0 0 8px ${color}88)`
            }}
          />

          {/* Center text */}
          <text x="90" y="85" textAnchor="middle" fill="white" fontSize="28" fontWeight="800" fontFamily="Inter">
            {pct}%
          </text>
          <text x="90" y="105" textAnchor="middle" fill="rgba(156,163,175,1)" fontSize="11" fontFamily="Inter">
            confidence
          </text>
        </svg>
      </div>

      <div className="mt-3 px-4 py-1.5 rounded-full text-sm font-semibold"
        style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}>
        {getLabel()}
      </div>

      {/* Sub-detail */}
      <p className="text-gray-500 text-xs mt-2 text-center max-w-[160px]">
        Based on model agreement & classifier probability
      </p>
    </div>
  )
}
