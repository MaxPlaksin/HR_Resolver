import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { ThemeProvider as StyledThemeProvider } from 'styled-components';
import { darkTheme, lightTheme, isDarkDefault, setStoredTheme } from './theme';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(isDarkDefault);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      setStoredTheme(next);
      return next;
    });
  }, []);

  const theme = isDark ? darkTheme : lightTheme;

  const value = useMemo(() => ({ isDark, toggleTheme, theme }), [isDark, toggleTheme]);

  // синхронизируем body с темой (для index.css)
  React.useEffect(() => {
    document.body.style.backgroundColor = theme.bg;
    document.body.style.color = theme.text;
  }, [theme]);

  return (
    <ThemeContext.Provider value={value}>
      <StyledThemeProvider theme={theme}>{children}</StyledThemeProvider>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
