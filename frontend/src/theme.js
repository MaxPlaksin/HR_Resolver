// Тёмная тема (по умолчанию)
export const darkTheme = {
  bg: '#0f0f12',
  bgCard: '#1a1a20',
  bgCardHover: '#222228',
  border: '#2d2d35',
  text: '#e8e8e8',
  textMuted: '#9ca3af',
  accent: '#c45c26',
  accentHover: '#d96b30',
  accentLight: 'rgba(196, 92, 38, 0.15)',
  success: '#22c55e',
  warning: '#eab308',
  danger: '#ef4444',
  radius: '8px',
  shadow: '0 4px 20px rgba(0,0,0,0.3)',
};

// Светлая тема
export const lightTheme = {
  bg: '#f4f4f5',
  bgCard: '#ffffff',
  bgCardHover: '#f8f8f9',
  border: '#e4e4e7',
  text: '#18181b',
  textMuted: '#71717a',
  accent: '#c45c26',
  accentHover: '#d96b30',
  accentLight: 'rgba(196, 92, 38, 0.12)',
  success: '#22c55e',
  warning: '#eab308',
  danger: '#ef4444',
  radius: '8px',
  shadow: '0 4px 20px rgba(0,0,0,0.08)',
};

const STORAGE_KEY = 'agb-hr-theme';

export function getStoredTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function isDarkDefault() {
  const stored = getStoredTheme();
  if (stored === 'light') return false;
  if (stored === 'dark') return true;
  return true; // по умолчанию тёмная
}

export function setStoredTheme(isDark) {
  try {
    localStorage.setItem(STORAGE_KEY, isDark ? 'dark' : 'light');
  } catch (_) {}
}

// для обратной совместимости
export const theme = darkTheme;
