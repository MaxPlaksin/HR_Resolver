import React, { useState } from 'react';
import styled from 'styled-components';
import { FiLogIn } from 'react-icons/fi';
import { theme } from '../theme';

const LoginContainer = styled.div`
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: ${theme.bg};
  padding: 20px;
`;

const LoginCard = styled.div`
  background: ${theme.bgCard};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  box-shadow: ${theme.shadow};
  padding: 40px;
  width: 100%;
  max-width: 400px;
`;

const Logo = styled.img`
  display: block;
  margin: 0 auto 8px;
  height: 40px;
`;

const LoginTitle = styled.h1`
  text-align: center;
  color: ${theme.text};
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 4px;
`;

const LoginSubtitle = styled.p`
  text-align: center;
  color: ${theme.textMuted};
  font-size: 14px;
  margin-bottom: 28px;
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 6px;
  color: ${theme.textMuted};
  font-size: 13px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 14px;
  background: ${theme.bg};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  color: ${theme.text};
  font-size: 15px;
  &:focus {
    outline: none;
    border-color: ${theme.accent};
  }
  &::placeholder {
    color: ${theme.textMuted};
  }
`;

const LoginButton = styled.button`
  width: 100%;
  padding: 14px;
  background: ${theme.accent};
  color: white;
  border: none;
  border-radius: ${theme.radius};
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 8px;
  &:hover {
    background: ${theme.accentHover};
  }
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
`;

const ErrorMessage = styled.div`
  background: rgba(239, 68, 68, 0.15);
  color: ${theme.danger};
  padding: 12px;
  border-radius: ${theme.radius};
  margin-bottom: 16px;
  font-size: 14px;
  border: 1px solid ${theme.danger};
`;

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({ username: '', password: '', remember: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        onLogin(data.user);
      } else {
        setError(data.error || 'Ошибка входа');
      }
    } catch {
      setError('Ошибка соединения с сервером');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LoginContainer>
      <LoginCard>
        <Logo src="/logo.svg" alt="Алмазгеобур" />
        <LoginTitle>AGB-HR</LoginTitle>
        <LoginSubtitle>Система для сотрудников на испытательном сроке</LoginSubtitle>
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
    </LoginContainer>
  );
};

export default Login;
