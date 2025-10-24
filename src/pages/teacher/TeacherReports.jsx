import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5000/api';

const TeacherReports = ({ classes }) => {
  const [selectedClass, setSelectedClass] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [dailyReports, setDailyReports] = useState([]);
  const [absenceNotifications, setAbsenceNotifications] = useState([]);
  const [classSchedule, setClassSchedule] = useState([]);
  const [activeTab, setActiveTab] = useState('daily');
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'report_date', direction: 'desc' });
  const [exportLoading, setExportLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Enhanced mobile detection with multiple breakpoints
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Color themes optimized for mobile
  const colorThemes = {
    primary: {
      bg: 'bg-gradient-to-r from-indigo-500 to-purple-600',
      hover: 'hover:from-indigo-600 hover:to-purple-700',
      text: 'text-white',
      light: 'bg-indigo-50 dark:bg-indigo-900/20',
      border: 'border-indigo-200 dark:border-indigo-700'
    }
  };

  useEffect(() => {
    // Set default date range (last 7 days)
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 7);
    
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
    
    fetchClassSchedule();
  }, []);

  useEffect(() => {
    if (startDate && endDate) {
      if (activeTab === 'daily') {
        fetchDailyReports();
      } else if (activeTab === 'absences') {
        fetchAbsenceNotifications();
      }
    }
  }, [startDate, endDate, selectedClass, activeTab]);

  // Mobile-optimized sorting
  const handleSort = (key) => {
    if (isMobile) {
      // On mobile, show simple sort options
      setSortConfig(prev => ({
        key,
        direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
      }));
    } else {
      setSortConfig(prev => ({
        key,
        direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
      }));
    }
  };

  const getSortedData = (data) => {
    if (!sortConfig.key) return data;
    
    return [...data].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  };

  const getFilteredData = (data) => {
    if (!searchTerm) return data;
    
    return data.filter(item => 
      Object.values(item).some(value => 
        String(value).toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  };

  const fetchDailyReports = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE}/reports/daily?start_date=${startDate}&end_date=${endDate}`;
      if (selectedClass) {
        url += `&class_id=${selectedClass}`;
      }
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch daily reports');
      }
      const data = await response.json();
      setDailyReports(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching daily reports:', error);
      generateSampleReports();
    } finally {
      setLoading(false);
    }
  };

  const generateSampleReports = async () => {
    try {
      const response = await fetch(`${API_BASE}/reports/generate-sample`, {
        method: 'POST'
      });
      const data = await response.json();
      setDailyReports(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error generating sample reports:', error);
      setDailyReports([
        {
          id: 1,
          report_date: '2024-01-22',
          class_id: 1,
          class_name: 'S1',
          total_students: 25,
          present_count: 23,
          late_count: 2,
          absent_count: 0,
          attendance_rate: 92.00
        }
      ]);
    }
  };

  const fetchAbsenceNotifications = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE}/reports/absences?start_date=${startDate}&end_date=${endDate}`;
      if (selectedClass) {
        url += `&class_id=${selectedClass}`;
      }
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch absence notifications');
      }
      const data = await response.json();
      setAbsenceNotifications(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching absence notifications:', error);
      setAbsenceNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchClassSchedule = async () => {
    try {
      const response = await fetch(`${API_BASE}/schedule`);
      if (!response.ok) {
        throw new Error('Failed to fetch class schedule');
      }
      const data = await response.json();
      setClassSchedule(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching class schedule:', error);
      setClassSchedule([]);
    }
  };

  const getAttendanceBadgeColor = (rate) => {
    if (rate >= 90) return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-200';
    if (rate >= 75) return 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200';
    return 'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-200';
  };

  const getStatusBadgeColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'sent': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200';
      case 'delivered': return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-200';
      case 'failed': return 'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-200';
      default: return 'bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-200';
    }
  };

  // Mobile-optimized CSV export
  const exportDailyReportsCSV = async () => {
    setExportLoading(true);
    try {
      const rows = [
        ['Date', 'Class', 'Total Students', 'Present', 'Late', 'Absent', 'Attendance Rate %'],
        ...dailyReports.map(r => [
          r.report_date, 
          r.class_name, 
          r.total_students, 
          r.present_count, 
          r.late_count, 
          r.absent_count, 
          r.attendance_rate
        ])
      ];
      const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reports-${startDate}-to-${endDate}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export CSV');
    } finally {
      setExportLoading(false);
    }
  };

  const calculateStats = () => {
    if (dailyReports.length === 0) return null;
    
    const totalSessions = dailyReports.length;
    const avgAttendance = dailyReports.reduce((sum, report) => sum + report.attendance_rate, 0) / totalSessions;
    const totalAbsences = dailyReports.reduce((sum, report) => sum + report.absent_count, 0);
    const totalLate = dailyReports.reduce((sum, report) => sum + report.late_count, 0);
    const perfectAttendanceDays = dailyReports.filter(report => report.absent_count === 0).length;
    
    return {
      totalSessions,
      avgAttendance: Math.round(avgAttendance * 100) / 100,
      totalAbsences,
      totalLate,
      perfectAttendanceDays,
      perfectAttendanceRate: Math.round((perfectAttendanceDays / totalSessions) * 100)
    };
  };

  const stats = calculateStats();
  const sortedAndFilteredReports = getFilteredData(getSortedData(dailyReports));
  const sortedAndFilteredAbsences = getFilteredData(getSortedData(absenceNotifications));

  // Mobile-optimized components
  const MobileStatsCard = ({ title, value, subtitle, color = 'blue' }) => (
    <div className={`p-3 rounded-xl bg-gradient-to-br from-${color}-50 to-${color}-100 dark:from-${color}-900/20 dark:to-${color}-800/20 border border-${color}-200 dark:border-${color}-700 shadow-sm`}>
      <div className="text-xs text-gray-600 dark:text-gray-300 font-medium">{title}</div>
      <div className="text-lg font-bold text-gray-900 dark:text-white mt-1">{value}</div>
      {subtitle && <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subtitle}</div>}
    </div>
  );

  const MobileFilterButton = () => (
    <button
      onClick={() => setShowFilters(!showFilters)}
      className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full shadow-lg flex items-center justify-center text-white text-xl"
    >
      {showFilters ? '✕' : '⚙️'}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Mobile-optimized header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">
                📊 Teacher Dashboard
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Attendance Analytics
              </p>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
            >
              {showFilters ? '✕' : '🔍'}
            </button>
          </div>
        </div>

        {/* Mobile Tabs - Horizontal Scroll */}
        <div className="px-4 pb-1">
          <div className="flex space-x-1 overflow-x-auto scrollbar-hide">
            {[
              { id: 'daily', label: '📊 Daily', icon: '📊' },
              { id: 'absences', label: '⚠️ Alerts', icon: '⚠️' },
              { id: 'schedule', label: '🕐 Schedule', icon: '🕐' },
              { id: 'analytics', label: '📈 Stats', icon: '📈' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-indigo-500 text-white shadow-sm'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Collapsible Filters for Mobile */}
      {showFilters && (
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 shadow-sm">
          <div className="space-y-3">
            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                📅 Date Range
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                />
              </div>
            </div>

            {/* Class Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                📚 Class
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              >
                <option value="">All Classes</option>
                {classes.map(cls => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                🔍 Search
              </label>
              <input
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 text-sm"
              />
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={activeTab === 'daily' ? fetchDailyReports : fetchAbsenceNotifications}
                disabled={loading}
                className={`p-2 rounded-lg font-medium text-sm flex items-center justify-center gap-2 ${
                  loading
                    ? 'bg-gray-400 text-gray-200'
                    : 'bg-indigo-500 text-white shadow-sm'
                }`}
              >
                {loading ? '⏳' : '🔄'} Refresh
              </button>
              <button
                onClick={exportDailyReportsCSV}
                disabled={exportLoading}
                className={`p-2 rounded-lg font-medium text-sm flex items-center justify-center gap-2 ${
                  exportLoading
                    ? 'bg-gray-400 text-gray-200'
                    : 'bg-emerald-500 text-white shadow-sm'
                }`}
              >
                {exportLoading ? '⏳' : '📥'} Export
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="p-4 space-y-4">
        {/* Daily Reports Tab */}
        {activeTab === 'daily' && (
          <div className="space-y-4">
            {/* Quick Stats Overview */}
            {stats && (
              <div className="grid grid-cols-2 gap-3">
                <MobileStatsCard 
                  title="Attendance" 
                  value={`${stats.avgAttendance}%`}
                  color="emerald"
                />
                <MobileStatsCard 
                  title="Sessions" 
                  value={stats.totalSessions}
                  color="blue"
                />
                <MobileStatsCard 
                  title="Absences" 
                  value={stats.totalAbsences}
                  color="rose"
                />
                <MobileStatsCard 
                  title="Perfect Days" 
                  value={stats.perfectAttendanceDays}
                  color="purple"
                />
              </div>
            )}

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="text-gray-600 dark:text-gray-400 mt-3 text-sm">Loading reports...</p>
              </div>
            ) : sortedAndFilteredReports.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="text-4xl mb-3">📊</div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">No reports found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sortedAndFilteredReports.map(report => (
                  <div key={report.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-indigo-500">📅</span>
                          <span className="font-semibold text-gray-900 dark:text-white text-sm">
                            {new Date(report.report_date).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="font-bold text-gray-900 dark:text-white text-base">
                          {report.class_name}
                        </h3>
                      </div>
                      <div className={`px-2 py-1 rounded-lg text-xs font-bold ${getAttendanceBadgeColor(report.attendance_rate)}`}>
                        {report.attendance_rate}%
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">Total</div>
                        <div className="font-bold text-gray-900 dark:text-white">{report.total_students}</div>
                      </div>
                      <div>
                        <div className="text-xs text-emerald-600 dark:text-emerald-400">Present</div>
                        <div className="font-bold text-emerald-700 dark:text-emerald-300">{report.present_count}</div>
                      </div>
                      <div>
                        <div className="text-xs text-amber-600 dark:text-amber-400">Late</div>
                        <div className="font-bold text-amber-700 dark:text-amber-300">{report.late_count}</div>
                      </div>
                      <div>
                        <div className="text-xs text-rose-600 dark:text-rose-400">Absent</div>
                        <div className="font-bold text-rose-700 dark:text-rose-300">{report.absent_count}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Absence Notifications Tab */}
        {activeTab === 'absences' && (
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="text-gray-600 dark:text-gray-400 mt-3 text-sm">Loading alerts...</p>
              </div>
            ) : sortedAndFilteredAbsences.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="text-4xl mb-3">✅</div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">No absence alerts</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sortedAndFilteredAbsences.map(notification => (
                  <div key={notification.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-rose-500">⚠️</span>
                          <span className="font-semibold text-gray-900 dark:text-white text-sm">
                            {new Date(notification.notification_date).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="font-bold text-gray-900 dark:text-white text-base mb-1">
                          {notification.student_name}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {notification.class_name} • Roll: {notification.roll_number}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(notification.status)}`}>
                        {notification.status || 'sent'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500 dark:text-gray-400">Days Absent:</span>
                        <span className="font-bold text-rose-600 dark:text-rose-400">
                          {notification.consecutive_days} days
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500 dark:text-gray-400">Contact:</span>
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-medium truncate max-w-[120px]">
                            {notification.parent_contact}
                          </span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500 dark:text-gray-400">Sent:</span>
                        <span className="text-xs text-gray-600 dark:text-gray-300">
                          {new Date(notification.sent_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Class Schedule Tab */}
        {activeTab === 'schedule' && (
          <div className="space-y-4">
            {/* Info Card */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="text-blue-500 text-lg">⚡</div>
                <div>
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100 text-sm mb-2">
                    Automatic System
                  </h3>
                  <ul className="text-blue-800 dark:text-blue-200 text-xs space-y-1">
                    <li>• Sessions start automatically</li>
                    <li>• 2 minutes duration</li>
                    <li>• Late window: Last 10 seconds</li>
                  </ul>
                </div>
              </div>
            </div>

            {classSchedule.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="text-4xl mb-3">🕐</div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">No schedule found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {classSchedule.map(cls => (
                  <div key={cls.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-gray-900 dark:text-white text-base">{cls.name}</h3>
                      <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 rounded-full text-xs font-medium">
                        {cls.subject}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500 dark:text-gray-400">Time:</span>
                        <span className="font-medium text-gray-900 dark:text-white text-sm">
                          {cls.session_time?.split(':').slice(0, 2).join(':')}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500 dark:text-gray-400">Duration:</span>
                        <span className="font-medium text-gray-900 dark:text-white text-sm">
                          {cls.duration_minutes || 120} min
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500 dark:text-gray-400">Teacher:</span>
                        <span className="font-medium text-gray-900 dark:text-white text-sm">
                          {cls.teacher}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-amber-600 dark:text-amber-400">Late Window:</span>
                        <span className="font-medium text-amber-600 dark:text-amber-400 text-sm">
                          Last 10s
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-4">
            {stats ? (
              <>
                {/* Progress Bars */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">Performance</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-2">
                        <span>Attendance Rate</span>
                        <span>{stats.avgAttendance}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            stats.avgAttendance >= 90 ? 'bg-emerald-500' : 
                            stats.avgAttendance >= 75 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${stats.avgAttendance}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-2">
                        <span>Perfect Days</span>
                        <span>{stats.perfectAttendanceRate}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className="h-2 rounded-full bg-purple-500"
                          style={{ width: `${stats.perfectAttendanceRate}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <MobileStatsCard 
                    title="Total Sessions" 
                    value={stats.totalSessions}
                    color="blue"
                  />
                  <MobileStatsCard 
                    title="Total Absences" 
                    value={stats.totalAbsences}
                    color="rose"
                  />
                  <MobileStatsCard 
                    title="Late Arrivals" 
                    value={stats.totalLate}
                    color="amber"
                  />
                  <MobileStatsCard 
                    title="Perfect Days" 
                    value={stats.perfectAttendanceDays}
                    color="purple"
                  />
                </div>
              </>
            ) : (
              <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="text-4xl mb-3">📈</div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">No analytics data</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Action Button for Mobile */}
      {isMobile && (
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full shadow-lg flex items-center justify-center text-white text-xl"
        >
          {showFilters ? '✕' : '⚙️'}
        </button>
      )}
    </div>
  );
};

export default TeacherReports;