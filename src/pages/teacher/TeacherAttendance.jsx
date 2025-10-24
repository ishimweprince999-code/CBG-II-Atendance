import React, { useState, useEffect } from 'react';
import SessionTimer from '../../components/teacher/SessionTimer';

const API_BASE = 'http://localhost:5000/api';

const TeacherAttendance = ({ classes, onStartSession, onCompleteSession }) => {
  const [selectedClass, setSelectedClass] = useState('');
  const [sessionAttendance, setSessionAttendance] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentSession) {
      fetchSessionAttendance();
      const interval = setInterval(fetchSessionAttendance, 5000); // Update every 5 seconds
      return () => clearInterval(interval);
    }
  }, [currentSession]);

  const fetchSessionAttendance = async () => {
    if (!currentSession) return;

    try {
      const response = await fetch(`${API_BASE}/sessions/${currentSession.id}/attendance`);
      const data = await response.json();
      setSessionAttendance(data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const handleStartSession = async () => {
    if (!selectedClass) {
      alert('Please select a class');
      return;
    }

    setLoading(true);
    try {
      const session = await onStartSession(selectedClass);
      const classObj = classes.find(c => c.id == selectedClass);
      setCurrentSession({
        id: session.session_id,
        class_id: selectedClass,
        class_name: classObj.name,
        end_time: session.end_time
      });
    } catch (error) {
      alert('Error starting session: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteSession = async () => {
    if (currentSession) {
      await onCompleteSession(currentSession.id);
      setCurrentSession(null);
      setSessionAttendance([]);
    }
  };

  const getStatusCount = (status) => {
    return sessionAttendance.filter(record => record.status === status).length;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 dark:from-emerald-700 dark:via-green-700 dark:to-teal-700 text-white rounded-2xl p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Attendance Management</h1>
            <p className="text-emerald-100 text-sm md:text-base opacity-90">
              Start sessions and monitor real-time attendance.
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center gap-3 text-sm">
            <div className="bg-white/20 backdrop-blur-sm px-3 py-2 rounded-lg">
              <span className="font-medium">📅 {new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Session Control */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            currentSession 
              ? 'bg-gradient-to-r from-orange-500 to-red-500' 
              : 'bg-gradient-to-r from-emerald-500 to-teal-600'
          }`}>
            <span className="text-white text-lg">
              {currentSession ? '🔴' : '🚀'}
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {currentSession ? `Active Session - ${currentSession.class_name}` : 'Start New Session'}
          </h2>
          {currentSession && (
            <span className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-3 py-1 rounded-full text-sm font-bold">
              LIVE
            </span>
          )}
        </div>
        
        {!currentSession ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Select Class
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full p-4 border border-slate-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
              >
                <option value="">Choose a class to start session...</option>
                {classes.map(cls => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name} ({cls.level}) - {cls.student_count || 5} students
                  </option>
                ))}
              </select>
            </div>
            
            <button
              onClick={handleStartSession}
              disabled={loading || !selectedClass}
              className={`w-full py-4 rounded-xl font-bold text-white transition-all duration-200 ${
                loading || !selectedClass
                  ? 'bg-slate-400 dark:bg-slate-600 cursor-not-allowed'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-lg hover:shadow-xl hover:scale-[1.02]'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                  </svg>
                  Starting Session...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  ⚡ Start 2-Minute Session
                </span>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 p-4 rounded-xl border border-orange-200 dark:border-orange-800 flex-1">
                <SessionTimer endTime={currentSession.end_time} />
              </div>
              <button
                onClick={handleCompleteSession}
                className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-3 rounded-xl font-bold transition-all duration-200 hover:shadow-lg hover:scale-105"
              >
                🛑 End Session
              </button>
            </div>

            {/* Attendance Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border border-emerald-200 dark:border-emerald-800 text-center p-6 rounded-2xl hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <span className="text-white text-xl">✓</span>
                </div>
                <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{getStatusCount('PRESENT')}</div>
                <div className="text-sm font-medium text-emerald-800 dark:text-emerald-300">Present</div>
              </div>
              <div className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border border-amber-200 dark:border-amber-800 text-center p-6 rounded-2xl hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <span className="text-white text-xl">⏱️</span>
                </div>
                <div className="text-3xl font-bold text-amber-600 dark:text-amber-400">{getStatusCount('LATE')}</div>
                <div className="text-sm font-medium text-amber-800 dark:text-amber-300">Late</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border border-red-200 dark:border-red-800 text-center p-6 rounded-2xl hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <span className="text-white text-xl">✕</span>
                </div>
                <div className="text-3xl font-bold text-red-600 dark:text-red-400">{getStatusCount('ABSENT')}</div>
                <div className="text-sm font-medium text-red-800 dark:text-red-300">Absent</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Attendance List */}
      {currentSession && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
              <span className="text-white text-lg">📋</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Student Attendance</h2>
          </div>
          
          <div className="overflow-x-auto">
            <div className="min-w-full">
              {sessionAttendance.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl opacity-50">📊</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 font-medium">Waiting for students to tap cards...</p>
                  <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">Attendance data will appear here</p>
                </div>
              ) : (
                <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-1 mb-4">
                  <div className="grid grid-cols-5 gap-1 p-3 font-semibold text-sm text-slate-700 dark:text-slate-300">
                    <div>Roll Number</div>
                    <div>Student Name</div>
                    <div>Card ID</div>
                    <div>Tap Time</div>
                    <div>Status</div>
                  </div>
                </div>
              )}
              
              <div className="space-y-2">
                {sessionAttendance.map(record => (
                  <div key={record.id} className="grid grid-cols-5 gap-1 p-4 bg-slate-50 dark:bg-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors">
                    <div className="font-bold text-slate-900 dark:text-slate-100">{record.roll_number}</div>
                    <div className="text-slate-700 dark:text-slate-300">{record.student_name}</div>
                    <div className="font-mono text-sm text-slate-600 dark:text-slate-400">{record.card_id}</div>
                    <div className="text-slate-600 dark:text-slate-400">
                      {record.tap_time || 'Not tapped'}
                    </div>
                    <div>
                      <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                        record.status === 'PRESENT' 
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                          : record.status === 'LATE'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                      }`}>
                        {record.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherAttendance;