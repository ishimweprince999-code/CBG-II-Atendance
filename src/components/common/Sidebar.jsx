import React, { useState, useEffect } from 'react';
import { useTheme } from '../../contexts/ThemeContext';

const Sidebar = ({ currentPage, setCurrentPage, userType, isOpen, setIsOpen, revyWelSettings, onRevyWelUpdate }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState(null);
  const { theme } = useTheme();

  // Default Revy Wel settings
  const defaultRevyWelSettings = {
    enabled: true,
    personality: 'friendly',
    responseStyle: 'concise',
    autoRespond: false,
    voiceEnabled: false,
    learningMode: true,
    sessionReminders: true,
    dataAnalysis: true,
    privacyMode: false,
    language: 'english',
    temperature: 0.7,
    maxTokens: 150
  };

  // Initialize Revy Wel settings
  useEffect(() => {
    if (!revyWelSettings && onRevyWelUpdate) {
      onRevyWelUpdate(defaultRevyWelSettings);
    }
  }, [revyWelSettings, onRevyWelUpdate]);

  const teacherMenu = [
    { id: 'teacher_dashboard', label: 'Dashboard', icon: '📊', color: 'from-blue-500 to-blue-600' },
    { id: 'teacher_attendance', label: 'Start Session', icon: '📝', color: 'from-emerald-500 to-emerald-600' },
    { id: 'teacher_class_attendance', label: 'Class Attendance', icon: '👥', color: 'from-purple-500 to-purple-600' },
    { id: 'teacher_parent_notifications', label: 'Parent Alerts', icon: '📧', color: 'from-orange-500 to-orange-600' },
    { id: 'teacher_students', label: 'Students', icon: '📚', color: 'from-indigo-500 to-indigo-600' },
    { id: 'teacher_reports', label: 'Reports', icon: '📋', color: 'from-teal-500 to-teal-600' },
    { 
      id: 'teacher_revy_wel', 
      label: 'Revy Wel AI', 
      icon: '🤖', 
      color: 'from-pink-500 to-pink-600',
      hasSubmenu: true,
      submenu: [
        { id: 'revy_wel_chat', label: 'Chat Assistant', icon: '💬' },
        { id: 'revy_wel_analytics', label: 'AI Analytics', icon: '📈' },
        { id: 'revy_wel_automation', label: 'Automation', icon: '⚡' },
        { id: 'revy_wel_settings', label: 'AI Settings', icon: '⚙️' }
      ]
    },
  ];

  const studentMenu = [
    { id: 'student_dashboard', label: 'Dashboard', icon: '📊', color: 'from-blue-500 to-blue-600' },
    { id: 'student_attendance', label: 'Tap Card', icon: '💳', color: 'from-emerald-500 to-emerald-600' },
    { id: 'student_history', label: 'My History', icon: '📋', color: 'from-purple-500 to-purple-600' },
    { 
      id: 'student_revy_wel', 
      label: 'Revy Wel AI', 
      icon: '🤖', 
      color: 'from-pink-500 to-pink-600',
      hasSubmenu: true,
      submenu: [
        { id: 'revy_wel_chat', label: 'Study Assistant', icon: '💬' },
        { id: 'revy_wel_progress', label: 'Progress AI', icon: '📈' },
        { id: 'revy_wel_help', label: 'AI Help', icon: '❓' }
      ]
    },
  ];

  const menuItems = userType === 'student' ? studentMenu : teacherMenu;

  const handleRevyWelSettingChange = (key, value) => {
    if (onRevyWelUpdate) {
      onRevyWelUpdate({
        ...revyWelSettings,
        [key]: value
      });
    }
  };

  const toggleSubmenu = (menuId) => {
    setActiveSubmenu(activeSubmenu === menuId ? null : menuId);
  };

  const handleMenuClick = (item) => {
    if (item.hasSubmenu) {
      toggleSubmenu(item.id);
    } else {
      setCurrentPage(item.id);
      setIsOpen(false);
      setActiveSubmenu(null);
    }
  };

  const handleSubmenuClick = (subItem) => {
    setCurrentPage(subItem.id);
    setIsOpen(false);
    setActiveSubmenu(null);
  };

  const renderRevyWelControls = () => {
    if (!revyWelSettings) return null;

    return (
      <div className="mt-4 p-4 rounded-xl bg-[var(--card-background)] border border-[var(--border)]">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3 flex items-center gap-2">
          <span>🤖</span>
          {!isCollapsed && "Revy Wel Controls"}
        </h3>
        
        <div className="space-y-3">
          {/* Enable/Disable Revy Wel */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--text-secondary)]">AI Assistant</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={revyWelSettings.enabled}
                onChange={(e) => handleRevyWelSettingChange('enabled', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all dark:border-gray-600 peer-checked:bg-[var(--accent-emerald)]"></div>
            </label>
          </div>

          {/* Personality Setting */}
          {revyWelSettings.enabled && !isCollapsed && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-secondary)]">Personality</span>
                <select
                  value={revyWelSettings.personality}
                  onChange={(e) => handleRevyWelSettingChange('personality', e.target.value)}
                  className="text-xs bg-[var(--input-background)] border border-[var(--border)] rounded px-2 py-1"
                >
                  <option value="friendly">Friendly</option>
                  <option value="professional">Professional</option>
                  <option value="enthusiastic">Enthusiastic</option>
                  <option value="formal">Formal</option>
                </select>
              </div>

              {/* Auto-respond */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-secondary)]">Auto-Respond</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={revyWelSettings.autoRespond}
                    onChange={(e) => handleRevyWelSettingChange('autoRespond', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all dark:border-gray-600 peer-checked:bg-[var(--accent-blue)]"></div>
                </label>
              </div>

              {/* Voice Enabled */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-secondary)]">Voice</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={revyWelSettings.voiceEnabled}
                    onChange={(e) => handleRevyWelSettingChange('voiceEnabled', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all dark:border-gray-600 peer-checked:bg-[var(--accent-purple)]"></div>
                </label>
              </div>

              {/* Learning Mode */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-secondary)]">Learning Mode</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={revyWelSettings.learningMode}
                    onChange={(e) => handleRevyWelSettingChange('learningMode', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all dark:border-gray-600 peer-checked:bg-[var(--accent-orange)]"></div>
                </label>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  const renderMenuItem = (item) => {
    const isActive = currentPage === item.id;
    const hasSubmenu = item.hasSubmenu;
    const isSubmenuOpen = activeSubmenu === item.id;

    return (
      <li key={item.id}>
        <button
          onClick={() => handleMenuClick(item)}
          className={`
            w-full group flex items-center gap-3 
            px-4 py-3 rounded-xl sidebar-item-hover
            transition-all duration-200 relative overflow-hidden
            ${isActive || (hasSubmenu && isSubmenuOpen)
              ? 'bg-white/70 dark:bg-white/8 text-[var(--text-primary)] shadow-md scale-[1.02] ring-1 ring-white/40'
              : 'text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)]'
            }
          `}
        >
          <div className={`
            flex items-center justify-center 
            w-8 h-8 rounded-lg transition-all
            ${isActive 
              ? 'bg-white/30 dark:bg-white/10 border border-white/10' 
              : 'bg-[var(--sidebar-hover)] group-hover:scale-110'
            }
          `}>
            <span className={`text-lg transition-all ${
              isActive ? 'text-white' : 'text-[var(--text-secondary)]'
            }`}>
              {item.icon}
            </span>
          </div>
          
          {/* Left accent when active */}
          {(isActive || isSubmenuOpen) && (
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-400 to-teal-400 rounded-r-md" role="presentation" />
          )}
          
          {!isCollapsed && (
            <>
              <span className="font-medium text-sm flex-1 text-left">{item.label}</span>
              {hasSubmenu && (
                <svg 
                  className={`w-4 h-4 transition-transform ${isSubmenuOpen ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              )}
              {isActive && !hasSubmenu && (
                <div className="ml-auto">
                  <div className="w-2 h-2 rounded-full bg-white/80 soft-pulse" aria-hidden="true"></div>
                </div>
              )}
            </>
          )}
        </button>

        {/* Submenu */}
        {hasSubmenu && isSubmenuOpen && !isCollapsed && item.submenu && (
          <ul className="ml-4 mt-2 space-y-1 border-l-2 border-[var(--border)] pl-2">
            {item.submenu.map((subItem) => {
              const isSubActive = currentPage === subItem.id;
              return (
                <li key={subItem.id}>
                  <button
                    onClick={() => handleSubmenuClick(subItem)}
                    className={`
                      w-full group flex items-center gap-3 
                      px-3 py-2 rounded-lg
                      transition-all duration-200 relative
                      ${isSubActive
                        ? 'bg-white/50 dark:bg-white/5 text-[var(--text-primary)]'
                        : 'text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)]'
                      }
                    `}
                  >
                    <span className="text-sm">{subItem.icon}</span>
                    <span className="font-medium text-xs">{subItem.label}</span>
                    {isSubActive && (
                      <div className="ml-auto">
                        <div className="w-1.5 h-1.5 rounded-full bg-white/60 soft-pulse" aria-hidden="true"></div>
                      </div>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </li>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`
        fixed top-[var(--header-height)] left-0 h-[calc(100vh-var(--header-height))]
        bg-[var(--sidebar-background)]
        border-r border-[var(--border)]
        shadow-xl z-50
        transform transition-all duration-300 ease-in-out
        ${isCollapsed ? 'w-20' : 'w-[var(--sidebar-width)]'}
        lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-[var(--border)] bg-[color-mix(in srgb, var(--header-background) 90%, black 6%)] dark:bg-[color-mix(in srgb, var(--header-background) 92%, black 12%)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`
                w-10 h-10 rounded-xl overflow-hidden 
                bg-gradient-to-br transition-all duration-200
                hover:scale-105 cursor-pointer
                ${userType === 'teacher' 
                  ? 'from-[var(--accent-blue)] to-[var(--accent-purple)]' 
                  : 'from-[var(--accent-emerald)] to-[var(--accent-teal)]'
                }
                flex items-center justify-center shadow-lg
              `}>
                <span className="text-2xl">🏫</span>
              </div>
              {!isCollapsed && (
                <div>
                  <p className="font-semibold text-[var(--sidebar-text)] capitalize text-sm">RCA Management</p>
                  <p className="text-xs text-[var(--text-secondary)]">Dashboard</p>
                </div>
              )}
            </div>
            <button
              onClick={() => setIsCollapsed(prev => !prev)}
              className="p-2 rounded-lg hover:bg-[var(--sidebar-hover)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--sidebar-active)]"
            >
              <svg 
                className="w-5 h-5 text-[var(--sidebar-text)]" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d={isCollapsed ? "M13 19l9-7 -9-7v14zm-10 0l9-7 -9-7v14z" : "M11 19l-9-7 9-7v14zm10 0l-9-7 9-7v14z"} 
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-2">
            {menuItems.map(renderMenuItem)}
          </ul>

          {/* Revy Wel Controls */}
          {renderRevyWelControls()}

          {/* Quick Stats - Only show when not collapsed */}
          {!isCollapsed && (
            <div className="mt-4 p-4 rounded-xl bg-[var(--card-background)] border border-[var(--border)]">
              <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">Quick Stats</h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[var(--text-secondary)]">Status</span>
                  <span className="text-xs font-medium text-[var(--status-success)]">Active</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[var(--text-secondary)]">Today</span>
                  <span className="text-xs font-medium text-[var(--accent-blue)]">5 Sessions</span>
                </div>
                {revyWelSettings?.enabled && (
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-[var(--text-secondary)]">Revy Wel</span>
                    <span className="text-xs font-medium text-[var(--accent-pink)]">Online</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </nav>
      </aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-[color-mix(in srgb, black 50%, var(--header-background) 10%)] dark:bg-[color-mix(in srgb, black 65%, var(--header-background) 5%)] backdrop-blur-sm" onClick={() => setIsOpen(false)} />
          <aside className="relative w-[var(--sidebar-width)] h-full bg-[var(--sidebar-background)] border-r border-[var(--border)] shadow-xl">
            <div className="p-4 border-b border-[var(--border)] bg-[color-mix(in srgb, var(--header-background) 90%, black 6%)] dark:bg-[color-mix(in srgb, var(--header-background) 92%, black 12%)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`
                    w-10 h-10 rounded-xl 
                    bg-gradient-to-br
                    ${userType === 'teacher' 
                      ? 'from-[var(--accent-blue)] to-[var(--accent-purple)]' 
                      : 'from-[var(--accent-emerald)] to-[var(--accent-teal)]'
                    }
                    flex items-center justify-center shadow-lg
                  `}>
                    <span className="text-white text-lg">{userType === 'teacher' ? '👨‍🏫' : '👨‍🎓'}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--sidebar-text)] capitalize">{userType} Portal</p>
                    <p className="text-xs text-[var(--text-secondary)]">Welcome back!</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-lg hover:bg-[var(--sidebar-hover)] transition-colors"
                >
                  <svg className="w-5 h-5 text-[var(--sidebar-text)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <nav className="p-4">
              <ul className="space-y-2">
                {menuItems.map(renderMenuItem)}
              </ul>

              {/* Revy Wel Controls */}
              {renderRevyWelControls()}

              {/* Quick Stats */}
              <div className="mt-4 p-4 rounded-xl bg-[var(--card-background)] border border-[var(--border)]">
                <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">Quick Stats</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-[var(--text-secondary)]">Status</span>
                    <span className="text-xs font-medium text-[var(--status-success)]">Active</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-[var(--text-secondary)]">Today</span>
                    <span className="text-xs font-medium text-[var(--accent-blue)]">5 Sessions</span>
                  </div>
                  {revyWelSettings?.enabled && (
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-[var(--text-secondary)]">Revy Wel</span>
                      <span className="text-xs font-medium text-[var(--accent-pink)]">Online</span>
                    </div>
                  )}
                </div>
              </div>
            </nav>
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;