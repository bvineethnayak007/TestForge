import { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:8080/api/tests';
const PAGE_SIZE = 10;

function Settings() {
  const [workspaceName, setWorkspaceName] = useState('Team 7');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [reports, setReports] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingReports, setLoadingReports] = useState(false);
  const [sending, setSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  async function loadReports() {
    setLoadingReports(true);
    try {
      const res = await fetch(`${API_BASE}/reports`);
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) 
        ? [...data].sort((a, b) => Number(b.id) - Number(a.id))
          : [];
        setReports(list);
        setCurrentPage(1);
        setSelectedIds((prev) => prev.filter((id) => list.some((r) => r.id === id)));
      }
    } catch (err) {
      console.error('Failed to load reports:', err);
      setErrorMessage('Could not load reports from backend.');
    } finally {
      setLoadingReports(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  const totalPages = Math.max(1, Math.ceil(reports.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedReports = reports.slice(startIndex, startIndex + PAGE_SIZE);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  function toggleSelect(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const pageIds = paginatedReports.map((r) => r.id);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));

  function toggleSelectPage() {
    if (allPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  }

  async function handleSendEmail(e) {
    e.preventDefault();
    setStatusMessage('');
    setErrorMessage('');

    if (!recipientEmail.trim()) {
      setErrorMessage('Please enter a recipient email address.');
      return;
    }
    if (selectedIds.length === 0) {
      setErrorMessage('Please select at least one report to send.');
      return;
    }

    setSending(true);
    try {
      const res = await fetch(`${API_BASE}/reports/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientEmail: recipientEmail.trim(),
          ids: selectedIds,
        }),
      });

      const msg = await res.text();
      if (res.ok) {
        setStatusMessage(msg || `Sent ${selectedIds.length} report(s) successfully.`);
        setSelectedIds([]);
      } else {
        setErrorMessage(msg || 'Failed to send selected reports.');
      }
    } catch (err) {
      console.error('Error sending report email:', err);
      setErrorMessage('Backend connection error while sending email.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div style={{ padding: '30px', maxWidth: '960px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#0f172a' }}>
          Settings
        </h1>
        <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '15px' }}>
          Manage workspace details and email selected API test reports on demand.
        </p>
      </div>

      {statusMessage && (
        <div
          style={{
            marginBottom: '18px',
            padding: '12px 16px',
            borderRadius: '8px',
            background: '#dcfce7',
            color: '#15803d',
            fontWeight: '500',
            fontSize: '14px',
          }}
        >
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div
          style={{
            marginBottom: '18px',
            padding: '12px 16px',
            borderRadius: '8px',
            background: '#fee2e2',
            color: '#b91c1c',
            fontWeight: '500',
            fontSize: '14px',
          }}
        >
          {errorMessage}
        </div>
      )}

      {/* Workspace Name Card */}
      <section
        style={{
          background: '#ffffff',
          borderRadius: '12px',
          padding: '24px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          marginBottom: '24px',
        }}
      >
        <h2 style={{ margin: '0 0 14px 0', fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>
          Workspace Settings
        </h2>
        <label style={{ display: 'block', fontWeight: '600', color: '#0f172a', marginBottom: '8px' }}>
          Workspace Name
        </label>
        <input
          type="text"
          value={workspaceName}
          onChange={(e) => setWorkspaceName(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 12px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            fontSize: '14px',
          }}
        />
      </section>

      {/* Email Selected Reports Card */}
      <form
        onSubmit={handleSendEmail}
        style={{
          background: '#ffffff',
          borderRadius: '12px',
          padding: '24px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '16px',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>
              Email Selected Reports
            </h2>
            <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '13px' }}>
              Choose the specific reports to send ({selectedIds.length} selected).
            </p>
          </div>

          <button
            type="button"
            onClick={loadReports}
            disabled={loadingReports}
            style={{
              background: '#f8fafc',
              color: '#334155',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '8px 14px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            {loadingReports ? 'Loading...' : 'Reload List'}
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '18px',
          }}
        >
          <input
            type="email"
            placeholder="Recipient email (e.g., teammate@example.com)"
            value={recipientEmail}
            onChange={(e) => setRecipientEmail(e.target.value)}
            required
            style={{
              flex: '1 1 280px',
              padding: '10px 12px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '14px',
            }}
          />

          <button
            type="submit"
            disabled={sending || selectedIds.length === 0}
            style={{
              background: selectedIds.length === 0 ? '#93c5fd' : '#2563eb',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              padding: '10px 20px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: selectedIds.length === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            {sending ? 'Sending...' : `Send Selected (${selectedIds.length})`}
          </button>
        </div>

        {reports.length === 0 ? (
          <p style={{ color: '#64748b', fontSize: '14px', margin: '12px 0' }}>
            No reports available to send.
          </p>
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                    <th style={{ padding: '10px 8px', width: '40px' }}>
                      <input
                        type="checkbox"
                        checked={allPageSelected}
                        onChange={toggleSelectPage}
                      />
                    </th>
                    <th style={{ padding: '10px 8px' }}>ID</th>
                    <th style={{ padding: '10px 8px' }}>Test Name</th>
                    <th style={{ padding: '10px 8px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedReports.map((report) => {
                    const checked = selectedIds.includes(report.id);
                    return (
                      <tr
                        key={report.id}
                        onClick={() => toggleSelect(report.id)}
                        style={{
                          borderBottom: '1px solid #f1f5f9',
                          background: checked ? '#eff6ff' : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <td style={{ padding: '10px 8px' }} onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSelect(report.id)}
                          />
                        </td>
                        <td style={{ padding: '10px 8px', fontWeight: '600' }}>#{report.id}</td>
                        <td style={{ padding: '10px 8px' }}>{report.testName || 'API Test'}</td>
                        <td style={{ padding: '10px 8px' }}>{report.status || 'Completed'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* 10-Row Pagination Controls */}
            <div
              style={{
                marginTop: '16px',
                paddingTop: '14px',
                borderTop: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                fontSize: '13px',
                color: '#64748b',
              }}
            >
              <span>
                Showing <strong>{startIndex + 1}</strong>–
                <strong>{Math.min(startIndex + PAGE_SIZE, reports.length)}</strong> of{' '}
                <strong>{reports.length}</strong> reports (10 per page)
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    background: safePage <= 1 ? '#f8fafc' : '#ffffff',
                    color: safePage <= 1 ? '#94a3b8' : '#0f172a',
                    cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                  }}
                >
                  Previous
                </button>

                <span style={{ fontWeight: '600', color: '#0f172a' }}>
                  Page {safePage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    background: safePage >= totalPages ? '#f8fafc' : '#ffffff',
                    color: safePage >= totalPages ? '#94a3b8' : '#0f172a',
                    cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                  }}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </form>
    </div>
  );
}

export default Settings;