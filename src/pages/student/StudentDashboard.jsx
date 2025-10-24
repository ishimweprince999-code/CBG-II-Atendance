import React, { useState, Suspense } from 'react';
import ErrorBoundary from '../../components/ErrorBoundary';
import LoadingState from '../../components/LoadingState';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-hot-toast';

const StudentDashboard = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const currentTime = new Date().toLocaleTimeString();
  const currentDate = new Date().toLocaleDateString();
  
  const handleMarkAttendance = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Simulating NFC card tap
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success('Attendance marked successfully!');
    } catch (error) {
      setError(error.message);
      toast.error('Failed to mark attendance: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleViewHistory = () => {
    // Implement history view logic
    toast.info('Viewing attendance history...');
  };

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-2xl p-6">
        <div className="flex items-center gap-3 text-red-700 dark:text-red-400">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="font-medium">{error}</p>
        </div>
        <button
          onClick={() => setError(null)}
          className="mt-4 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
        >
          Try Again
        </button>
      </div>
    );
  }
  
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 dark:from-emerald-600 dark:via-teal-600 dark:to-cyan-600 text-white rounded-2xl p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Student Portal</h1>
            <p className="text-emerald-100 text-sm md:text-base opacity-90">
              Welcome to the school attendance system! Ready to mark your attendance?
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex flex-col sm:flex-row items-start sm:items-center gap-3 text-sm">
            <div className="bg-white/20 backdrop-blur-sm px-3 py-2 rounded-lg">
              <span className="font-medium">📅 {currentDate}</span>
            </div>
            <div className="bg-white/20 backdrop-blur-sm px-3 py-2 rounded-lg">
              <span className="font-medium">🕰️ {currentTime}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button
          onClick={handleMarkAttendance}
          disabled={loading}
          className={`group bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-8 text-center hover:shadow-xl transition-all duration-300 hover:scale-105 ${loading ? 'cursor-wait opacity-75' : 'cursor-pointer'}`}
        >
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
            {loading ? (
              <LoadingSpinner size="lg" className="text-white" />
            ) : (
              <span className="text-3xl">💳</span>
            )}
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-3">
            {loading ? 'Processing...' : 'Tap Your Card'}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-6 text-lg">
            Mark your attendance by tapping your student card when a session is active
          </p>
          <div className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold">
            <span>Get Started</span>
            <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </button>

        <button
          onClick={handleViewHistory}
          className="group bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-8 text-center hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
            <span className="text-3xl">📋</span>
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-3">View History</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-6 text-lg">
            Check your attendance history, records, and track your progress
          </p>
          <div className="inline-flex items-center gap-2 text-purple-600 dark:text-purple-400 font-semibold">
            <span>View Records</span>
            <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </button>
      </div>

      {/* Quick Stats */}
      <Suspense fallback={<LoadingState message="Loading stats..." />}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 text-center hover:shadow-xl transition-all duration-300">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <span className="text-2xl">📅</span>
            </div>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">95%</p>
            <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">Attendance Rate</p>
          </div>
          
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 text-center hover:shadow-xl transition-all duration-300">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <span className="text-2xl">🏆</span>
            </div>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">28</p>
            <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">Days Present</p>
          </div>
          
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 text-center hover:shadow-xl transition-all duration-300">
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <span className="text-2xl">⚡</span>
            </div>
            <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">5</p>
            <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">Streak</p>
          </div>
        </div>
      </Suspense>

      {/* How to Use Guide */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
            <span className="text-white text-lg">📚</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">How to Use</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl flex items-center justify-center font-bold flex-shrink-0">1</div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-1">Navigate to Tap Card</h4>
                <p className="text-slate-600 dark:text-slate-400">Go to the "Tap Card" page from the sidebar menu</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl flex items-center justify-center font-bold flex-shrink-0">2</div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-1">Enter Card ID</h4>
                <p className="text-slate-600 dark:text-slate-400">Type your student card ID (e.g., CARD001, CARD002)</p>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl flex items-center justify-center font-bold flex-shrink-0">3</div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-1">Tap to Attend</h4>
                <p className="text-slate-600 dark:text-slate-400">Click "Tap Card" button when a session is active</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl flex items-center justify-center font-bold flex-shrink-0">4</div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-1">Get Confirmation</h4>
                <p className="text-slate-600 dark:text-slate-400">Receive immediate feedback on your attendance status</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <h4 className="font-bold text-blue-800 dark:text-blue-300 mb-1">Important Note</h4>
              <p className="text-blue-700 dark:text-blue-400 text-sm">You can only mark attendance when your teacher has started an active session. Sessions typically last 2 minutes.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;