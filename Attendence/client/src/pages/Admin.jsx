import { useState, useEffect, useCallback } from 'react';

const COURSES = [
  'Entrepreneurship',
  'Data Science',
  'AIML',
  'Agentic AI',
  'Software Dev with AI',
];

const STATUS_COLORS = {
  active: 'bg-green-100 text-green-800',
  upcoming: 'bg-blue-100 text-blue-800',
  expired: 'bg-gray-100 text-gray-600',
};

function formatDate(dateStr, timeStr) {
  const dt = new Date(`${dateStr}T${timeStr}:00`);
  return dt.toLocaleString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Admin() {
  const [password, setPassword] = useState('');
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState('');

  const [showForgot, setShowForgot] = useState(false);
  const [resetPassword, setResetPassword] = useState('');
  const [resetMsg, setResetMsg] = useState('');

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    lectureName: '',
    course: COURSES[0],
    date: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    durationMinutes: 60,
  });
  const [submitting, setSubmitting] = useState(false);
  const [createdSession, setCreatedSession] = useState(null);

  const [newPassword, setNewPassword] = useState('');
  const [changePwMsg, setChangePwMsg] = useState('');

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/sessions', {
        headers: { 'x-admin-password': password },
      });
      if (!res.ok) throw new Error('Failed to fetch sessions');
      setSessions(await res.json());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [password]);

  useEffect(() => {
    if (authed) fetchSessions();
  }, [authed, fetchSessions]);

  // Poll for status updates every 30s
  useEffect(() => {
    if (!authed) return;
    const interval = setInterval(fetchSessions, 30000);
    return () => clearInterval(interval);
  }, [authed, fetchSessions]);

  async function handleForgotPassword(e) {
    e.preventDefault();
    setResetMsg('');
    try {
      const res = await fetch('/api/sessions/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: resetPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset password');
      setResetMsg('Password reset! You can now log in.');
      setResetPassword('');
      setShowForgot(false);
      setPassword(resetPassword);
    } catch (e) {
      setResetMsg(e.message);
    }
  }

  function handleLogin(e) {
    e.preventDefault();
    if (!password.trim()) return;
    // We verify by attempting a fetch
    setAuthError('');
    fetch('/api/sessions', { headers: { 'x-admin-password': password } }).then(
      (res) => {
        if (res.ok) {
          setAuthed(true);
        } else {
          setAuthError('Incorrect password');
        }
      }
    );
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    setCreatedSession(null);
    setError('');
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password,
        },
        body: JSON.stringify({
          ...form,
          durationMinutes: Number(form.durationMinutes),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create session');
      setCreatedSession(data);
      setForm((f) => ({ ...f, lectureName: '' }));
      fetchSessions();
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setChangePwMsg('');
    try {
      const res = await fetch('/api/sessions/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password,
        },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to change password');
      setPassword(newPassword);
      setNewPassword('');
      setChangePwMsg('Password changed successfully.');
    } catch (e) {
      setChangePwMsg(e.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this session?')) return;
    try {
      const res = await fetch(`/api/sessions/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-password': password },
      });
      if (!res.ok) throw new Error('Delete failed');
      setSessions((s) => s.filter((x) => x.id !== id));
      if (createdSession?.id === id) setCreatedSession(null);
    } catch (e) {
      setError(e.message);
    }
  }

  function downloadQR(session) {
    const link = document.createElement('a');
    link.href = session.qrDataUrl;
    link.download = `QR-${session.lectureName.replace(/\s+/g, '-')}.png`;
    link.click();
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 w-full max-w-sm">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Admin Login</h1>
          <p className="text-gray-500 text-sm mb-6">Attendance Management System</p>
          {!showForgot ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Enter admin password"
                  autoFocus
                />
              </div>
              {authError && <p className="text-red-600 text-sm">{authError}</p>}
              {resetMsg && <p className="text-green-600 text-sm">{resetMsg}</p>}
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
              >
                Login
              </button>
              <p className="text-center">
                <button
                  type="button"
                  onClick={() => { setShowForgot(true); setAuthError(''); setResetMsg(''); }}
                  className="text-sm text-indigo-600 hover:underline"
                >
                  Forgot Password?
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <p className="text-sm text-gray-500">Set a new admin password.</p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Enter new password"
                  autoFocus
                />
              </div>
              {resetMsg && <p className="text-red-600 text-sm">{resetMsg}</p>}
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
              >
                Reset Password
              </button>
              <p className="text-center">
                <button
                  type="button"
                  onClick={() => { setShowForgot(false); setResetMsg(''); }}
                  className="text-sm text-gray-500 hover:underline"
                >
                  Back to Login
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-xs text-gray-500">Attendance Management System</p>
        </div>
        <button
          onClick={() => { setAuthed(false); setPassword(''); setSessions([]); }}
          className="text-sm text-gray-500 hover:text-gray-800"
        >
          Logout
        </button>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Schedule Form */}
        <section className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Schedule a Class</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lecture Name
              </label>
              <input
                type="text"
                value={form.lectureName}
                onChange={(e) => setForm((f) => ({ ...f, lectureName: e.target.value }))}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. Intro to LLMs"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
              <select
                value={form.course}
                onChange={(e) => setForm((f) => ({ ...f, course: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {COURSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Duration (minutes)
              </label>
              <input
                type="number"
                value={form.durationMinutes}
                onChange={(e) => setForm((f) => ({ ...f, durationMinutes: e.target.value }))}
                min={5}
                max={480}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="md:col-span-2">
              {error && <p className="text-red-600 text-sm mb-2">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Creating…' : 'Create Session & Generate QR'}
              </button>
            </div>
          </form>
        </section>

        {/* Newly created QR */}
        {createdSession && (
          <section className="bg-white rounded-2xl border border-green-200 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  QR Code Generated
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  {createdSession.lectureName} — {createdSession.course}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {formatDate(createdSession.date, createdSession.startTime)} ·{' '}
                  {createdSession.durationMinutes} min
                </p>
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLORS[createdSession.status]}`}>
                {createdSession.status}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-start gap-6">
              <img
                src={createdSession.qrDataUrl}
                alt="QR Code"
                className="w-48 h-48 rounded-lg border border-gray-200"
              />
              <div className="space-y-3 flex-1">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                    Attendance URL
                  </p>
                  <p className="text-sm text-indigo-600 break-all">{createdSession.attendUrl}</p>
                </div>
                <button
                  onClick={() => downloadQR(createdSession)}
                  className="inline-flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
                >
                  Download QR PNG
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Change Password */}
        <section className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h2>
          <form onSubmit={handleChangePassword} className="flex items-end gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter new password"
              />
            </div>
            <button
              type="submit"
              className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Update
            </button>
          </form>
          {changePwMsg && (
            <p className={`text-sm mt-3 ${changePwMsg.includes('success') ? 'text-green-600' : 'text-red-600'}`}>
              {changePwMsg}
            </p>
          )}
        </section>

        {/* Sessions List */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">All Sessions</h2>
            <button
              onClick={fetchSessions}
              className="text-sm text-indigo-600 hover:text-indigo-800"
            >
              Refresh
            </button>
          </div>

          {loading && (
            <p className="text-sm text-gray-400 text-center py-8">Loading…</p>
          )}

          {!loading && sessions.length === 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
              <p className="text-gray-400 text-sm">No sessions scheduled yet.</p>
            </div>
          )}

          <div className="space-y-3">
            {sessions
              .slice()
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .map((session) => (
                <div
                  key={session.id}
                  className="bg-white rounded-xl border border-gray-200 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-medium text-gray-900 truncate">
                          {session.lectureName}
                        </h3>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[session.status]}`}>
                          {session.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-0.5">{session.course}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDate(session.date, session.startTime)} · {session.durationMinutes} min
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {session.qrDataUrl && (
                        <button
                          onClick={() => downloadQR(session)}
                          className="text-xs text-indigo-600 border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
                        >
                          QR
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(session.id)}
                        className="text-xs text-red-500 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}
