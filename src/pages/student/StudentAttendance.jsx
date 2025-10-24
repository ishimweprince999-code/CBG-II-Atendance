import React, { useState } from 'react';

const API_BASE = 'http://localhost:5000/api';

const StudentAttendance = () => {
  const [cardId, setCardId] = useState('');
  const [attendanceResult, setAttendanceResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCardTap = async (e) => {
    e.preventDefault();
    
    if (!cardId.trim()) {
      alert('Please enter card ID');
      return;
    }

    setLoading(true);
    setAttendanceResult(null);

    try {
      const response = await fetch(`${API_BASE}/attendance/tap`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ card_id: cardId }),
      });

      const data = await response.json();

      if (response.ok) {
        setAttendanceResult({
          type: 'success',
          message: data.message,
          status: data.status,
          time: data.tap_time
        });
      } else {
        setAttendanceResult({
          type: 'error',
          message: data.error
        });
      }
    } catch (e) {
      console.error(e);
      setAttendanceResult({
        type: 'error',
        message: 'Network error. Please try again.'
      });
    } finally {
      setLoading(false);
      setCardId('');
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 dark:from-emerald-600 dark:via-teal-600 dark:to-cyan-600 text-white rounded-2xl p-6 md:p-8 shadow-xl mb-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Tap Your Card</h1>
            <p className="text-emerald-100 text-sm md:text-base opacity-90">
              Mark your attendance by tapping your student card.
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center gap-3 text-sm">
            <div className="bg-white/20 backdrop-blur-sm px-3 py-2 rounded-lg">
              <span className="font-medium">🕰️ {new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-8">
          <div className="text-center mb-8">
            <div className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg animate-scale-in">
              <span className="text-4xl">💳</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
              Ready to Tap?
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              Enter your card ID to mark attendance
            </p>
          </div>

          <form onSubmit={handleCardTap} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                Student Card ID *
              </label>
              <input
                type="text"
                value={cardId}
                onChange={(e) => setCardId(e.target.value.toUpperCase())}
                placeholder="Enter your card ID (e.g., CARD001)"
                className="w-full p-4 border border-slate-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg text-center font-mono transition-colors shadow-sm"
                required
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all duration-200 ${
                loading
                  ? 'bg-slate-400 dark:bg-slate-600 text-slate-200 cursor-not-allowed'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg hover:shadow-xl hover:scale-[1.02]'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                  </svg>
                  Processing...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  💳 Tap Card
                </span>
              )}
            </button>
          </form>

          {/* Demo Card IDs */}
          <div className="mt-8 p-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">🎮</span>
              <h3 className="font-bold text-slate-900 dark:text-slate-100">Demo Card IDs</h3>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {[
                { id: 'CARD001', name: 'John Doe', class: 'S1' },
                { id: 'CARD002', name: 'Jane Smith', class: 'S2' },
                { id: 'CARD003', name: 'Mike Johnson', class: 'S3' },
                { id: 'CARD004', name: 'Sarah Wilson', class: 'S4' },
              ].map(student => (
                <div key={student.id} className="flex items-center justify-between p-2 bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">{student.id}</span>
                    <span className="text-slate-700 dark:text-slate-300">{student.name}</span>
                  </div>
                  <span className="text-xs bg-slate-100 dark:bg-slate-600 text-slate-600 dark:text-slate-400 px-2 py-1 rounded">{student.class}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Attendance Result */}
          {attendanceResult && (
            <div className={`mt-8 p-6 rounded-2xl border-2 animate-scale-in ${
              attendanceResult.type === 'success'
                ? attendanceResult.status === 'PRESENT'
                  ? 'border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20'
                  : 'border-amber-200 dark:border-amber-800 bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20'
                : 'border-red-200 dark:border-red-800 bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20'
            }`}>
              <div className="text-center">
                {attendanceResult.type === 'success' ? (
                  <>
                    <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg ${
                      attendanceResult.status === 'PRESENT' 
                        ? 'bg-gradient-to-br from-emerald-500 to-green-600' 
                        : 'bg-gradient-to-br from-amber-500 to-yellow-600'
                    }`}>
                      <span className="text-3xl text-white">
                        {attendanceResult.status === 'PRESENT' ? '✓' : '⏰'}
                      </span>
                    </div>
                    <h3 className={`text-2xl font-bold mb-2 ${
                      attendanceResult.status === 'PRESENT' 
                        ? 'text-emerald-800 dark:text-emerald-300' 
                        : 'text-amber-800 dark:text-amber-300'
                    }`}>
                      {attendanceResult.status === 'PRESENT' ? 'Attendance Marked!' : 'Marked as Late!'}
                    </h3>
                    <p className={`text-lg mb-3 ${
                      attendanceResult.status === 'PRESENT' 
                        ? 'text-emerald-700 dark:text-emerald-400' 
                        : 'text-amber-700 dark:text-amber-400'
                    }`}>
                      {attendanceResult.message}
                    </p>
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-600">
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        🕰️ Time: <span className="font-bold">{attendanceResult.time}</span>
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <span className="text-3xl text-white">✗</span>
                    </div>
                    <h3 className="text-2xl font-bold text-red-800 dark:text-red-300 mb-2">Attendance Failed</h3>
                    <p className="text-red-700 dark:text-red-400 text-lg">{attendanceResult.message}</p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h4 className="font-bold text-blue-800 dark:text-blue-300 mb-1">Quick Tip</h4>
                <p className="text-blue-700 dark:text-blue-400 text-sm">You can only mark attendance when your teacher has started an active session. Sessions typically last 2 minutes.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentAttendance;