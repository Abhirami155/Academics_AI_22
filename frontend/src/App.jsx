import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'
import Home from './pages/Home'
import History from './pages/History'

const NAV_LINKS = [
  { to: '/', label: 'Predict', icon: '🎯' },
  { to: '/history', label: 'History', icon: '📋' },
]

export default function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        {/* Navbar */}
        <nav className="sticky top-0 z-50 border-b border-white/10 backdrop-blur-md"
          style={{ background: 'rgba(10,15,30,0.85)' }}>
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center animate-glow"
                style={{ background: 'linear-gradient(135deg,#1a66ff,#7c3aed)' }}>
                <span className="text-lg">🎓</span>
              </div>
              <div>
                <span className="font-bold text-lg text-white">AcademiQ</span>
                <span className="text-brand-400 font-bold text-lg"> AI</span>
              </div>
            </div>

            {/* Nav links */}
            <div className="flex gap-1">
              {NAV_LINKS.map(link => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`
                  }
                >
                  <span>{link.icon}</span>
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </nav>

        {/* Page content */}
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/history" element={<History />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="border-t border-white/5 py-4 text-center text-gray-600 text-xs">
          AcademiQ AI © 2026 — Powered by Linear Regression • Random Forest • Neural Network • Ensemble Learning
        </footer>
      </div>
    </Router>
  )
}
