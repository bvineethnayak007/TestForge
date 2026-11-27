import { useState, useEffect } from 'react'

function Reports() {
  const [reports, setReports] = useState([])
  const [selectedType, setSelectedType] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  
  // State for managing the Report Detail Modal
  const [selectedReport, setSelectedReport] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const reportsPerPage = 10

  // Fetch reports from backend on component mount
  useEffect(() => {
    fetchReports()
  }, [])

  async function fetchReports() {
    setIsLoading(true)
    setError('')
    try {
      const response = await fetch('http://localhost:8080/api/tests/reports')
      
      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`)
      }
      
      const data = await response.json()
      setReports(data.reverse())
    } catch (err) {
      console.error('Failed to fetch reports from backend:', err)
      setError('Could not connect to backend server. Showing offline demo data.')
      
      // Fallback mock data
      setReports([
        { 
          id: 'RPT-001', 
          name: 'Login Functionality Test', 
          type: 'Functional Testing', 
          targetUrl: 'https://example.com/login', 
          executedAt: '06 Nov 2026', 
          status: 'Passed',
          method: 'POST',
          responseStatus: 200,
          responseBody: { token: "eyJhbGciOiJIUzI1Ni...", message: "Login successful" }
        },
        { 
          id: 'RPT-002', 
          name: 'API Performance Test', 
          type: 'Performance Testing', 
          targetUrl: 'https://example.com/api/performance', 
          executedAt: '05 Nov 2026', 
          status: 'Failed',
          method: 'GET',
          responseStatus: 500,
          responseBody: { error: "Internal Server Error", details: "Database connection timeout" }
        },
        { 
          id: 'RPT-003', 
          name: 'User Registration Test', 
          type: 'Integration Testing', 
          targetUrl: 'https://example.com/user/registration', 
          executedAt: '04 Nov 2026', 
          status: 'Passed',
          method: 'PUT',
          responseStatus: 200,
          responseBody: { success: true, userId: 4, updated: true }
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const filteredReports = selectedType === 'All' 
    ? reports 
    : reports.filter(report => (report.type || report.testType) === selectedType)

  const indexOfLastReport = currentPage * reportsPerPage
  const indexOfFirstReport = indexOfLastReport - reportsPerPage
  const currentReports = filteredReports.slice(indexOfFirstReport, indexOfLastReport)
  const totalPages = Math.ceil(filteredReports.length / reportsPerPage) || 1

  function handleNextPage() {
    if (currentPage < totalPages) setCurrentPage(prev => prev + 1)
  }

  function handlePrevPage() {
    if (currentPage > 1) setCurrentPage(prev => prev - 1)
  }

  function handleFilterChange(e) {
    setSelectedType(e.target.value)
    setCurrentPage(1)
  }

  function handleViewReport(report) {
    setSelectedReport(report)
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
    setSelectedReport(null)
  }

  // Safely resolve HTTP method regardless of backend DTO/Entity field naming
  function getReportMethod(report) {
    if (!report) return 'GET'
    const directMatch =
      report.httpMethod ||
      report.method ||
      report.requestMethod ||
      report.reqMethod

    if (directMatch) return String(directMatch).toUpperCase()

    const scannedMatch = Object.values(report).find((val) =>
      ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(String(val).toUpperCase())
    )
    return scannedMatch ? String(scannedMatch).toUpperCase() : 'GET'
  }

  // Safe formatter to handle both objects and JSON strings without crashing
  function formatResponseBody(body) {
    if (!body) return '{ }'
    try {
      if (typeof body === 'object') {
        return JSON.stringify(body, null, 2)
      }
      const parsed = JSON.parse(body)
      return JSON.stringify(parsed, null, 2)
    } catch {
      return String(body)
    }
  }

  return (
    <div className="reports-page">
      <div className="page-heading">
        <h1>Reports</h1>
        <p>View and manage your test execution reports.</p>
      </div>

      <section className="content-card reports-card">
        <div className="reports-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <h2>Generated Reports</h2>
            <p>Recent test execution records.</p>
          </div>

          <div className="filter-container" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <label htmlFor="typeFilter" style={{ fontWeight: '500' }}>Filter by Type:</label>
            <select
              id="typeFilter"
              value={selectedType}
              onChange={handleFilterChange}
              style={{ padding: '6px 12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
            >
              <option value="All">All Types</option>
              <option value="Functional Testing">Functional Testing</option>
              <option value="Status Code Testing">Status Code Testing</option>
              <option value="Response Testing">Response Testing</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="alert-banner" style={{ padding: '10px', background: '#fef2f2', color: '#dc2626', borderRadius: '4px', marginBottom: '15px', fontSize: '14px' }}>
            {error}
          </div>
        )}

        <div className="table-responsive">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Report ID</th>
                <th>Test Name</th>
                <th>Type</th>
                <th>URL</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    Loading reports from server...
                  </td>
                </tr>
              ) : currentReports.length > 0 ? (
                currentReports.map((report) => (
                  <tr key={report.id || report.reportId}>
                    <td>{report.id || report.reportId}</td>
                    <td>{report.name || report.testName}</td>
                    <td>{report.type || report.testType}</td>
                    <td>{report.url || report.targetUrl}</td>
                    <td>{report.date || report.executedAt}</td>
                    <td>
                      <span className={`status-badge ${(report.status || 'passed').toLowerCase()}`}>
                        {report.status || 'Passed'}
                      </span>
                    </td>
                    <td>
                      <button 
                        onClick={() => handleViewReport(report)}
                        style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', padding: 0, fontWeight: '500', textDecoration: 'underline' }}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    No reports found for the selected test type.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="reports-footer" style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <small className="demo-note">
            Showing {filteredReports.length > 0 ? indexOfFirstReport + 1 : 0} to {Math.min(indexOfLastReport, filteredReports.length)} of {filteredReports.length} entries
          </small>

          <div className="pagination-controls" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button 
              onClick={handlePrevPage} 
              disabled={currentPage === 1}
              style={{ padding: '6px 14px', borderRadius: '4px', border: '1px solid #cbd5e1', background: currentPage === 1 ? '#f1f5f9' : '#fff', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
            >
              Previous
            </button>
            <span style={{ fontSize: '14px', fontWeight: '500' }}>
              Page {currentPage} of {totalPages}
            </span>
            <button 
              onClick={handleNextPage} 
              disabled={currentPage === totalPages || totalPages === 0}
              style={{ padding: '6px 14px', borderRadius: '4px', border: '1px solid #cbd5e1', background: (currentPage === totalPages || totalPages === 0) ? '#f1f5f9' : '#fff', cursor: (currentPage === totalPages || totalPages === 0) ? 'not-allowed' : 'pointer' }}
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {/* Report Detail Modal */}
      {isModalOpen && selectedReport && (
        <div className="modal-backdrop" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="modal-content" style={{ background: '#fff', padding: '25px', borderRadius: '8px', width: '90%', maxWidth: '600px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h2>Execution Details: {selectedReport.id || selectedReport.reportId}</h2>
              <button onClick={closeModal} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', fontWeight: 'bold' }}>×</button>
            </div>

            <div style={{ marginBottom: '15px', fontSize: '14px', color: '#475569' }}>
              <p><strong>Test Name:</strong> {selectedReport.name || selectedReport.testName}</p>
              <p><strong>Target URL:</strong> {selectedReport.url || selectedReport.targetUrl}</p>
              <p style={{ marginTop: '8px' }}>
                <strong>Request Method:</strong>{' '}
                <span style={{ background: '#e2e8f0', padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace', fontWeight: '600' }}>
                  {getReportMethod(selectedReport)}
                </span>
              </p>
              <p style={{ marginTop: '8px' }}>
                <strong>Response Status:</strong>{' '}
                <span style={{ fontWeight: '600', color: (selectedReport.status === 'Passed') ? '#16a34a' : '#dc2626' }}>
                  HTTP {selectedReport.statusCode || selectedReport.responseStatus || 200}
                </span>
              </p>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '5px', fontSize: '14px' }}>Response Body:</label>
              <pre style={{ background: '#000000', color: '#ffffff', padding: '12px', borderRadius: '6px', overflowX: 'auto', fontSize: '13px', maxHeight: '200px', margin: 0 }}>
                {formatResponseBody(selectedReport.responseBody)}
              </pre>
            </div>

            <div style={{ textAlign: 'right' }}>
              <button 
                onClick={closeModal}
                style={{ padding: '8px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '500' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Reports