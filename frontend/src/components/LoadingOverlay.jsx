export default function LoadingOverlay() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(10,15,30,0.85)', backdropFilter: 'blur(8px)' }}>
      <div className="text-center">
        {/* Orbital spinner */}
        <div className="relative w-24 h-24 mx-auto mb-6">
          <div className="absolute inset-0 rounded-full border-2 border-brand-500/20"></div>
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-brand-400 animate-spin"></div>
          <div className="absolute inset-3 rounded-full border-2 border-transparent border-t-purple-400 animate-spin"
            style={{ animationDuration: '0.8s', animationDirection: 'reverse' }}></div>
          <div className="absolute inset-0 flex items-center justify-center text-2xl animate-pulse">🧠</div>
        </div>

        <h3 className="text-xl font-bold text-white mb-2">Analyzing Performance</h3>
        <p className="text-gray-400 text-sm mb-6 max-w-xs">
          Running ensemble of 4 AI models + SHAP explainability...
        </p>

        {/* Step indicators */}
        <div className="flex flex-col gap-2 text-left inline-block min-w-[220px]">
          {[
            { label: 'Linear Regression', delay: '0ms' },
            { label: 'Random Forest', delay: '300ms' },
            { label: 'Neural Network', delay: '600ms' },
            { label: 'Ensemble Fusion', delay: '900ms' },
            { label: 'SHAP Analysis', delay: '1200ms' },
          ].map(step => (
            <div key={step.label} className="flex items-center gap-3 text-sm"
              style={{ animationDelay: step.delay }}>
              <div className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" style={{ animationDelay: step.delay }}></div>
              <span className="text-gray-300">{step.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
