import { useRef } from 'react'
import ConfidenceMeter from './ConfidenceMeter'
import FeatureChart from './FeatureChart'
import ModelBreakdown from './ModelBreakdown'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const GRADE_CONFIGS = {
  A: { emoji: '🏆', color: '#10b981', bg: 'bg-emerald-500/10', ring: 'ring-emerald-500/30', label: 'Excellent' },
  B: { emoji: '⭐', color: '#3b82f6', bg: 'bg-blue-500/10', ring: 'ring-blue-500/30', label: 'Good' },
  C: { emoji: '📚', color: '#f59e0b', bg: 'bg-amber-500/10', ring: 'ring-amber-500/30', label: 'Average' },
  Fail: { emoji: '⚠️', color: '#ef4444', bg: 'bg-red-500/10', ring: 'ring-red-500/30', label: 'Needs Improvement' },
}

function ScoreRing({ score }) {
  const radius = 60
  const circ = 2 * Math.PI * radius
  const offset = circ - (score / 100) * circ

  const color = score >= 75 ? '#10b981' : score >= 60 ? '#3b82f6' : score >= 40 ? '#f59e0b' : '#ef4444'

  return (
    <div className="relative flex items-center justify-center" style={{ width: 160, height: 160 }}>
      <svg width="160" height="160" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={radius} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="10" />
        <circle
          cx="80" cy="80" r={radius}
          fill="none" stroke={color} strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 80 80)"
          style={{
            transition: 'stroke-dashoffset 1.8s cubic-bezier(0.4,0,0.2,1)',
            filter: `drop-shadow(0 0 10px ${color}aa)`
          }}
        />
        <text x="80" y="75" textAnchor="middle" fill="white" fontSize="26" fontWeight="900" fontFamily="Inter">
          {score.toFixed(1)}
        </text>
        <text x="80" y="93" textAnchor="middle" fill={color} fontSize="11" fontFamily="Inter" fontWeight="600">
          out of 100
        </text>
      </svg>
    </div>
  )
}

function GradeProbabilities({ probs }) {
  const grades = ['A', 'B', 'C', 'Fail']
  const colors = { A: '#10b981', B: '#3b82f6', C: '#f59e0b', Fail: '#ef4444' }

  return (
    <div className="space-y-3">
      {grades.map(g => {
        const pct = Math.round((probs[g] || 0) * 100)
        return (
          <div key={g} className="flex items-center gap-3">
            <span className={`grade-badge-${g} text-white w-12 text-center`}>{g}</span>
            <div className="flex-1 h-2.5 bg-dark-600 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${pct}%`, background: colors[g], boxShadow: `0 0 8px ${colors[g]}66` }}
              />
            </div>
            <span className="text-sm text-gray-400 w-10 text-right">{pct}%</span>
          </div>
        )
      })}
    </div>
  )
}

export default function ResultsDashboard({ result, onReset }) {
  const reportRef = useRef(null)
  const cfg = GRADE_CONFIGS[result.grade] || GRADE_CONFIGS['C']

  const radarData = result.feature_importance?.map(f => ({
    subject: f.label,
    value: Math.round(f.importance * 100)
  })) || []

  const handleDownloadPDF = async () => {
    const el = reportRef.current
    if (!el) return
    const canvas = await html2canvas(el, { backgroundColor: '#0a0f1e', scale: 1.5 })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    const pdfW = pdf.internal.pageSize.getWidth()
    const ratio = canvas.height / canvas.width
    pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfW * ratio)
    pdf.save(`${result.name || 'student'}_prediction_${new Date().toISOString().slice(0, 10)}.pdf`)
  }

  return (
    <div className="max-w-5xl mx-auto" ref={reportRef}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">
            Results for <span className="text-brand-400">{result.name}</span>
          </h2>
          <p className="text-gray-500 text-sm mt-0.5">
            Generated {new Date(result.timestamp).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleDownloadPDF}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 bg-dark-700 text-gray-300 text-sm font-medium hover:bg-dark-600 transition-colors">
            ⬇️ PDF Report
          </button>
          <button onClick={onReset}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 bg-dark-700 text-gray-300 text-sm font-medium hover:bg-dark-600 transition-colors">
            🔄 New Prediction
          </button>
        </div>
      </div>

      {/* Top row: score + grade + confidence */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
        {/* Score */}
        <div className="glass-card p-6 flex flex-col items-center justify-center gap-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Predicted Score</span>
          <ScoreRing score={result.predicted_percentage} />
          <span className="text-sm text-gray-500">Ensemble weighted average</span>
        </div>

        {/* Grade */}
        <div className={`glass-card p-6 flex flex-col items-center justify-center gap-4 ${cfg.bg} ring-1 ${cfg.ring}`}>
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Grade Category</span>
          <div className="text-6xl animate-float">{cfg.emoji}</div>
          <div className="text-center">
            <div className={`grade-badge-${result.grade} text-white text-2xl px-5 py-2 rounded-xl`}>
              Grade {result.grade}
            </div>
            <p className="text-sm mt-2" style={{ color: cfg.color }}>{cfg.label}</p>
          </div>
        </div>

        {/* Confidence */}
        <div className="glass-card p-6 flex flex-col items-center justify-center gap-2">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Model Confidence</span>
          <ConfidenceMeter value={result.confidence} />
        </div>
      </div>

      {/* Middle row: individual model scores + grade probabilities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Individual Model Predictions</h3>
          <ModelBreakdown predictions={result.individual_predictions} ensemble={result.predicted_percentage} />
        </div>

        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Grade Probability Distribution</h3>
          {result.grade_probabilities ? (
            <GradeProbabilities probs={result.grade_probabilities} />
          ) : (
            <p className="text-gray-500 text-sm">No probability data</p>
          )}
        </div>
      </div>

      {/* Bottom row: SHAP feature importance + radar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-card p-6">
          <FeatureChart data={result.feature_importance} />
        </div>

        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Feature Radar Map</h3>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.07)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <Radar name="Importance" dataKey="value" stroke="#1a66ff" fill="#1a66ff" fillOpacity={0.2}
                  strokeWidth={2} dot={{ r: 3, fill: '#1a66ff' }} />
                <Tooltip
                  formatter={(v) => [`${v}%`, 'Importance']}
                  contentStyle={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                  labelStyle={{ color: '#9ca3af' }}
                  itemStyle={{ color: '#60a5fa' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-sm text-center py-8">Radar data unavailable</p>
          )}
        </div>
      </div>
    </div>
  )
}
