import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'

function Dashboard() {
  const [reports, setReports] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  // Fetch reports dynamically from backend on component mount
  useEffect(() => {
    fetchDashboardData()
  }, [])

  async function fetchDashboardData() {
    setIsLoading(true)
    setError('')
    try {
      const response = await fetch('http://localhost:8080/api/tests/reports')
      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`)
      }
      const data = await response.json()
      setReports(data)
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err)
      setError('Could not connect to backend server. Showing offline demo data.')
      
      // Fallback mock data matching your existing layout style
      setReports([
        { id: 'RPT-001', name: 'Login Functionality Test', type: 'Functional Test', executedAt: 'Today, 10:30 AM', status: 'Passed' },
        { id: 'RPT-002', name: 'API Performance Test', type: 'Performance Test', executedAt: 'Today, 09:45 AM', status: 'Failed' },
        { id: 'RPT-003', name: 'User Registration Test', type: 'Integration Test', executedAt: 'Yesterday, 04:20 PM', status: 'Passed' },
        { id: 'RPT-004', name: 'Student Profile Update', type: 'Functional Test', executedAt: 'Today, 11:15 AM', status: 'Passed' }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  // Calculate dynamic metrics
  const totalTests = reports.length
  const passedTests = reports.filter(r => (r.status || 'passed').toLowerCase() === 'passed').length
  const failedTests = reports.filter(r => (r.status || '').toLowerCase() === 'failed').length
  const successRate = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0

  // Get the last 3 tests for recent activity feed
  const recentActivities = [...reports].slice(-3).reverse()

  return (
    <div className="dashboard-page">
      <section className="welcome">
        <div>
          <h1>Testing Dashboard</h1>
          <p>
            Monitor test execution, review reports and manage background tasks.
          </p>
        </div>

        <NavLink to="/test-runner" className="primary-btn">
          + New Test
        </NavLink>
      </section>

      {error && (
        <div className="alert-banner" style={{ padding: '10px', background: '#fef2f2', color: '#dc2626', borderRadius: '4px', marginBottom: '20px', fontSize: '14px' }}>
          {error}
        </div>
      )}

      <section className="stats">
        <div className="stat-card">
          <span>Total Tests</span>
          <h2>{isLoading ? '...' : totalTests}</h2>
          <small>All executed tests</small>
        </div>

        <div className="stat-card">
          <span>Passed</span>
          <h2 className="green">{isLoading ? '...' : passedTests}</h2>
          <small>Successful tests</small>
        </div>

        <div className="stat-card">
          <span>Failed</span>
          <h2 className="red">{isLoading ? '...' : failedTests}</h2>
          <small>Tests requiring attention</small>
        </div>

        {/* Replaced Reports card with Success Rate card */}
        <div className="stat-card">
          <span>Success Rate</span>
          <h2>{isLoading ? '...' : `${successRate}%`}</h2>
          <small>Overall passing percentage</small>
        </div>
      </section>

      <section className="content-card">
        <h2>Quick Actions</h2>
        <p>Choose an operation to get started.</p>

        <div className="actions">
          <NavLink to="/test-runner">Run a Test</NavLink>
          <NavLink to="/reports">View Reports</NavLink>
          <NavLink to="/background-tasks">View Background Tasks</NavLink>
        </div>
      </section>

      <section className="content-card activity-card">
        <div className="activity-heading">
          <div>
            <h2>Recent Activity</h2>
            <p>Showing your last 3 test executions.</p>
          </div>

          <NavLink to="/reports">View All</NavLink>
        </div>

        <div className="activity-list">
          {isLoading ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
              Loading recent activity...
            </div>
          ) : recentActivities.length > 0 ? (
            recentActivities.map((activity, index) => (
              <div className="activity-row" key={activity.id || index}>
                <div>
                  <strong>{activity.name || activity.testName}</strong>
                  <small>{activity.type || activity.testType} · {activity.executedAt || activity.time}</small>
                </div>

                <span className={`status-badge ${(activity.status || 'passed').toLowerCase()}`}>
                  {activity.status || 'Passed'}
                </span>
              </div>
            ))
          ) : (
            <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
              No recent test activity found.
            </div>
          )}
        </div>

        
      </section>
    </div>
  )
}

export default Dashboard