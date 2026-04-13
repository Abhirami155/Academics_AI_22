import { useState } from 'react'

const FIELDS = [
  { key: 'name', label: 'Student Name', type: 'text', placeholder: 'e.g. Alice Johnson', icon: '👤', col: 2 },
  { key: 'age', label: 'Age', type: 'number', placeholder: '18', icon: '🎂', min: 10, max: 60, col: 1 },
  { key: 'attendance', label: 'Attendance (%)', type: 'number', placeholder: '85', icon: '📅', min: 0, max: 100, col: 1 },
  { key: 'prev_marks', label: 'Previous Semester Marks', type: 'number', placeholder: '72', icon: '📝', min: 0, max: 100, col: 1 },
  { key: 'study_hours', label: 'Study Hours / Day', type: 'number', placeholder: '5', icon: '⏱️', min: 0, max: 24, step: 0.5, col: 1 },
  { key: 'internal_score', label: 'Internal Assessment Score', type: 'number', placeholder: '78', icon: '📊', min: 0, max: 100, col: 1 },
]

const DEFAULTS = {
  name: '', age: '', attendance: '', prev_marks: '',
  study_hours: '', internal_score: '', extracurricular: false
}

export default function InputForm({ onSubmit, error }) {
  const [form, setForm] = useState(DEFAULTS)
  const [touched, setTouched] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const validate = (f) => {
    const errs = {}
    if (!f.name.trim()) errs.name = 'Name is required'
    if (!f.age || f.age < 10 || f.age > 60) errs.age = 'Age must be 10–60'
    if (f.attendance === '' || f.attendance < 0 || f.attendance > 100) errs.attendance = 'Must be 0–100'
    if (f.prev_marks === '' || f.prev_marks < 0 || f.prev_marks > 100) errs.prev_marks = 'Must be 0–100'
    if (f.study_hours === '' || f.study_hours < 0 || f.study_hours > 24) errs.study_hours = 'Must be 0–24'
    if (f.internal_score === '' || f.internal_score < 0 || f.internal_score > 100) errs.internal_score = 'Must be 0–100'
    return errs
  }

  const errs = validate(form)
  const isValid = Object.keys(errs).length === 0

  const handleChange = (key, val) => {
    setForm(p => ({ ...p, [key]: val }))
  }

  const handleBlur = (key) => setTouched(p => ({ ...p, [key]: true }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setTouched(Object.fromEntries(FIELDS.map(f => [f.key, true])))
    if (!isValid) return
    setSubmitting(true)
    await onSubmit(form)
    setSubmitting(false)
  }

  const handleFill = () => {
    setForm({
      name: 'Alice Johnson',
      age: '20',
      attendance: '85',
      prev_marks: '72',
      study_hours: '5',
      internal_score: '78',
      extracurricular: true
    })
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="glass-card p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-white">Student Information</h2>
            <p className="text-gray-400 text-sm mt-1">Enter student details to predict academic performance</p>
          </div>
          <button type="button" onClick={handleFill}
            className="text-xs text-brand-400 border border-brand-500/30 px-3 py-1.5 rounded-lg hover:bg-brand-500/10 transition-colors">
            Load Sample Data
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-2 gap-5">
            {FIELDS.map(field => {
              const showErr = touched[field.key] && errs[field.key]
              return (
                <div key={field.key} className={field.col === 2 ? 'col-span-2' : 'col-span-2 sm:col-span-1'}>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <span className="mr-2">{field.icon}</span>{field.label}
                  </label>
                  <input
                    id={`field-${field.key}`}
                    type={field.type}
                    value={form[field.key]}
                    placeholder={field.placeholder}
                    min={field.min}
                    max={field.max}
                    step={field.step || (field.type === 'number' ? 0.1 : undefined)}
                    onChange={e => handleChange(field.key, e.target.value)}
                    onBlur={() => handleBlur(field.key)}
                    className={`input-field ${showErr ? 'border-red-500/60 focus:border-red-500' : ''}`}
                  />
                  {showErr && (
                    <p className="text-red-400 text-xs mt-1">{errs[field.key]}</p>
                  )}
                </div>
              )
            })}

            {/* Extracurricular toggle */}
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-3">
                <span className="mr-2">🏆</span>Extracurricular Activities
              </label>
              <div className="flex gap-4">
                {[{ val: true, label: 'Yes — Active participant' }, { val: false, label: 'No — Not participating' }].map(opt => (
                  <button
                    key={String(opt.val)}
                    type="button"
                    onClick={() => handleChange('extracurricular', opt.val)}
                    className={`flex-1 py-3 px-4 rounded-xl border text-sm font-medium transition-all duration-200 ${
                      form.extracurricular === opt.val
                        ? 'border-brand-500 bg-brand-500/15 text-brand-300'
                        : 'border-white/10 bg-dark-700 text-gray-400 hover:border-white/20 hover:text-white'
                    }`}
                  >
                    {opt.val ? '✅' : '❌'} {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-5 p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
              ⚠️ {error}
            </div>
          )}

          <button
            id="predict-btn"
            type="submit"
            disabled={submitting}
            className="btn-primary w-full mt-8 justify-center text-base disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <span>🚀</span>
                Predict Academic Performance
              </>
            )}
          </button>
        </form>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-3 gap-4 mt-6">
        {[
          { icon: '🤖', label: '4 AI Models', desc: 'LR + RF + NN + Classifier' },
          { icon: '🔬', label: 'SHAP Insights', desc: 'Explainable predictions' },
          { icon: '🎯', label: 'Ensemble', desc: 'Weighted model fusion' },
        ].map(card => (
          <div key={card.label} className="glass-card-hover p-4 text-center">
            <div className="text-2xl mb-2">{card.icon}</div>
            <div className="text-sm font-semibold text-white">{card.label}</div>
            <div className="text-xs text-gray-500 mt-0.5">{card.desc}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
