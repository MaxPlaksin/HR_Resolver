import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import Login from './components/Login';
import Layout from './components/Layout';
import AdminUsers from './components/AdminUsers';
import AdminTasks from './components/AdminTasks';
import AdminReports from './components/AdminReports';
import AdminCandidates from './components/AdminCandidates';
import UserTasks from './components/UserTasks';
import { apiUrl } from './utils/api';
const AppWrap = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: ${(p) => p.theme.bg};
  scrollbar-width: none;
  -ms-overflow-style: none;
  &::-webkit-scrollbar {
    display: none;
  }
`;

const Tabs = styled.div`
  display: flex;
  gap: 4px;
  margin-bottom: 24px;
  border-bottom: 1px solid ${(p) => p.theme.border};
  padding-bottom: 0;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
  &::-webkit-scrollbar {
    display: none;
  }
  @media (max-width: 768px) {
    margin-bottom: 16px;
    margin-left: -12px;
    margin-right: -12px;
    padding-left: 12px;
    padding-right: 12px;
  }
`;

const Tab = styled.button`
  padding: 12px 20px;
  min-height: 44px;
  flex-shrink: 0;
  background: none;
  border: none;
  color: ${(p) => (p.$active ? p.theme.accent : p.theme.textMuted)};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border-bottom: 2px solid ${(p) => (p.$active ? p.theme.accent : 'transparent')};
  margin-bottom: -1px;
  white-space: nowrap;
  &:hover {
    color: ${(p) => p.theme.text};
  }
  @media (max-width: 768px) {
    padding: 12px 14px;
    font-size: 13px;
  }
  @media (max-width: 480px) {
    padding: 10px 12px;
    font-size: 12px;
  }
`;

const Loading = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  color: ${(p) => p.theme.textMuted};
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
      const res = await fetch(apiUrl('/api/auth/me'), { credentials: 'include' });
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
              <Tab $active={adminTab === 'candidates'} onClick={() => setAdminTab('candidates')}>Кандидаты</Tab>
              <Tab $active={adminTab === 'trash'} onClick={() => setAdminTab('trash')}>Корзина</Tab>
            </Tabs>
            {adminTab === 'users' && <AdminUsers />}
            {adminTab === 'tasks' && <AdminTasks />}
            {adminTab === 'reports' && <AdminReports />}
            {adminTab === 'candidates' && <AdminCandidates />}
            {adminTab === 'trash' && <AdminUsers showOnlyTrash />}
          </>
        ) : (
          <UserTasks user={user} />
        )}
      </Layout>
    </AppWrap>
  );
}

export default App;
