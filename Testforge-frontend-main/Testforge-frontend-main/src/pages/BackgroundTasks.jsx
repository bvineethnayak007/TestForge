import { useState, useEffect } from 'react';

function BackgroundTasks() {
  const [tasks, setTasks] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');

  useEffect(() => {
    fetchTasks();
    const interval = setInterval(fetchTasks, 1500);
    return () => clearInterval(interval);
  }, []);

  async function fetchTasks() {
    try {
      const response = await fetch('http://localhost:8080/api/tests/tasks');
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (err) {
      console.error('Failed to fetch background tasks:', err);
    }
  }

  // Clicking Refresh calls the backend cache-clearing endpoint
  async function handleRefresh() {
    setIsRefreshing(true);
    setTasks([]);
    try {
      const res = await fetch('http://localhost:8080/api/tests/cache/clear', {
        method: 'POST',
      });
      if (res.ok) {
        const message = await res.text();
        setStatusNotice(message); // e.g., "Cleared X cached items"
        setTimeout(() => setStatusNotice(''), 3500);
      }
      await fetchTasks();
    } catch (err) {
      console.error('Error clearing cache:', err);
    } finally {
      setIsRefreshing(false);
    }
  }

  function getStatusStyles(status) {
    switch ((status || '').toLowerCase()) {
      case 'completed':
        return { badgeBg: '#dcfce7', badgeColor: '#15803d', barColor: '#16a34a' };
      case 'running':
        return { badgeBg: '#dbeafe', badgeColor: '#1d4ed8', barColor: '#2563eb' };
      case 'pending':
        return { badgeBg: '#fef3c7', badgeColor: '#b45309', barColor: '#e2e8f0' };
      case 'failed':
      default:
        return { badgeBg: '#fee2e2', badgeColor: '#b91c1c', barColor: '#dc2626' };
    }
  }

  return (
    <div className="background-tasks-page" style={{ padding: '30px' }}>
      {/* Header Row matching your design */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#0f172a' }}>
            Background Tasks
          </h1>
          <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '15px' }}>
            Monitor the progress and status of background operations.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          style={{
            background: '#2563eb',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '10px 20px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
          }}
        >
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {statusNotice && (
        <div style={{ marginBottom: '16px', padding: '10px 14px', background: '#dcfce7', color: '#15803d', borderRadius: '8px', fontSize: '14px', fontWeight: '500' }}>
          {statusNotice}
        </div>
      )}

      {/* Task Overview Card */}
      <section
        style={{
          background: '#ffffff',
          borderRadius: '12px',
          padding: '28px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        }}
      >
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>
            Task Overview
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#64748b' }}>
            Current background task activity.
          </p>
        </div>

        {tasks.length === 0 ? (
          <p style={{ color: '#64748b', fontSize: '14px', padding: '20px 0' }}>
            No background tasks yet. Run a test from Test Runner to see live execution.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '26px' }}>
            {tasks.map((task) => {
              const styles = getStatusStyles(task.status);
              const progress = task.progress ?? 0;

              return (
                <div key={task.reportId}>
                  {/* Test Name + Report ID / Started At */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: '600', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>{task.testName}</span>
                        {task.cached && (
                          <span style={{ fontSize: '11px', background: '#fef9c3', color: '#854d0e', padding: '2px 6px', borderRadius: '4px', fontWeight: '600' }}>
                            Cached ⚡
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '3px' }}>
                        {task.reportId} • Started at {task.startedAt}
                      </div>
                    </div>

                    <span
                      style={{
                        background: styles.badgeBg,
                        color: styles.badgeColor,
                        padding: '4px 12px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: '600',
                      }}
                    >
                      {task.status}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div
                      style={{
                        flex: 1,
                        height: '7px',
                        background: '#e2e8f0',
                        borderRadius: '999px',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${progress}%`,
                          height: '100%',
                          background: styles.barColor,
                          borderRadius: '999px',
                          transition: 'width 0.35s ease',
                        }}
                      />
                    </div>
                    <span style={{ fontSize: '12px', color: '#64748b', minWidth: '34px', textAlign: 'right' }}>
                      {progress}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default BackgroundTasks;