import React, { useState, useEffect } from 'react';
import { useTheme } from './contexts/ThemeContext';
import Header from './components/common/Header';
import Sidebar from './components/common/Sidebar';
import PageRenderer from './components/PageRenderer';
import { Toaster } from 'react-hot-toast';
import ErrorBoundary from './components/ErrorBoundary';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const { theme, isDark, toggleTheme } = useTheme();
  const [currentPage, setCurrentPage] = useState('teacher_dashboard');
  const [userType, setUserType] = useState('teacher');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isHeaderSticky, setIsHeaderSticky] = useState(false);
  const [classes, setClasses] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [error, setError] = useState(null);

  // Handle user type switching
  const switchToTeacher = () => {
    setUserType('teacher');
    setCurrentPage('teacher_dashboard');
    setIsSidebarOpen(false);
  };

  const switchToStudent = () => {
    setUserType('student');
    setCurrentPage('student_dashboard');
    setIsSidebarOpen(false);
  };

  // Handle header sticky state on scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsHeaderSticky(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Initial data fetching
  useEffect(() => {
    const initializeApp = async () => {
      await checkBackendStatus();
      if (backendStatus === 'connected') {
        await Promise.all([fetchClasses(), fetchActiveSessions()]);
      }
    };
    initializeApp();
  }, [backendStatus]);

  // Auto-refresh active sessions
  useEffect(() => {
    if (backendStatus === 'connected') {
      const interval = setInterval(fetchActiveSessions, 30000); // Every 30s
      return () => clearInterval(interval);
    }
  }, [backendStatus]);

  // Start attendance session
  const startSession = async (classId) => {
    try {
      const response = await fetch(`${API_BASE}/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ class_id: classId }),
      });
      if (!response.ok) {
        throw new Error(`Failed to start session (${response.status})`);
      }
      await fetchActiveSessions();
      setError(null);
    } catch (error) {
      setError('Failed to start attendance session');
      console.error('Error starting session:', error);
      throw error; // Re-throw for component-level handling
    }
  };

  const checkBackendStatus = async () => {
    try {
      const response = await fetch(`${API_BASE}/health`);
      if (response.ok) {
        setBackendStatus('connected');
        setError(null);
      } else {
        throw new Error('Backend service is not responding');
      }
    } catch (error) {
      setBackendStatus('error');
      setError('Failed to connect to the backend service');
      console.error('Backend connection failed:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await fetch(`${API_BASE}/classes`);
      if (!response.ok) {
        throw new Error(`Failed to fetch classes (${response.status})`);
      }
      const data = await response.json();
      setClasses(data);
      setError(null);
    } catch (error) {
      setError('Failed to load classes');
      console.error('Error fetching classes:', error);
      setClasses([]);
    }
  };

  const fetchActiveSessions = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await fetch(`${API_BASE}/active-sessions?date=${today}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setActiveSessions(data);
      }
    } catch (error) {
      console.error('Error fetching active sessions:', error);
      setActiveSessions([]);
    }
  };

  useEffect(() => {
    fetchActiveSessions();
    const id = setInterval(fetchActiveSessions, 60000);
    return () => clearInterval(id);
  }, []);

  // Effect to handle scroll listener
  useEffect(() => {
    const handleScroll = () => {
      setIsHeaderSticky(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const startAttendanceSession = async (classId) => {
    try {
      const response = await fetch(`${API_BASE}/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ class_id: classId }),
      });

      if (response.ok) {
        const session = await response.json();
        const classObj = classes.find(c => c.id == classId);
        const newSession = {
          id: session.session_id,
          class_id: classId,
          class_name: classObj?.name || `Class ${classId}`,
          end_time: session.end_time,
          status: 'ACTIVE'
        };
        setActiveSessions(prev => [...prev, newSession]);
        setTimeout(() => completeSession(session.session_id), 60 * 1000);
        return session;
      } else {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to start session');
      }
    } catch (error) {
      console.error('Error starting session:', error);
      const mockSession = {
        session_id: Date.now(),
        message: 'Mock session started',
        end_time: new Date(Date.now() + 60 * 1000).toTimeString().split(' ')[0]
      };
      const classObj = classes.find(c => c.id == classId);
      const newSession = {
        id: mockSession.session_id,
        class_id: classId,
        class_name: classObj?.name || `Class ${classId}`,
        end_time: mockSession.end_time,
        status: 'ACTIVE'
      };
      setActiveSessions(prev => [...prev, newSession]);
      setTimeout(() => completeSession(mockSession.session_id), 60 * 1000);
      return mockSession;
    }
  };

  const completeSession = async (sessionId) => {
    try {
      await fetch(`${API_BASE}/sessions/${sessionId}/complete`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });
    } catch (error) {
      console.error('Error completing session:', error);
    } finally {
      setActiveSessions(prev => prev.filter(session => session.id !== sessionId));
    }
  };

  // Handle navigation within the app
  const navigateToPage = (page) => {
    setCurrentPage(page);
    setIsSidebarOpen(false);
  };

  const renderPage = () => {
    if (userType === 'teacher') {
      switch (currentPage) {
        case 'teacher_dashboard':
          return <TeacherDashboard 
                   classes={classes}
                   activeSessions={activeSessions}
                   onStartSession={startAttendanceSession}
                   backendStatus={backendStatus}
                 />;
        case 'teacher_attendance':
          return <TeacherAttendance 
                   classes={classes}
                   activeSessions={activeSessions}
                   onStartSession={startAttendanceSession}
                   onCompleteSession={completeSession}
                   backendStatus={backendStatus}
                 />;
        case 'teacher_class_attendance':
          return <ClassAttendance 
                   classes={classes}
                   activeSessions={activeSessions}
                   backendStatus={backendStatus}
                 />;
        case 'teacher_parent_notifications':
          return <ParentNotifications backendStatus={backendStatus} />;
        case 'teacher_students':
          return <TeacherStudents classes={classes} backendStatus={backendStatus} />;
        case 'teacher_reports':
          return <TeacherReports classes={classes} backendStatus={backendStatus} />;
        default:
          return <TeacherDashboard 
                   classes={classes}
                   activeSessions={activeSessions}
                   onStartSession={startAttendanceSession}
                   backendStatus={backendStatus}
                 />;
      }
    } else {
      switch (currentPage) {
        case 'student_dashboard':
          return <StudentDashboard backendStatus={backendStatus} />;
        case 'student_attendance':
          return <StudentAttendance backendStatus={backendStatus} />;
        case 'student_history':
          return <StudentHistory backendStatus={backendStatus} />;
        default:
          return <StudentDashboard backendStatus={backendStatus} />;
      }
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)] transition-all">
      {/* Fixed Header */}
      <Header 
        userType={userType} 
        onSwitchToTeacher={switchToTeacher}
        onSwitchToStudent={switchToStudent}
        backendStatus={backendStatus}
        isDark={isDark}
        toggleTheme={toggleTheme}
        onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
        isSticky={isHeaderSticky}
      />
      
      {/* Main Layout */}
      <div className="flex min-h-[calc(100vh-var(--header-height))] pt-[var(--header-height)]">
        {/* Sidebar */}
        <Sidebar 
          currentPage={currentPage} 
          setCurrentPage={setCurrentPage} 
          userType={userType}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
        />
        
        {/* Main Content */}
        <main 
          className={`
            flex-1 relative
            bg-[var(--surface-primary)]
            transition-all duration-300 ease-in-out
            lg:ml-[var(--sidebar-width)]
          `}
        >
          {/* Content Container */}
          <div className="max-w-[var(--content-max-width)] mx-auto p-4 sm:p-6 lg:p-8">
            {/* Connection Status */}
            {backendStatus !== 'connected' && (
              <div 
                className={`
                  mb-6 p-4 rounded-lg border
                  transition-all duration-300 ease-in-out
                  ${backendStatus === 'checking' 
                    ? 'bg-[var(--info-bg)] border-[var(--info-border)] text-[var(--info-text)]'
                    : 'bg-[var(--error-bg)] border-[var(--error-border)] text-[var(--error-text)]'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  {backendStatus === 'checking' ? (
                    <>
                      <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      <span>Connecting to server...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Cannot connect to server. Please check your connection.</span>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Page Content with Transitions */}
            <PageRenderer 
              currentPage={currentPage}
              isSticky={isHeaderSticky}
              userType={userType}
            />
          </div>
        </main>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: isDark ? '#1e293b' : '#ffffff',
              color: isDark ? '#e2e8f0' : '#0f172a',
            },
            success: {
              iconTheme: {
                primary: '#22c55e',
                secondary: isDark ? '#022c22' : '#dcfce7',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: isDark ? '#450a0a' : '#fee2e2',
              },
            },
          }}
        />
      </div>
    </div>
  );
}

export default App;
