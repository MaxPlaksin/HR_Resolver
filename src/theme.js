/**
 * Единая цветовая схема для всего приложения
 * Без градиентов, единообразный дизайн
 */

export const theme = {
  colors: {
    // Основные цвета
    primary: '#4a90e2',
    primaryHover: '#357abd',
    primaryDark: '#2c5f8f',
    
    // Фон
    background: '#f5f5f5',
    backgroundLight: '#ffffff',
    backgroundGray: '#fafafa',
    
    // Текст
    textPrimary: '#333333',
    textSecondary: '#666666',
    textLight: '#999999',
    
    // Границы
    border: '#e0e0e0',
    borderLight: '#f0f0f0',
    
    // Статусы
    success: '#27ae60',
    successLight: '#d4edda',
    successText: '#155724',
    
    error: '#e74c3c',
    errorLight: '#f8d7da',
    errorText: '#721c24',
    
    warning: '#f39c12',
    warningLight: '#fff3cd',
    warningText: '#856404',
    
    info: '#4a90e2',
    infoLight: '#d1ecf1',
    infoText: '#0c5460',
    
    // Приоритеты задач
    priorityHigh: '#e74c3c',
    priorityMedium: '#f39c12',
    priorityLow: '#27ae60',
    
    // Тени
    shadow: 'rgba(0, 0, 0, 0.1)',
    shadowLight: 'rgba(0, 0, 0, 0.05)',
  },
  
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    xxl: '24px',
    xxxl: '30px',
  },
  
  borderRadius: {
    sm: '4px',
    md: '6px',
    lg: '8px',
    xl: '12px',
    round: '50%',
  },
  
  fontSize: {
    xs: '12px',
    sm: '14px',
    md: '16px',
    lg: '18px',
    xl: '20px',
    xxl: '24px',
    xxxl: '28px',
  },
  
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  
  transitions: {
    fast: '0.2s ease',
    normal: '0.3s ease',
    slow: '0.5s ease',
  },
};

