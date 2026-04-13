const MODEL_META = {
  linear_regression: { label: 'Linear Regression', icon: '📏', color: '#a78bfa', weight: '20%' },
  random_forest: { label: 'Random Forest', icon: '🌲', color: '#10b981', weight: '50%' },
  neural_network: { label: 'Neural Network', icon: '🧠', color: '#3b82f6', weight: '30%' },
}

export default function ModelBreakdown({ predictions, ensemble }) {
  const all = predictions || {}
  const values = Object.values(all).map(Number)
  const min = Math.min(...values, ensemble)
  const max = Math.max(...values, ensemble)
  const range = max - min || 1

  return (
    <div className="space-y-4">
      {Object.entries(MODEL_META).map(([key, meta]) => {
        const val = all[key] ?? null
        if (val === null) return null
        const pct = ((val - min) / range) * 100

        return (
          <div key={key}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2 text-sm">
                <span>{meta.icon}</span>
                <span className="text-gray-300 font-medium">{meta.label}</span>
                <span className="text-gray-600 text-xs">(weight: {meta.weight})</span>
              </div>
              <span className="font-bold text-white">{val.toFixed(1)}%</span>
            </div>
            <div className="h-2 bg-dark-600 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${Math.max(5, pct)}%`,
                  background: meta.color,
                  boxShadow: `0 0 8px ${meta.color}66`
                }}
              />
            </div>
          </div>
        )
      })}

      {/* Ensemble divider */}
      <div className="border-t border-white/10 pt-4 mt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <span>🎯</span>
            <span className="text-brand-300 font-semibold">Ensemble Result</span>
            <span className="text-gray-600 text-xs">(weighted avg)</span>
          </div>
          <span className="font-extrabold text-brand-400 text-lg">{ensemble?.toFixed(1)}%</span>
        </div>
        <div className="h-2.5 bg-dark-600 rounded-full overflow-hidden mt-2">
          <div
            className="h-full rounded-full"
            style={{
              width: `${ensemble || 0}%`,
              background: 'linear-gradient(90deg, #1a66ff, #7c3aed)',
              boxShadow: '0 0 12px rgba(26,102,255,0.5)'
            }}
          />
        </div>
      </div>
    </div>
  )
}
