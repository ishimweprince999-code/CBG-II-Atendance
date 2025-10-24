import React, { useState, useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast'

const API_BASE = 'http://localhost:5000/api';

const ParentNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Set default date range (last 7 days)
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 7);
    
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  }, []);
  const messages = [
    { id: 1, title: 'Absence: John Doe', body: 'John was absent today.', date: '2025-01-10', type: 'info' },
    { id: 2, title: 'Late: Jane Smith', body: 'Jane arrived 15 minutes late.', date: '2025-01-11', type: 'warning' },
  ]

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE}/parent-notifications?start_date=${startDate}&end_date=${endDate}`
      );
      if (!response.ok) {
        throw new Error('API not available');
      }
      const data = await response.json();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      // Generate mock notifications for demo
      generateMockNotifications();
    } finally {
      setLoading(false);
    }
  };

  // fetch when dates change
  useEffect(() => {
    if (startDate && endDate) fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, endDate]);

  const generateMockNotifications = () => {
    const mockData = [
      {
        id: 1,
        student_name: 'David Brown',
        class_name: 'S2',
        roll_number: 'S2002',
        parent_email: 'parent.brown@gmail.com',
        consecutive_days: 5,
        notification_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        sent_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 2,
        student_name: 'Lisa Anderson',
        class_name: 'S4',
        roll_number: 'S4002',
        parent_email: 'lisa.parent@yahoo.com',
        consecutive_days: 3,
        notification_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        sent_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 3,
        student_name: 'Thomas Harris',
        class_name: 'L4',
        roll_number: 'L4001',
        parent_email: 'harris.family@hotmail.com',
        consecutive_days: 4,
        notification_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        sent_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
    setNotifications(mockData);
  };

  const getNotificationColor = (days) => {
    if (days >= 5) return 'bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-300';
    if (days >= 3) return 'bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 border-orange-200 dark:border-orange-800 text-orange-800 dark:text-orange-300';
    return 'bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-300';
  };

  return (
  <div className="space-y-6 animate-fade-in">
      {/* Header */}
  <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 dark:from-orange-600 dark:via-red-600 dark:to-pink-600 text-white rounded-2xl p-4 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
            <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2 text-gray-900 dark:text-gray-100">Parent Notifications</h1>
            <p className="text-orange-100 dark:text-orange-200 text-sm md:text-base opacity-90">
              Monitor and track parent alerts for student absences.
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center gap-3 text-sm">
            <button
              onClick={fetchNotifications}
              className="bg-white/20 backdrop-blur-sm hover:bg-white/30 px-4 py-2 rounded-lg font-semibold transition-all duration-200 hover:scale-105 font-sans text-sm"
            >
              🔄 Refresh
            </button>
            <button
              onClick={() => { setNotifications([]); toast.success('All acknowledged') }}
              className="bg-white/10 border border-white/20 hover:bg-white/20 px-3 py-2 rounded-lg font-sans text-sm text-white"
            >
              ✅ Acknowledge All
            </button>
          </div>
        </div>
      </div>

      {/* Date Filter */}
  <div className="theme-bg-card rounded-2xl shadow-lg border theme-border-primary p-4 md:p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
            <span className="text-white text-lg">📅</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Filter Notifications</h2>
        </div>
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <div>
            <label className="block text-sm font-semibold theme-text-secondary mb-3">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full p-4 border theme-border-primary rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors shadow-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold theme-text-secondary mb-3">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full p-4 border theme-border-primary rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors shadow-sm"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={fetchNotifications}
              disabled={loading}
              className={`w-full px-6 py-4 rounded-xl font-bold transition-all duration-200 ${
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
                  Loading...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  🔍 Apply Filter
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Notifications List */}
  <div className="theme-bg-card rounded-xl shadow-md p-4 md:p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
          Sent Notifications
          <span className="text-sm font-normal text-gray-600 dark:text-gray-300 ml-2">
            ({notifications.length} total)
          </span>
        </h2>

        {loading ? (
          <p className="text-center py-8">Loading notifications...</p>
        ) : notifications.length === 0 ? (
            <div className="text-center py-12">
            <div className="text-6xl mb-4">📧</div>
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-200 mb-2">No Notifications</h3>
            <p className="text-gray-500 dark:text-gray-300">
              Parent notifications will appear here when students are absent for 3+ consecutive days.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map(notification => (
              <div
                key={notification.id}
                className={`border-2 rounded-lg p-4 ${getNotificationColor(notification.consecutive_days)}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{notification.student_name}</h3>
                    <p className="text-sm opacity-75">
                      {notification.class_name} • Roll: {notification.roll_number}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{notification.consecutive_days} days</div>
                    <div className="text-sm opacity-75">Consecutive Absence</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="flex justify-between">
                      <span>Parent Email:</span>
                      <span className="font-mono">{notification.parent_email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Notification Date:</span>
                      <span className="font-semibold">{notification.notification_date}</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between">
                      <span>Sent At:</span>
                      <span>{new Date(notification.sent_at).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="font-semibold">Email Sent</span>
                    </div>
                  </div>
                </div>

                {/* Alert Message Preview */}
                <div className="mt-3 p-3 bg-white bg-opacity-50 dark:bg-gray-800/60 rounded border">
                  <p className="text-sm text-gray-800 dark:text-gray-100">
                    <strong>Subject:</strong> Attendance Alert - {notification.consecutive_days} Consecutive Days Absent
                  </p>
                  <p className="text-sm mt-1 text-gray-700 dark:text-gray-200">
                    Your child {notification.student_name} has been absent for {notification.consecutive_days} consecutive days.
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* System Info */}
      <div className="bg-purple-50 dark:bg-gray-900/40 border border-purple-200 dark:border-gray-700 rounded-lg p-4">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse mr-3"></div>
          <div>
            <h3 className="font-semibold text-purple-800 dark:text-purple-200">Notification System</h3>
            <p className="text-purple-600 dark:text-purple-300 text-sm">
              • Automatic emails sent when students are absent for 3+ consecutive days<br/>
              • Notifications are sent once per absence period<br/>
              • System checks for new absences every hour<br/>
              • All sent notifications are logged here
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentNotifications;