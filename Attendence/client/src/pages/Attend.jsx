import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const STATUS = {
  LOADING: 'loading',
  INACTIVE: 'inactive',
  ACTIVE: 'active',
  SUBMITTING: 'submitting',
  SUCCESS: 'success',
  ERROR: 'error',
  NOT_FOUND: 'not_found',
  DUPLICATE: 'duplicate',
};

export default function Attend() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session');

  const [status, setStatus] = useState(STATUS.LOADING);
  const [session, setSession] = useState(null);
  const [identifier, setIdentifier] = useState('');
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!sessionId) {
      setStatus(STATUS.INACTIVE);
      return;
    }

    fetch(`/api/sessions/${sessionId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setStatus(STATUS.INACTIVE);
          return;
        }
        setSession(data);
        if (data.status === 'active') {
          setStatus(STATUS.ACTIVE);
        } else {
          setStatus(STATUS.INACTIVE);
        }
      })
      .catch(() => setStatus(STATUS.INACTIVE));
  }, [sessionId]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!identifier.trim()) return;

    setStatus(STATUS.SUBMITTING);
    setResult(null);
    setErrorMsg('');

    try {
      const res = await fetch(`/api/attend/${sessionId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim() }),
      });
      const data = await res.json();

      if (res.status === 409) {
        setStatus(STATUS.DUPLICATE);
        return;
      }
      if (res.status === 404 && data.error?.includes('Student')) {
        setStatus(STATUS.NOT_FOUND);
        return;
      }
      if (res.status === 403) {
        setStatus(STATUS.INACTIVE);
        return;
      }
      if (!res.ok) {
        setErrorMsg(data.error || 'Something went wrong. Please try again.');
        setStatus(STATUS.ERROR);
        return;
      }

      setResult(data.student);
      setStatus(STATUS.SUCCESS);
    } catch {
      setErrorMsg('Network error. Please check your connection and try again.');
      setStatus(STATUS.ERROR);
    }
  }

  function getEndTime() {
    if (!session) return '';
    const start = new Date(`${session.date}T${session.startTime}:00`);
    const end = new Date(start.getTime() + session.durationMinutes * 60 * 1000);
    return end.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-indigo-600 rounded-2xl mb-4">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Mark Attendance</h1>
        </div>

        {/* Loading */}
        {status === STATUS.LOADING && (
          <div className="text-center py-12 text-gray-400 text-sm">Verifying session…</div>
        )}

        {/* Inactive */}
        {status === STATUS.INACTIVE && (
          <div className="bg-white rounded-2xl border border-red-200 p-6 text-center shadow-sm">
            <div className="text-4xl mb-3">⏱</div>
            <h2 className="font-semibold text-gray-900 mb-1">Session Not Active</h2>
            <p className="text-sm text-gray-500">
              This QR code is not valid right now. The session may not have started yet, or it has already expired.
            </p>
            {session && (
              <p className="text-xs text-gray-400 mt-3">
                Valid until {getEndTime()}
              </p>
            )}
          </div>
        )}

        {/* Active form */}
        {status === STATUS.ACTIVE && session && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="font-semibold text-gray-900 text-lg">{session.lectureName}</h2>
              <p className="text-sm text-gray-500">{session.course}</p>
              <p className="text-xs text-gray-400 mt-1">
                Session ends at {getEndTime()}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email or Phone Number
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="your@email.com or 9876543210"
                  required
                  autoFocus
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
              >
                Submit Attendance
              </button>
            </form>
          </div>
        )}

        {/* Submitting */}
        {status === STATUS.SUBMITTING && (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center shadow-sm">
            <div className="text-sm text-gray-500">Marking attendance…</div>
          </div>
        )}

        {/* Success */}
        {status === STATUS.SUCCESS && result && (
          <div className="bg-white rounded-2xl border border-green-200 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h2 className="font-semibold text-gray-900">Attendance Captured!</h2>
                <p className="text-xs text-gray-400">Successfully recorded</p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <Row label="Name" value={result.name} />
              <Row label="Course" value={result.course} />
              <Row label="Roll Number" value={result.roll_number} />
            </div>

            <p className="text-xs text-center text-gray-400 mt-4">
              You can close this page now.
            </p>
          </div>
        )}

        {/* Already marked */}
        {status === STATUS.DUPLICATE && (
          <div className="bg-white rounded-2xl border border-yellow-200 p-6 text-center shadow-sm">
            <div className="text-4xl mb-3">✅</div>
            <h2 className="font-semibold text-gray-900 mb-1">Already Recorded</h2>
            <p className="text-sm text-gray-500">
              Your attendance for this session has already been marked.
            </p>
          </div>
        )}

        {/* Student not found */}
        {status === STATUS.NOT_FOUND && (
          <div className="bg-white rounded-2xl border border-orange-200 p-6 text-center shadow-sm">
            <div className="text-4xl mb-3">🔍</div>
            <h2 className="font-semibold text-gray-900 mb-1">Student Not Found</h2>
            <p className="text-sm text-gray-500 mb-4">
              We couldn't find a student with that email or phone. Please contact your admin.
            </p>
            <button
              onClick={() => { setStatus(STATUS.ACTIVE); setIdentifier(''); }}
              className="text-sm text-indigo-600 hover:text-indigo-800"
            >
              Try again
            </button>
          </div>
        )}

        {/* Generic error */}
        {status === STATUS.ERROR && (
          <div className="bg-white rounded-2xl border border-red-200 p-6 text-center shadow-sm">
            <div className="text-4xl mb-3">⚠️</div>
            <h2 className="font-semibold text-gray-900 mb-1">Something Went Wrong</h2>
            <p className="text-sm text-gray-500 mb-4">{errorMsg}</p>
            <button
              onClick={() => { setStatus(STATUS.ACTIVE); setIdentifier(''); }}
              className="text-sm text-indigo-600 hover:text-indigo-800"
            >
              Try again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value || '—'}</span>
    </div>
  );
}
