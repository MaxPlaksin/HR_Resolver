import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import Login from './components/Login';
import Layout from './components/Layout';
import AdminUsers from './components/AdminUsers';
import AdminTasks from './components/AdminTasks';
import AdminReports from './components/AdminReports';
import UserTasks from './components/UserTasks';
import { theme } from './theme';

const AppWrap = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: ${theme.bg};
`;

const Tabs = styled.div`
  display: flex;
  gap: 4px;
  margin-bottom: 24px;
  border-bottom: 1px solid ${theme.border};
  padding-bottom: 0;
`;

const Tab = styled.button`
  padding: 12px 20px;
  background: none;
  border: none;
  color: ${(p) => (p.$active ? theme.accent : theme.textMuted)};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border-bottom: 2px solid ${(p) => (p.$active ? theme.accent : 'transparent')};
  margin-bottom: -1px;
  &:hover {
    color: ${theme.text};
  }
`;

const Loading = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  color: ${theme.textMuted};
`;

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adminTab, setAdminTab] = useState('users');

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData) => setUser(userData);
  const handleLogout = () => setUser(null);

  if (loading) {
    return (
      <AppWrap>
        <Loading>Загрузка...</Loading>
      </AppWrap>
    );
  }

  if (!user) {
    return (
      <AppWrap>
        <Login onLogin={handleLogin} />
      </AppWrap>
    );
  }

  return (
    <AppWrap>
      <Layout user={user} onLogout={handleLogout}>
        {user.role === 'admin' ? (
          <>
            <Tabs>
              <Tab $active={adminTab === 'users'} onClick={() => setAdminTab('users')}>Пользователи</Tab>
              <Tab $active={adminTab === 'tasks'} onClick={() => setAdminTab('tasks')}>Задачи</Tab>
              <Tab $active={adminTab === 'reports'} onClick={() => setAdminTab('reports')}>Отчёты</Tab>
            </Tabs>
            {adminTab === 'users' && <AdminUsers />}
            {adminTab === 'tasks' && <AdminTasks />}
            {adminTab === 'reports' && <AdminReports />}
          </>
        ) : (
          <UserTasks />
        )}
      </Layout>
    </AppWrap>
  );
}

export default App;
