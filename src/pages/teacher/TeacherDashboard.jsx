import React, { useState, Suspense } from 'react';
import SessionTimer from '../../components/teacher/SessionTimer';
import ErrorBoundary from '../../components/ErrorBoundary';
import LoadingState from '../../components/LoadingState';
import ErrorMessage from '../../components/ErrorMessage';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-hot-toast';
import { api, useApiError } from '../../services/api';

const TeacherDashboard = ({ classes = [], activeSessions = [], onStartSession }) => {
  const [selectedClass, setSelectedClass] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { handleApiError } = useApiError();

  const handleStartSession = async () => {
    if (!selectedClass) {
      toast.error('Please select a class');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await api.post('/sessions', { class_id: selectedClass });
      const className = classes.find(c => c.id == selectedClass)?.name;
      toast.success(`Attendance session started for ${className}`);
    } catch (error) {
      const errorInfo = handleApiError(error);
      setError({
        title: 'Failed to Start Session',
        message: errorInfo.message,
        details: errorInfo.details,
      });
      toast.error(errorInfo.message);
    } finally {
      setLoading(false);
    }
  };

  const totalStudents = classes.reduce((acc, cls) => acc + (cls.student_count || 5), 0);

  if (error) {
    return (
      <ErrorMessage
        error={error}
        isLoading={loading}
        onRetry={() => {
          setError(null);
          handleStartSession();
        }}
        className="max-w-2xl mx-auto"
      />
    );
  }

  return (
    <ErrorBoundary>
      <div className="space-y-6 animate-fade-in">

        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-700 dark:via-indigo-700 dark:to-purple-700 text-white rounded-2xl p-6 md:p-8 shadow-xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">Teacher Dashboard</h1>
              <p className="text-blue-100 text-sm md:text-base opacity-90">
                Welcome back! Manage your classes and attendance sessions.
              </p>
            </div>
            <div className="mt-4 md:mt-0 flex items-center gap-3 text-sm">
              <div className="bg-white/20 backdrop-blur-sm px-3 py-2 rounded-lg">
                <span className="font-medium">📅 {new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <Suspense fallback={<LoadingState message="Loading stats..." />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">

            {/* Total Classes */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">Total Classes</p>
                  <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{classes.length}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">📚</span>
                </div>
              </div>
            </div>

            {/* Active Sessions */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">Active Sessions</p>
                  <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{activeSessions.length}</p>
                </div>
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">⏱️</span>
                </div>
              </div>
            </div>

            {/* Total Students */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">Total Students</p>
                  <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{totalStudents}</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">👨‍🎓</span>
                </div>
              </div>
            </div>

            {/* Attendance Rate */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">Attendance Rate</p>
                  <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">94%</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">📊</span>
                </div>
              </div>
            </div>

          </div>
        </Suspense>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

          {/* Start New Session */}
          <ErrorBoundary>
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                  <span className="text-white text-lg">📝</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Start New Session</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="class" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Select Class
                  </label>
                  <select
                    id="class"
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-colors disabled:opacity-50"
                    disabled={loading}
                  >
                    <option value="">Select a class...</option>
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleStartSession}
                  disabled={loading || !selectedClass}
                  className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium text-white 
                    ${loading || !selectedClass
                      ? 'bg-slate-400 dark:bg-slate-600 cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600'
                    } transition-colors`}
                >
                  {loading ? (
                    <>
                      <LoadingSpinner size="sm" className="text-white" />
                      <span>Starting Session...</span>
                    </>
                  ) : (
                    <>
                      <span>Start Session</span>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </div>
          </ErrorBoundary>

          {/* Active Sessions */}
          <ErrorBoundary>
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                  <span className="text-white text-lg">⏱️
                    
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Active Sessions</h2>
              </div>

              <div className="space-y-4">
                {activeSessions.length === 0 ? (
                  <p className="text-slate-600 dark:text-slate-400 text-center py-8">
                    No active sessions at the moment
                  </p>
                ) : (
                  activeSessions.map((session) => (
                    <SessionTimer key={session.id} session={session} />
                  ))
                )}
              </div>
            </div>
          </ErrorBoundary>
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default TeacherDashboard;