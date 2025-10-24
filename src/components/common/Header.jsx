import React, { useState, useEffect } from 'react';
import { useTheme } from '../../contexts/ThemeContext';

const Header = ({ 
  userType, 
  onSwitchToTeacher, 
  onSwitchToStudent, 
  backendStatus, 
  onToggleSidebar,
  isSticky,
  userName = '',
  userAvatar = '',
  onProfileClick,
  notifications = [],
  onNotificationsClick,
  showBackButton = false,
  onBackClick
}) => {
  const { isDark, toggleTheme } = useTheme();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Monitor screen size for responsiveness
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour12: true,
      hour: '2-digit',
      minute: '2-digit',
      second: isMobile ? undefined : '2-digit'
    });
  };

  const formatDate = (date) => {
    if (isMobile) {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    }
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const unreadNotifications = notifications.filter(notification => !notification.read).length;

  return (
    <header 
      className={`
        fixed top-0 left-0 right-0 z-[var(--z-header)]
        h-[var(--header-height)]
        bg-[var(--header-background)]
        border-b border-[var(--header-border)]
        transition-all duration-300 ease-in-out
        backdrop-blur-md supports-[backdrop-filter]:bg-[var(--header-background)]/90
        ${isSticky ? 'shadow-lg' : 'shadow-sm'}
      `}
    >
      <div className="max-w-[var(--content-max-width)] mx-auto px-3 sm:px-4 lg:px-6 xl:px-8">
        <div className="flex justify-between items-center h-full">
          {/* Left section */}
          <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
            {/* Back button */}
            {showBackButton && (
              <button
                onClick={onBackClick}
                className="p-1.5 sm:p-2 rounded-lg hover:bg-[var(--header-hover)] transition-colors"
                aria-label="Go back"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--header-text)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
            )}

            {/* Sidebar toggle */}
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-1.5 sm:p-2 rounded-lg hover:bg-[var(--header-hover)] transition-colors"
              aria-label="Toggle sidebar"
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-[var(--header-text)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            
            {/* Logo and branding */}
            <div className="flex items-center gap-2 sm:gap-3">
              <div className={`
                w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-xl
                bg-gradient-to-br from-[var(--primary)] to-[var(--info)]
                flex items-center justify-center shadow-lg
                transition-transform hover:scale-105
              `}>
                <span className="text-white font-bold text-xs sm:text-sm">CBG</span>
              </div>
              <div className="max-w-[140px] sm:max-w-none">
                <h1 className={`
                  text-sm sm:text-base lg:text-lg xl:text-xl font-bold
                  bg-gradient-to-r from-[var(--primary)] to-[var(--info)]
                  bg-clip-text text-transparent
                  truncate
                `}>
                  {isMobile ? 'CBG' : 'CBG II School Attendance'}
                </h1>
                <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5">
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[var(--success)]" />
                  <span className="text-[10px] xs:text-xs text-[var(--success)] font-medium">
                    Online
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Center section - Time and Date */}
          <div className="flex-1 hidden md:flex flex-col items-center mx-2 lg:mx-4">
            <div className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] whitespace-nowrap">
              {formatTime(currentTime)}
            </div>
            <div className="text-[10px] sm:text-xs text-[var(--text-secondary)] whitespace-nowrap">
              {formatDate(currentTime)}
            </div>
          </div>

          {/* Mobile time display */}
          <div className="md:hidden flex flex-col items-center mx-1">
            <div className="text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">
              {formatTime(currentTime)}
            </div>
            <div className="text-[10px] text-[var(--text-secondary)] whitespace-nowrap">
              {formatDate(currentTime)}
            </div>
          </div>

          {/* Right section */}
          <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-3">
            {/* User type switch - Desktop */}
            <div className="hidden sm:flex items-center gap-1 p-1 bg-[var(--surface-secondary)] rounded-xl">
              <button
                onClick={onSwitchToTeacher}
                className={`
                  px-2 sm:px-3 lg:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium
                  transition-all duration-200 flex items-center gap-1 sm:gap-2
                  ${userType === 'teacher' 
                    ? 'bg-[var(--primary)] text-white shadow-sm' 
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-primary)]'}
                `}
              >
                <span className="text-sm sm:text-base">👨‍🏫</span>
                <span className="hidden xs:inline">Teacher</span>
              </button>
              <button
                onClick={onSwitchToStudent}
                className={`
                  px-2 sm:px-3 lg:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium
                  transition-all duration-200 flex items-center gap-1 sm:gap-2
                  ${userType === 'student' 
                    ? 'bg-[var(--primary)] text-white shadow-sm' 
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-primary)]'}
                `}
              >
                <span className="text-sm sm:text-base">👨‍🎓</span>
                <span className="hidden xs:inline">Student</span>
              </button>
            </div>

            {/* User type switch - Mobile */}
            <div className="sm:hidden flex items-center bg-[var(--surface-secondary)] rounded-lg p-0.5">
              <button
                onClick={onSwitchToTeacher}
                className={`
                  p-1.5 rounded-md text-sm transition-all
                  ${userType === 'teacher' 
                    ? 'bg-[var(--primary)] text-white shadow-sm' 
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-primary)]'}
                `}
                title="Teacher Mode"
              >
                👨‍🏫
              </button>
              <button
                onClick={onSwitchToStudent}
                className={`
                  p-1.5 rounded-md text-sm transition-all
                  ${userType === 'student' 
                    ? 'bg-[var(--primary)] text-white shadow-sm' 
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-primary)]'}
                `}
                title="Student Mode"
              >
                👨‍🎓
              </button>
            </div>

            {/* Notifications */}
            {onNotificationsClick && (
              <button
                onClick={onNotificationsClick}
                className="relative p-1.5 sm:p-2 rounded-lg hover:bg-[var(--surface-secondary)] transition-colors"
                aria-label="Notifications"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--text-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M15 17h5l-5 5v-5zM10.24 8.56a5.97 5.97 0 01-4.66-6.24M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
                  />
                </svg>
                {unreadNotifications > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[var(--error)] text-white text-[10px] xs:text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </span>
                )}
              </button>
            )}

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className={`
                p-1.5 sm:p-2 rounded-lg
                bg-[var(--surface-secondary)]
                hover:bg-[var(--surface-primary)]
                transition-all duration-200
                hover:scale-105
              `}
              aria-label="Toggle theme"
            >
              {isDark ? (
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--text-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" 
                  />
                </svg>
              ) : (
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--text-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                  />
                </svg>
              )}
            </button>

            {/* User profile */}
            {userName && (
              <button
                onClick={onProfileClick}
                className="flex items-center gap-1 sm:gap-2 p-1.5 sm:p-2 rounded-lg hover:bg-[var(--surface-secondary)] transition-colors"
                aria-label="User profile"
              >
                {userAvatar ? (
                  <img 
                    src={userAvatar} 
                    alt={userName}
                    className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--info)] flex items-center justify-center text-white text-xs sm:text-sm font-semibold">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="hidden lg:block text-sm font-medium text-[var(--text-primary)] max-w-[80px] truncate">
                  {userName}
                </span>
                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-[var(--text-secondary)] hidden lg:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;