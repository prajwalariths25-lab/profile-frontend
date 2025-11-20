import { useEffect, useState } from 'react'
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom'
import Profile from './pages/Profile'
import Dashboard from './pages/Dashboard'

function App() {
  const [viewerName, setViewerName] = useState(() => localStorage.getItem('viewer_name') || '')
  const [tempName, setTempName] = useState(viewerName)
  const [showModal, setShowModal] = useState(!viewerName)

  useEffect(() => {
    if (!viewerName) {
      return
    }
    localStorage.setItem('viewer_name', viewerName)
    window.dispatchEvent(new CustomEvent('viewer-name-updated', { detail: viewerName }))
  }, [viewerName])

  useEffect(() => {
    if (viewerName && !showModal) {
      setTempName(viewerName)
    }
  }, [viewerName, showModal])

  const handleSaveName = (e) => {
    e?.preventDefault()
    const finalName = (tempName || viewerName || 'Anonymous').trim() || 'Anonymous'
    setViewerName(finalName)
    setTempName(finalName)
    setShowModal(false)
  }

  return (
    <BrowserRouter>
      <div className="app-shell">
        <nav className="navbar">
          <div className="navbar__brand">Profile Analytics</div>
          <div className="navbar__links">
            <NavLink to="/" end>
              Profile
            </NavLink>
            <NavLink to="/dashboard">Dashboard</NavLink>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Profile />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>

        {showModal && (
          <div className="name-modal__backdrop">
            <form className="name-modal" onSubmit={handleSaveName}>
              <h2>Welcome!</h2>
              <p>Please enter your name so we can personalize the analytics.</p>
              <input
                type="text"
                autoFocus
                placeholder="Your name"
                value={tempName}
                onChange={(event) => setTempName(event.target.value)}
              />
              <button type="submit">Continue</button>
            </form>
          </div>
        )}
      </div>
    </BrowserRouter>
  )
}

export default App
