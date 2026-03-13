import React, { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { FiLogIn, FiSun, FiMoon } from 'react-icons/fi';
import { useTheme } from '../ThemeContext';
import { log } from '../utils/logger';
import { apiUrl } from '../utils/api';

const backgroundBase = process.env.NODE_ENV === 'production' ? '/static' : '';
const BACKGROUNDS = [
  { type: 'video', src: `${backgroundBase}/background/20250708_179_Mountain_Drilling_Adventure_simple_compose_01jzn6.mp4` },
  { type: 'gif', src: `${backgroundBase}/background/20250714_1154Majestic_Drilling_Journey_simple_compose_01k0428m.gif` },
  { type: 'gif', src: `${backgroundBase}/background/20250708_145_Drilling_Rig_Journey_simple_compose_01jzn8022zf70byma587xr2e2q.gif` },
  { type: 'video', src: `${backgroundBase}/background/20250708_1719_Mountain_Drilling_Adventure_simple_compose_01jzn6.mp4` },
];
const GIF_DURATION_MS = 10000;
const VIDEO_DURATION_MS = 2000;

const LoginContainer = styled.div`
  position: relative;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: ${(p) => p.theme.bg};
  padding: 20px;
  padding-left: max(16px, env(safe-area-inset-left));
  padding-right: max(16px, env(safe-area-inset-right));
  overflow: hidden;
  @media (max-width: 480px) {
    padding: 12px;
    align-items: flex-start;
    padding-top: max(24px, env(safe-area-inset-top));
  }
`;

const BackgroundLayer = styled.div`
  position: absolute;
  inset: 0;
  z-index: 0;
`;

const BackgroundVideo = styled.video`
  position: absolute;
  top: 50%;
  left: 50%;
  min-width: 100%;
  min-height: 100%;
  width: auto;
  height: auto;
  transform: translate(-50%, -50%);
  object-fit: cover;
`;

const BackgroundFallback = styled.img`
  position: absolute;
  top: 50%;
  left: 50%;
  min-width: 100%;
  min-height: 100%;
  width: auto;
  height: auto;
  transform: translate(-50%, -50%);
  object-fit: cover;
`;

const BackgroundOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1;
  pointer-events: none;
`;

const LoginContent = styled.div`
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
`;

const LoginCard = styled.div`
  background: ${(p) => p.theme.bgCard};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  box-shadow: ${(p) => p.theme.shadow};
  padding: 40px;
  width: 100%;
  max-width: 400px;
  @media (max-width: 480px) {
    padding: 24px 20px;
  }
`;

const LoginTitle = styled.h1`
  text-align: center;
  color: ${(p) => p.theme.text};
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 28px;
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 6px;
  color: ${(p) => p.theme.textMuted};
  font-size: 13px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 14px;
  min-height: 48px;
  background: ${(p) => p.theme.bg};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  color: ${(p) => p.theme.text};
  font-size: 16px;
  &:focus {
    outline: none;
    border-color: ${(p) => p.theme.accent};
  }
  &::placeholder {
    color: ${(p) => p.theme.textMuted};
  }
  @media (max-width: 480px) {
    font-size: 16px;
  }
`;

const LoginButton = styled.button`
  width: 100%;
  padding: 14px;
  min-height: 48px;
  background: ${(p) => p.theme.accent};
  color: white;
  border: none;
  border-radius: ${(p) => p.theme.radius};
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 8px;
  &:hover {
    background: ${(p) => p.theme.accentHover};
  }
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
`;

const ErrorMessage = styled.div`
  background: rgba(239, 68, 68, 0.15);
  color: ${(p) => p.theme.danger};
  padding: 12px;
  border-radius: ${(p) => p.theme.radius};
  margin-bottom: 16px;
  font-size: 14px;
  border: 1px solid ${(p) => p.theme.danger};
`;

const CardWrapper = styled.div`
  position: relative;
  width: 100%;
  max-width: 400px;
`;

const ThemeToggle = styled.button`
  position: absolute;
  top: 0;
  right: 0;
  padding: 10px;
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: ${(p) => p.theme.bgCard};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  color: ${(p) => p.theme.text};
  cursor: pointer;
  z-index: 3;
  &:hover {
    border-color: ${(p) => p.theme.accent};
    color: ${(p) => p.theme.accent};
  }
`;

const Login = ({ onLogin }) => {
  const { isDark, toggleTheme } = useTheme();
  const [formData, setFormData] = useState({ username: '', password: '', remember: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [backgroundIndex, setBackgroundIndex] = useState(0);

  const goNextBackground = useCallback(() => {
    setBackgroundIndex((i) => (i + 1) % BACKGROUNDS.length);
  }, []);

  useEffect(() => {
    const current = BACKGROUNDS[backgroundIndex];
    const ms = current.type === 'video' ? VIDEO_DURATION_MS : GIF_DURATION_MS;
    const t = setTimeout(goNextBackground, ms);
    return () => clearTimeout(t);
  }, [backgroundIndex, goNextBackground]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        log.info('login: успех', data.user?.username);
        onLogin(data.user);
      } else {
        log.warn('login: ошибка', res.status, data.error);
        setError(data.error || 'Ошибка входа');
      }
    } catch (err) {
      log.error('login: исключение', err.message || err);
      setError('Ошибка соединения с сервером. Проверьте, что backend запущен (например: docker compose up -d backend или python app.py на порту 5001).');
    } finally {
      setLoading(false);
    }
  };

  const currentBg = BACKGROUNDS[backgroundIndex];

  return (
    <LoginContainer>
      <BackgroundLayer>
        {currentBg.type === 'video' ? (
          <BackgroundVideo
            key={currentBg.src}
            autoPlay
            muted
            playsInline
          >
            <source src={currentBg.src} type="video/mp4" />
          </BackgroundVideo>
        ) : (
          <BackgroundFallback key={currentBg.src} src={currentBg.src} alt="" aria-hidden />
        )}
      </BackgroundLayer>
      <BackgroundOverlay />
      <LoginContent>
        <CardWrapper>
          <ThemeToggle type="button" onClick={toggleTheme} title={isDark ? 'Светлая тема' : 'Тёмная тема'} aria-label="Переключить тему">
            {isDark ? <FiSun size={20} /> : <FiMoon size={20} />}
          </ThemeToggle>
          <LoginCard>
        <LoginTitle>Demo HR System</LoginTitle>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <form onSubmit={handleSubmit}>
          <FormGroup>
            <Label>Имя пользователя</Label>
            <Input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Логин"
              required
              autoComplete="username"
            />
          </FormGroup>
          <FormGroup>
            <Label>Пароль</Label>
            <Input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Пароль"
              required
              autoComplete="current-password"
            />
          </FormGroup>
          <LoginButton type="submit" disabled={loading}>
            <FiLogIn /> {loading ? 'Вход...' : 'Войти'}
          </LoginButton>
        </form>
      </LoginCard>
        </CardWrapper>
      </LoginContent>
    </LoginContainer>
  );
};

export default Login;
