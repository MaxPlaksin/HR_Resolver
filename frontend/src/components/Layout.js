import React from 'react';
import styled from 'styled-components';
import { theme } from '../theme';

const Header = styled.header`
  background: ${theme.bgCard};
  border-bottom: 1px solid ${theme.border};
  padding: 12px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
`;

const Logo = styled.img`
  height: 36px;
`;

const Title = styled.span`
  font-size: 18px;
  font-weight: 600;
  color: ${theme.text};
`;

const UserBlock = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const UserName = styled.span`
  color: ${theme.textMuted};
  font-size: 14px;
`;

const LogoutBtn = styled.button`
  padding: 8px 16px;
  background: transparent;
  border: 1px solid ${theme.border};
  color: ${theme.textMuted};
  border-radius: ${theme.radius};
  font-size: 14px;
  &:hover {
    border-color: ${theme.accent};
    color: ${theme.accent};
  }
`;

const Main = styled.main`
  flex: 1;
  padding: 24px;
  overflow: auto;
`;

const Layout = ({ user, onLogout, children }) => {
  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    onLogout();
  };

  return (
    <>
      <Header>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Logo src="/logo.svg" alt="Алмазгеобур" />
          <Title>AGB-HR</Title>
        </div>
        <UserBlock>
          <UserName>{user?.fullName || user?.username}</UserName>
          {user?.role === 'admin' && <span style={{ color: theme.accent, fontSize: 12 }}>Админ</span>}
          <LogoutBtn type="button" onClick={handleLogout}>Выйти</LogoutBtn>
        </UserBlock>
      </Header>
      <Main>{children}</Main>
    </>
  );
};

export default Layout;
