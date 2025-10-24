import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const ThemeContext = createContext();

// Theme configuration object
const themeConfig = {
  light: {
    primary: '#0052CC',    // Rich blue
    secondary: '#00875A',  // Professional green
    accent: '#FFB800',     // Warm yellow
    surface: '#FFFFFF',
    border: '#E2E8F0',
    text: {
      primary: '#1A1A1A',
      secondary: '#4A4A4A',
      accent: '#0052CC',
      muted: '#718096'
    },
    card: {
      background: '#FFFFFF',
      hover: '#F7F9FC',
      border: '#E2E8F0',
      shadow: '0 2px 4px rgba(0,0,0,0.05)'
    },
    status: {
      success: '#00875A',
      warning: '#FFB800',
      error: '#E53E3E',
      info: '#0052CC'
    },
    sidebar: {
      background: '#FFFFFF',
      text: '#1A1A1A',
      hover: '#F0F4FA',
      active: '#0052CC',
      border: '#E2E8F0'
    },
    header: {
      background: '#FFFFFF',
      text: '#1A1A1A',
      border: '#E2E8F0'
    },
    gradients: {
      blue: 'linear-gradient(135deg, #0052CC 0%, #0065FF 100%)',
      green: 'linear-gradient(135deg, #00875A 0%, #00B074 100%)',
      yellow: 'linear-gradient(135deg, #FFB800 0%, #FFD600 100%)'
    }
  },
  dark: {
    primary: '#2684FF',    // Bright blue
    secondary: '#00B074',  // Vibrant green
    accent: '#FFD600',     // Bright yellow
    surface: '#1A202C',
    border: '#2D3748',
    text: {
      primary: '#FFFFFF',
      secondary: '#A0AEC0',
      accent: '#2684FF',
      muted: '#718096'
    },
    card: {
      background: '#1A202C',
      hover: '#2D3748',
      border: '#2D3748',
      shadow: '0 2px 4px rgba(0,0,0,0.2)'
    },
    status: {
      success: '#00B074',
      warning: '#FFD600',
      error: '#F56565',
      info: '#2684FF'
    },
    sidebar: {
      background: '#1A202C',
      text: '#FFFFFF',
      hover: '#2D3748',
      active: '#2684FF',
      border: '#2D3748'
    },
    header: {
      background: '#1A202C',
      text: '#FFFFFF',
      border: '#2D3748'
    },
    gradients: {
      blue: 'linear-gradient(135deg, #2684FF 0%, #38BDF8 100%)',
      green: 'linear-gradient(135deg, #00B074 0%, #34D399 100%)',
      yellow: 'linear-gradient(135deg, #FFD600 0%, #FFF174 100%)'
    }
  }
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    return savedTheme;
  });

  const [isTransitioning, setIsTransitioning] = useState(false);

  const applyTheme = useCallback((themeName) => {
    const root = document.documentElement;
    const config = themeConfig[themeName];
    
    // Set theme class and data attribute
    root.classList.remove('light', 'dark');
    root.classList.add(themeName);
    root.setAttribute('data-theme', themeName);
    
    // Start transition
    setIsTransitioning(true);
    
    // Apply all theme variables
    Object.entries(config).forEach(([key, value]) => {
      if (typeof value === 'object') {
        Object.entries(value).forEach(([subKey, subValue]) => {
          root.style.setProperty(`--${key}-${subKey}`, subValue);
        });
      } else {
        root.style.setProperty(`--${key}`, value);
      }
    });
    
    // End transition after animation completes
    setTimeout(() => setIsTransitioning(false), 300);
    
    localStorage.setItem('theme', themeName);
  }, []);

  useEffect(() => {
    applyTheme(theme);
  }, [theme, applyTheme]);

  const applyThemeVariables = (currentTheme) => {
    const root = document.documentElement;
    const config = themeConfig[currentTheme];
    
    // Core colors
    root.style.setProperty('--primary', config.primary);
    root.style.setProperty('--secondary', config.secondary);
    root.style.setProperty('--accent', config.accent);
    root.style.setProperty('--surface', config.surface);
    root.style.setProperty('--border', config.border);
    
    // Text colors
    root.style.setProperty('--text-primary', config.text.primary);
    root.style.setProperty('--text-secondary', config.text.secondary);
    root.style.setProperty('--text-accent', config.text.accent);
    root.style.setProperty('--text-muted', config.text.muted);
    
    // Card styles
    root.style.setProperty('--card-background', config.card.background);
    root.style.setProperty('--card-hover', config.card.hover);
    root.style.setProperty('--card-border', config.card.border);
    root.style.setProperty('--card-shadow', config.card.shadow);
    
    // Status colors
    root.style.setProperty('--status-success', config.status.success);
    root.style.setProperty('--status-warning', config.status.warning);
    root.style.setProperty('--status-error', config.status.error);
    root.style.setProperty('--status-info', config.status.info);
    
    // Sidebar styles
    root.style.setProperty('--sidebar-background', config.sidebar.background);
    root.style.setProperty('--sidebar-text', config.sidebar.text);
    root.style.setProperty('--sidebar-hover', config.sidebar.hover);
    root.style.setProperty('--sidebar-active', config.sidebar.active);
    root.style.setProperty('--sidebar-border', config.sidebar.border);
    
    // Header styles
    root.style.setProperty('--header-background', config.header.background);
    root.style.setProperty('--header-text', config.header.text);
    root.style.setProperty('--header-border', config.header.border);
    
    // Gradient styles
    root.style.setProperty('--gradient-blue', config.gradients.blue);
    root.style.setProperty('--gradient-green', config.gradients.green);
    root.style.setProperty('--gradient-yellow', config.gradients.yellow);
    
    // Layout variables
    root.style.setProperty('--header-height', '64px');
    root.style.setProperty('--sidebar-width', '280px');
    root.style.setProperty('--sidebar-collapsed-width', '80px');
    
    // Shadows
    root.style.setProperty('--shadow-sm', '0 1px 2px rgba(0, 0, 0, 0.05)');
    root.style.setProperty('--shadow-md', '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)');
    root.style.setProperty('--shadow-lg', '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)');
    
    // Status backgrounds with opacity
    root.style.setProperty('--success-bg', `${config.status.success}1A`); // 10% opacity
    root.style.setProperty('--warning-bg', `${config.status.warning}1A`);
    root.style.setProperty('--error-bg', `${config.status.error}1A`);
    root.style.setProperty('--info-bg', `${config.status.info}1A`);
    
    // Add transitions for smooth theme changes
    root.style.setProperty('--transition-speed', '0.3s');
    document.body.style.transition = [
      'background-color var(--transition-speed) ease-in-out',
      'color var(--transition-speed) ease-in-out',
      'border-color var(--transition-speed) ease-in-out'
    ].join(', ');
  };

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  useEffect(() => {
    applyThemeVariables(theme);
  }, [theme]);

  const value = {
    theme,
    toggleTheme,
    isDark: theme === 'dark',
    isLight: theme === 'light'
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;