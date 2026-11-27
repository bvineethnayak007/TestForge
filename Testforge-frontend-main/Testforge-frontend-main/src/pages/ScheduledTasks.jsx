import { useEffect, useRef, useState } from 'react';

const API_BASE = 'http://localhost:8080/api/tests';

function ScheduledTasks() {
  const [minutes, setMinutes] = useState(5);
  const [enabled, setEnabled] = useState(true);
  const [lastClearedAt, setLastClearedAt] = useState('Never');
  const [lastClearedCount, setLastClearedCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const isEditingRef = useRef(false);

  async function fetchScheduleStatus(forceSync = false) {
    try {
      const res = await fetch(`${API_BASE}/cache-schedule`);
      if (res.ok) {
        const data = await res.json();
        if (forceSync || !isEditingRef.current) {
          setMinutes(data.intervalMinutes);
          setEnabled(data.enabled);
        }
        setLastClearedAt(data.lastClearedAt);
        setLastClearedCount(data.lastClearedCount);
      }
    } catch (err) {
      console.error('Failed to load cache schedule:', err);
    }
  }

  useEffect(() => {
    fetchScheduleStatus(true);
    const poll = setInterval(() => fetchScheduleStatus(false), 3000);
    return () => clearInterval(poll);
  }, []);

  function adjustMinutes(delta) {
    isEditingRef.current = true;
    setMinutes((prev) => Math.max(1, Math.min(1440, Number(prev || 1) + delta)));
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    const parsedMinutes = Math.max(1, Math.min(1440, Number(minutes) || 1));

    try {
      const res = await fetch(`${API_BASE}/cache-schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intervalMinutes: parsedMinutes,
          enabled,
        }),
      });

      if (res.ok) {
        const updated = await res.json();
        setMinutes(updated.intervalMinutes);
        setEnabled(updated.enabled);
        setLastClearedAt(updated.lastClearedAt);
        setLastClearedCount(updated.lastClearedCount);
        isEditingRef.current = false;
        setMessage(
          updated.enabled
            ? `Saved! Cache will automatically clear every ${updated.intervalMinutes} minute(s).`
            : 'Saved! Automatic cache clear schedule is paused.'
        );
      } else {
        setMessage('Failed to save cache schedule.');
      }
    } catch (err) {
      console.error('Error saving schedule:', err);
      setMessage('Error connecting to backend.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ padding: '30px', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#0f172a' }}>
          Scheduled Tasks — Cache Clear
        </h1>
        <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '15px' }}>
          Configure how often (in minutes) the in-memory cache is automatically cleared.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        style={{
          background: '#ffffff',
          borderRadius: '12px',
          padding: '28px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <div>
          <label style={{ display: 'block', fontWeight: '600', color: '#0f172a', marginBottom: '10px' }}>
            Cache Clear Interval (Minutes)
          </label>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              onClick={() => adjustMinutes(-1)}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                fontSize: '18px',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              -
            </button>

            <input
              type="number"
              min={1}
              max={1440}
              value={minutes}
              onFocus={() => {
                isEditingRef.current = true;
              }}
              onChange={(e) => {
                isEditingRef.current = true;
                setMinutes(e.target.value);
              }}
              style={{
                width: '100px',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '16px',
                fontWeight: '600',
                textAlign: 'center',
              }}
            />

            <button
              type="button"
              onClick={() => adjustMinutes(1)}
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                fontSize: '18px',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              +
            </button>

            <span style={{ color: '#64748b', fontSize: '14px' }}>
              Every <strong>{minutes || 1}</strong> minute(s)
            </span>
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', color: '#0f172a' }}>
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => {
              isEditingRef.current = true;
              setEnabled(e.target.checked);
            }}
          />
          Enable automatic cache clearing on this schedule
        </label>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            type="submit"
            disabled={saving}
            style={{
              background: '#2563eb',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              padding: '10px 22px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            {saving ? 'Saving...' : 'Save Schedule'}
          </button>

          {message && (
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#15803d' }}>
              {message}
            </span>
          )}
        </div>

        <div
          style={{
            marginTop: '8px',
            paddingTop: '16px',
            borderTop: '1px solid #e2e8f0',
            fontSize: '13px',
            color: '#64748b',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>
            Status: <strong style={{ color: enabled ? '#15803d' : '#b91c1c' }}>{enabled ? 'Active' : 'Paused'}</strong>
          </span>
          <span>
            Last Auto-Clear: <strong>{lastClearedAt}</strong> ({lastClearedCount} items evicted)
          </span>
        </div>
      </form>
    </div>
  );
}

export default ScheduledTasks;