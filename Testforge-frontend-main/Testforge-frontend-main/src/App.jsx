
import { Routes, Route, NavLink } from 'react-router-dom'
import './App.css'

import Dashboard from './pages/Dashboard'
import TestRunner from './pages/TestRunner'
import Reports from './pages/Reports'
import BackgroundTasks from './pages/BackgroundTasks'
import Settings from './pages/Settings'
import ScheduledTasks from './pages/ScheduledTasks'

function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="logo">TestForge<span>.</span></h2>

        <p className="menu-label">WORKSPACE</p>

        <nav>
          <NavLink to="/" end className="nav-item">
            ▦ Dashboard
          </NavLink>

          <NavLink to="/test-runner" className="nav-item">
            ▶ Test Runner
          </NavLink>

          <NavLink to="/reports" className="nav-item">
            ▤ Reports
          </NavLink>

          <NavLink to="/background-tasks" className="nav-item">
            ◷ Background Tasks
          </NavLink>

          <NavLink to="/scheduled-tasks" className="nav-item">
            🗒  Schedule Tasks
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <NavLink to="/settings" className="nav-item">
            ⚙ Settings
          </NavLink>

          <div className="profile">
            <div className="avatar">V</div>
            <div>
              <strong>Team 7</strong>
              <small>Administrator</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>Workspace / TestFlow</span>
          <span className="online">● System Online</span>
        </header>

        <section className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/test-runner" element={<TestRunner />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/background-tasks" element={<BackgroundTasks />} />
            <Route path="/scheduled-tasks" element={<ScheduledTasks />} />
            <Route path="/settings" element={<Settings />} />
            
          </Routes>
        </section>

        <footer>
          TestForge · Team 7 · React JS + Spring Boot
        </footer>
      </main>
    </div>
  )
}

export default App
