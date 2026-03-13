import React from 'react';
import styled from 'styled-components';
import { FiSun, FiMoon } from 'react-icons/fi';
import { useTheme } from '../ThemeContext';
import { apiUrl } from '../utils/api';

const Header = styled.header`
  background: ${(p) => p.theme.bgCard};
  border-bottom: 1px solid ${(p) => p.theme.border};
  padding: 12px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  @media (max-width: 768px) {
    padding: 10px 16px;
    gap: 8px;
  }
`;

const Title = styled.span`
  font-size: 18px;
  font-weight: 600;
  color: ${(p) => p.theme.text};
  @media (max-width: 480px) {
    font-size: 16px;
  }
`;

const UserBlock = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  @media (max-width: 768px) {
    gap: 8px;
  }
`;

const UserName = styled.span`
  color: ${(p) => p.theme.textMuted};
  font-size: 14px;
  @media (max-width: 480px) {
    font-size: 13px;
    max-width: 120px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const ThemeToggle = styled.button`
  padding: 8px 12px;
  min-height: 44px;
  min-width: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid ${(p) => p.theme.border};
  color: ${(p) => p.theme.textMuted};
  border-radius: ${(p) => p.theme.radius};
  font-size: 14px;
  cursor: pointer;
  &:hover {
    border-color: ${(p) => p.theme.accent};
    color: ${(p) => p.theme.accent};
  }
  @media (max-width: 768px) {
    padding: 10px;
  }
`;

const LogoutBtn = styled.button`
  padding: 8px 16px;
  min-height: 44px;
  background: transparent;
  border: 1px solid ${(p) => p.theme.border};
  color: ${(p) => p.theme.textMuted};
  border-radius: ${(p) => p.theme.radius};
  font-size: 14px;
  &:hover {
    border-color: ${(p) => p.theme.accent};
    color: ${(p) => p.theme.accent};
  }
  @media (max-width: 768px) {
    padding: 10px 14px;
    font-size: 13px;
  }
`;

const Main = styled.main`
  flex: 1;
  padding: 24px;
  overflow: visible;
  scrollbar-width: none;
  -ms-overflow-style: none;
  &::-webkit-scrollbar {
    display: none;
  }
  @media (max-width: 768px) {
    padding: 16px;
  }
  @media (max-width: 480px) {
    padding: 12px;
  }
`;

const Layout = ({ user, onLogout, children }) => {
  const { isDark, toggleTheme, theme } = useTheme();

  const handleLogout = async () => {
    await fetch(apiUrl('/api/auth/logout'), { method: 'POST', credentials: 'include' });
    onLogout();
  };

  return (
    <>
      <Header>
        <Title>Demo HR System</Title>
        <UserBlock>
          <ThemeToggle type="button" onClick={toggleTheme} title={isDark ? 'Светлая тема' : 'Тёмная тема'} aria-label="Переключить тему">
            {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
          </ThemeToggle>
          <UserName>{user?.fullName || user?.username}</UserName>
          <LogoutBtn type="button" onClick={handleLogout}>Выйти</LogoutBtn>
        </UserBlock>
      </Header>
      <Main>{children}</Main>
    </>
  );
};

export default Layout;
