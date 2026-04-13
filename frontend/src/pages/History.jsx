import { useEffect, useState } from 'react'
import axios from 'axios'

const API_BASE = 'http://localhost:5001/api'

const GRADE_COLORS = { A: 'text-emerald-400', B: 'text-blue-400', C: 'text-amber-400', Fail: 'text-red-400' }

function GradeBadge({ grade }) {
  return (
    <span className={`grade-badge-${grade} text-white`}>{grade}</span>
  )
}

function ConfidenceBar({ value }) {
  const pct = Math.round(value * 100)
  const color = pct >= 70 ? '#10b981' : pct >= 45 ? '#f59e0b' : '#ef4444'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 rounded-full bg-dark-600">
        <div className="h-2 rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-xs text-gray-400 w-10 text-right">{pct}%</span>
    </div>
  )
}

export default function History() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)
  const PER_PAGE = 10

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get(`${API_BASE}/history`)
        setRecords(res.data)
      } catch (e) {
        setError('Could not load history. Is the backend running?')
      } finally {
        setLoading(false)
      }
    }
    fetchHistory()
  }, [])

  const totalPages = Math.ceil(records.length / PER_PAGE)
  const paginated = records.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Prediction History</h1>
        <p className="text-gray-400">Last {records.length} predictions stored in MongoDB</p>
      </div>

      {loading && (
        <div className="glass-card p-8 text-center">
          <div className="inline-block w-8 h-8 border-2 border-brand-400 border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-gray-400">Loading history...</p>
        </div>
      )}

      {error && (
        <div className="glass-card p-6 border-red-500/30 bg-red-500/5 text-red-400 text-center">
          {error}
        </div>
      )}

      {!loading && !error && records.length === 0 && (
        <div className="glass-card p-12 text-center">
          <div className="text-5xl mb-4">📭</div>
          <p className="text-gray-400 text-lg">No predictions yet. Make your first prediction!</p>
        </div>
      )}

      {!loading && paginated.length > 0 && (
        <>
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    {['#', 'Name', 'Score', 'Grade', 'Confidence', 'Attendance', 'Prev Marks', 'Study Hrs', 'Date'].map(h => (
                      <th key={h} className="px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((r, i) => (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                      <td className="px-4 py-4 text-gray-500 text-sm">{(page - 1) * PER_PAGE + i + 1}</td>
                      <td className="px-4 py-4 font-medium text-white">{r.name || '—'}</td>
                      <td className="px-4 py-4">
                        <span className="text-brand-400 font-bold text-lg">{r.predicted_percentage}%</span>
                      </td>
                      <td className="px-4 py-4"><GradeBadge grade={r.grade} /></td>
                      <td className="px-4 py-4 min-w-[120px]">
                        <ConfidenceBar value={r.confidence} />
                      </td>
                      <td className="px-4 py-4 text-gray-300">{r.attendance}%</td>
                      <td className="px-4 py-4 text-gray-300">{r.prev_marks}</td>
                      <td className="px-4 py-4 text-gray-300">{r.study_hours}h</td>
                      <td className="px-4 py-4 text-gray-500 text-xs">
                        {r.timestamp ? new Date(r.timestamp).toLocaleDateString('en-IN', {
                          day: '2-digit', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        }) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-4 py-2 rounded-lg text-sm bg-dark-700 border border-white/10 text-gray-300 disabled:opacity-40 hover:bg-dark-600 transition-colors">
                ← Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                    p === page ? 'bg-brand-500 text-white' : 'bg-dark-700 border border-white/10 text-gray-300 hover:bg-dark-600'
                  }`}>
                  {p}
                </button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-4 py-2 rounded-lg text-sm bg-dark-700 border border-white/10 text-gray-300 disabled:opacity-40 hover:bg-dark-600 transition-colors">
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
