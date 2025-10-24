import React, { useState, useEffect } from 'react';
import ClassSelector from '../components/attendance/ClassSelector';
import AttendanceSession from '../components/attendance/AttendanceSession';
import { getAttendanceRecords, saveAttendanceRecord } from '../services/offlineStorage';
import { useNetwork } from '../hooks/useNetwork';

const AttendancePage = ({ 
  students, 
  attendanceRecords, 
  setAttendanceRecords
}) => {
  const [selectedClass, setSelectedClass] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [activeTab, setActiveTab] = useState('take');
  const [recentSessions, setRecentSessions] = useState([]);
  const { isOnline } = useNetwork();

  // Detect mobile screen size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Load recent sessions from attendance records
  useEffect(() => {
    if (attendanceRecords && attendanceRecords.length > 0) {
      const sessions = attendanceRecords
        .slice(-5) // Get last 5 sessions
        .reverse(); // Show most recent first
      setRecentSessions(sessions);
    }
  }, [attendanceRecords]);

  const handleSessionEnd = (sessionRecord) => {
    // Add to recent sessions
    setRecentSessions(prev => [sessionRecord, ...prev.slice(0, 4)]);
    
    // Show success message
    alert(`✅ Attendance session for ${sessionRecord.class} completed!\n\nPresent: ${sessionRecord.presentCount}\nAbsent: ${sessionRecord.absentCount}\nLate: ${sessionRecord.lateCount}`);
    
    setSelectedClass(null);
  };

  const getSessionStats = () => {
    if (!attendanceRecords || attendanceRecords.length === 0) {
      return { totalSessions: 0, totalStudents: 0, avgAttendance: 0 };
    }

    const totalSessions = attendanceRecords.length;
    const totalStudents = attendanceRecords.reduce((sum, session) => 
      sum + session.presentCount + session.absentCount + session.lateCount, 0
    );
    const avgAttendance = attendanceRecords.reduce((sum, session) => 
      sum + (session.presentCount / (session.presentCount + session.absentCount + session.lateCount) * 100), 0
    ) / totalSessions;

    return {
      totalSessions,
      totalStudents,
      avgAttendance: Math.round(avgAttendance)
    };
  };

  const stats = getSessionStats();

  const QuickStatsCard = ({ title, value, subtitle, color = 'blue' }) => (
    <div className={`bg-white dark:bg-gray-800 rounded-xl p-4 border border-${color}-200 dark:border-${color}-700 shadow-sm`}>
      <div className="text-2xl font-bold text-gray-900 dark:text-white">{value}</div>
      <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">{title}</div>
      {subtitle && <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">{subtitle}</div>}
    </div>
  );

  const RecentSessionCard = ({ session }) => (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h4 className="font-semibold text-gray-900 dark:text-white text-sm">{session.class}</h4>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {new Date(session.date).toLocaleDateString()} • {session.time}
          </p>
        </div>
        <span className="px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300 rounded-full text-xs font-medium">
          {Math.round((session.presentCount / (session.presentCount + session.absentCount + session.lateCount)) * 100)}%
        </span>
      </div>
      <div className="flex justify-between text-xs">
        <span className="text-emerald-600 dark:text-emerald-400">✅ {session.presentCount}</span>
        <span className="text-rose-600 dark:text-rose-400">❌ {session.absentCount}</span>
        <span className="text-amber-600 dark:text-amber-400">⏰ {session.lateCount}</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                📋 Attendance System
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Track and manage student attendance
              </p>
            </div>
            {selectedClass && (
              <button
                onClick={() => setSelectedClass(null)}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm"
              >
                ← Back
              </button>
            )}
          </div>
        </div>

        {/* Tabs - Only show when no class selected */}
        {!selectedClass && (
          <div className="px-4 pb-1">
            <div className="flex space-x-1 overflow-x-auto scrollbar-hide">
              {[
                { id: 'take', label: 'Take Attendance', icon: '📝' },
                { id: 'recent', label: 'Recent', icon: '🕐' },
                { id: 'stats', label: 'Statistics', icon: '📊' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                    activeTab === tab.id
                      ? 'bg-indigo-500 text-white shadow-sm'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  <span>{tab.icon}</span>
                  {isMobile ? tab.label.split(' ')[0] : tab.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="p-4">
        {!selectedClass ? (
          <>
            {/* Take Attendance Tab */}
            {activeTab === 'take' && (
              <div className="space-y-6">
                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <QuickStatsCard 
                    title="Total Sessions" 
                    value={stats.totalSessions}
                    color="blue"
                  />
                  <QuickStatsCard 
                    title="Avg Attendance" 
                    value={`${stats.avgAttendance}%`}
                    color="emerald"
                  />
                </div>

                {/* Class Selection */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Select Class for Attendance
                  </h2>
                  <ClassSelector 
                    selectedClass={selectedClass} 
                    onClassChange={setSelectedClass}
                    isMobile={isMobile}
                  />
                </div>

                {/* Quick Actions */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="p-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-700 rounded-lg text-indigo-700 dark:text-indigo-300 text-sm font-medium">
                      📋 Bulk Update
                    </button>
                    <button className="p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-lg text-emerald-700 dark:text-emerald-300 text-sm font-medium">
                      📊 View Reports
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Recent Sessions Tab */}
            {activeTab === 'recent' && (
              <div className="space-y-4">
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Recent Attendance Sessions
                  </h2>
                  
                  {recentSessions.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="text-4xl mb-3">🕐</div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">No recent sessions</p>
                      <p className="text-gray-500 dark:text-gray-500 text-xs mt-1">
                        Take attendance to see recent sessions here
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recentSessions.map((session, index) => (
                        <RecentSessionCard key={index} session={session} />
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick Summary */}
                {recentSessions.length > 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Session Summary</h3>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                          {recentSessions.reduce((sum, session) => sum + session.presentCount, 0)}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">Present</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-rose-600 dark:text-rose-400">
                          {recentSessions.reduce((sum, session) => sum + session.absentCount, 0)}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">Absent</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                          {recentSessions.reduce((sum, session) => sum + session.lateCount, 0)}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">Late</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Statistics Tab */}
            {activeTab === 'stats' && (
              <div className="space-y-4">
                {/* Overall Statistics */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Attendance Statistics
                  </h2>
                  
                  {stats.totalSessions === 0 ? (
                    <div className="text-center py-8">
                      <div className="text-4xl mb-3">📊</div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">No data available</p>
                      <p className="text-gray-500 dark:text-gray-500 text-xs mt-1">
                        Start taking attendance to see statistics
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Progress Bars */}
                      <div>
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <span>Overall Attendance Rate</span>
                          <span>{stats.avgAttendance}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                          <div 
                            className={`h-3 rounded-full ${
                              stats.avgAttendance >= 90 ? 'bg-emerald-500' : 
                              stats.avgAttendance >= 75 ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                            style={{ width: `${stats.avgAttendance}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-3 gap-3">
                        <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                            {stats.totalSessions}
                          </div>
                          <div className="text-xs text-blue-700 dark:text-blue-300">Sessions</div>
                        </div>
                        <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                          <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                            {stats.avgAttendance}%
                          </div>
                          <div className="text-xs text-emerald-700 dark:text-emerald-300">Average</div>
                        </div>
                        <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                          <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                            {stats.totalStudents}
                          </div>
                          <div className="text-xs text-purple-700 dark:text-purple-300">Students</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Class-wise Statistics */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Class Performance</h3>
                  <div className="space-y-3">
                    {['S1', 'S2', 'S3', 'S4', 'S5', 'S6'].map(className => (
                      <div key={className} className="flex items-center justify-between">
                        <span className="text-sm text-gray-700 dark:text-gray-300">{className}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                              className="h-2 rounded-full bg-indigo-500"
                              style={{ width: `${Math.random() * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-gray-500 dark:text-gray-400 w-8">
                            {Math.round(Math.random() * 100)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Attendance Session View */
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Taking Attendance - {selectedClass}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Mark students as Present, Absent, or Late
              </p>
            </div>
            
            <AttendanceSession
              selectedClass={selectedClass}
              students={students}
              onSessionEnd={handleSessionEnd}
              attendanceRecords={attendanceRecords}
              setAttendanceRecords={setAttendanceRecords}
              isMobile={isMobile}
            />
          </div>
        )}
      </div>

      {/* Floating Action Button for Mobile */}
      {isMobile && !selectedClass && (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
          <button
            onClick={() => setActiveTab('take')}
            className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-white text-xl ${
              activeTab === 'take' 
                ? 'bg-indigo-500' 
                : 'bg-gray-500'
            }`}
          >
            📝
          </button>
          <button
            onClick={() => setActiveTab('recent')}
            className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-white text-xl ${
              activeTab === 'recent' 
                ? 'bg-indigo-500' 
                : 'bg-gray-500'
            }`}
          >
            🕐
          </button>
        </div>
      )}
    </div>
  );
};

export default AttendancePage;