import { useState } from 'react'
import axios from 'axios'
import InputForm from '../components/InputForm'
import ResultsDashboard from '../components/ResultsDashboard'
import LoadingOverlay from '../components/LoadingOverlay'

const API_BASE = 'http://localhost:5001/api'

export default function Home() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handlePredict = async (formData) => {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const payload = {
        ...formData,
        age: Number(formData.age),
        attendance: Number(formData.attendance),
        prev_marks: Number(formData.prev_marks),
        study_hours: Number(formData.study_hours),
        internal_score: Number(formData.internal_score),
        extracurricular: formData.extracurricular === true || formData.extracurricular === 'true',
      }
      const res = await axios.post(`${API_BASE}/predict`, payload)
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Prediction failed.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setResult(null)
    setError(null)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {loading && <LoadingOverlay />}

      {/* Hero */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-sm font-medium mb-5 animate-pulse-slow">
          <span className="w-2 h-2 rounded-full bg-brand-400"></span>
          AI-Powered Academic Performance Predictor
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
          Predict Your Academic
          <span className="block text-transparent bg-clip-text"
            style={{ backgroundImage: 'linear-gradient(135deg, #3380ff, #a855f7)' }}>
            Performance with AI
          </span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Powered by an ensemble of Linear Regression, Random Forest & Deep Learning — with SHAP explainability.
        </p>
      </div>

      {/* Model pills */}
      <div className="flex flex-wrap justify-center gap-2 mb-10">
        {['Linear Regression', 'Random Forest', 'Neural Network', 'Logistic Classifier', 'SHAP Explainability'].map(m => (
          <span key={m} className="px-3 py-1 rounded-full text-xs font-medium bg-dark-600 border border-white/10 text-gray-300">
            {m}
          </span>
        ))}
      </div>

      {!result ? (
        <InputForm onSubmit={handlePredict} error={error} />
      ) : (
        <ResultsDashboard result={result} onReset={handleReset} />
      )}
    </div>
  )
}
