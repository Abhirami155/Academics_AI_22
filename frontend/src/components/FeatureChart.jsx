import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer
} from 'recharts'

const COLORS = [
  '#1a66ff', '#3b82f6', '#60a5fa', '#93c5fd',
  '#a78bfa', '#c4b5fd'
]

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const pct = (payload[0].value * 100).toFixed(1)
    return (
      <div className="glass-card px-4 py-3 text-sm">
        <p className="text-white font-semibold">{payload[0].payload.label}</p>
        <p className="text-brand-400 font-bold">{pct}% importance</p>
      </div>
    )
  }
  return null
}

export default function FeatureChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="text-gray-500 text-sm text-center py-8">No feature importance data available.</p>
  }

  const chartData = [...data].reverse()

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <span className="text-brand-400 font-bold text-sm uppercase tracking-wider">SHAP Feature Importance</span>
        <span className="text-gray-600 text-xs">— which factors influenced this prediction</span>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 0, right: 30, left: 10, bottom: 0 }}
          barCategoryGap="20%"
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
          <XAxis
            type="number"
            domain={[0, 1]}
            tickFormatter={v => `${(v * 100).toFixed(0)}%`}
            tick={{ fill: '#6b7280', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={120}
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="importance" radius={[0, 6, 6, 0]} maxBarSize={24}>
            {chartData.map((entry, index) => (
              <Cell
                key={entry.feature}
                fill={COLORS[index % COLORS.length]}
                style={{ filter: `drop-shadow(0 0 4px ${COLORS[index % COLORS.length]}66)` }}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Legend list */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        {data.map((item, i) => (
          <div key={item.feature} className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                style={{ background: COLORS[i % COLORS.length] }} />
              <span className="text-gray-300">{item.label}</span>
            </div>
            <span className="text-gray-500 font-mono">{(item.importance * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
