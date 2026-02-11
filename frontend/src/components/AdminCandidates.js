import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useTheme } from '../ThemeContext';
import { apiUrl } from '../utils/api';

const PageTitle = styled.h2`
  color: ${(p) => p.theme.text};
  margin-bottom: 20px;
  font-size: 20px;
`;

const Intro = styled.p`
  color: ${(p) => p.theme.textMuted};
  font-size: 14px;
  margin-bottom: 20px;
`;

const TableWrap = styled.div`
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border-radius: ${(p) => p.theme.radius};
  border: 1px solid ${(p) => p.theme.border};
`;

const Table = styled.table`
  width: 100%;
  min-width: 520px;
  border-collapse: collapse;
  background: ${(p) => p.theme.bgCard};
`;

const Th = styled.th`
  text-align: left;
  padding: 12px 16px;
  background: ${(p) => p.theme.bg};
  color: ${(p) => p.theme.textMuted};
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
`;

const Td = styled.td`
  padding: 12px 16px;
  border-top: 1px solid ${(p) => p.theme.border};
  color: ${(p) => p.theme.text};
  font-size: 14px;
`;

const Stars = styled.span`
  color: ${(p) => p.theme.warning || '#eab308'};
  font-size: 16px;
  letter-spacing: 2px;
`;

const Badge = styled.span`
  display: inline-block;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  background: ${(p) => (p.$passed ? 'rgba(34, 197, 94, 0.2)' : 'transparent')};
  color: ${(p) => (p.$passed ? (p.theme.success || '#22c55e') : 'inherit')};
`;

const BtnProbation = styled.button`
  padding: 6px 12px;
  min-height: 44px;
  font-size: 13px;
  border-radius: ${(p) => p.theme.radius};
  cursor: pointer;
  border: 1px solid ${(p) => (p.$passed ? p.theme.success : p.theme.border)};
  background: ${(p) => (p.$passed ? 'transparent' : (p.theme.success || '#22c55e'))};
  color: ${(p) => (p.$passed ? p.theme.success : 'white')};
  white-space: nowrap;
  &:hover {
    opacity: 0.9;
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const BtnDelete = styled.button`
  padding: 6px 12px;
  min-height: 44px;
  font-size: 13px;
  border-radius: ${(p) => p.theme.radius};
  cursor: pointer;
  border: 1px solid ${(p) => p.theme.danger};
  background: transparent;
  color: ${(p) => p.theme.danger};
  white-space: nowrap;
  margin-left: 8px;
  &:hover {
    background: ${(p) => p.theme.danger};
    color: white;
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  @media (max-width: 768px) {
    margin-left: 0;
    margin-top: 4px;
  }
`;

const CellActions = styled.td`
  padding: 12px 16px;
  border-top: 1px solid ${(p) => p.theme.border};
  color: ${(p) => p.theme.text};
  font-size: 14px;
  vertical-align: middle;
  & > * + * {
    margin-left: 8px;
  }
  @media (max-width: 768px) {
    & > * {
      display: block;
      margin-left: 0 !important;
      margin-top: 4px;
    }
  }
`;

const AdminCandidates = () => {
  const { theme } = useTheme();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const load = async () => {
    const res = await fetch(apiUrl('/api/users/candidates'), { credentials: 'include' });
    if (res.ok) setList(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const setProbationPassed = async (userId, passed) => {
    setUpdatingId(userId);
    try {
      const res = await fetch(apiUrl(`/api/users/${userId}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ probationPassed: passed }),
      });
      if (res.ok) load();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (userId, fullName) => {
    if (!window.confirm(`Удалить пользователя «${fullName}»? Он будет перемещён в корзину. Восстановить можно в разделе «Пользователи».`)) return;
    setDeletingId(userId);
    try {
      const res = await fetch(apiUrl(`/api/users/${userId}`), {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) load();
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <PageTitle>Загрузка...</PageTitle>;

  return (
    <>
      <PageTitle>Кандидаты на выбывание</PageTitle>
      <Intro>
        Список пользователей по сумме баллов (звёзд) за проверенные задачи: в начале — с наименьшим баллом.
        Отметьте, кто прошёл испытательный срок.
      </Intro>
      {list.length === 0 ? (
        <p style={{ color: theme?.textMuted }}>Нет пользователей с ролью «Пользователь» или оценки ещё не выставлялись.</p>
      ) : (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Имя</Th>
                <Th>Логин</Th>
                <Th>Сумма звёзд</Th>
                <Th>Оценённых</Th>
                <Th>Всего</Th>
                <Th>Испытательный срок</Th>
                <Th>Действия</Th>
              </tr>
            </thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.userId}>
                  <Td>{u.fullName}</Td>
                  <Td>{u.username}</Td>
                  <Td><Stars>{u.totalStars}</Stars> баллов</Td>
                  <Td>{u.tasksRatedCount}</Td>
                  <Td>{u.tasksTotalCount}</Td>
                  <Td>
                    {u.probationPassed ? (
                      <>
                        <Badge $passed>Прошёл</Badge>
                        <BtnProbation
                          type="button"
                          $passed
                          disabled={updatingId === u.userId}
                          onClick={() => setProbationPassed(u.userId, false)}
                          style={{ marginLeft: 8 }}
                        >
                          {updatingId === u.userId ? '...' : 'Снять отметку'}
                        </BtnProbation>
                      </>
                    ) : (
                      <BtnProbation
                        type="button"
                        $passed={false}
                        disabled={updatingId === u.userId}
                        onClick={() => setProbationPassed(u.userId, true)}
                      >
                        {updatingId === u.userId ? '...' : 'Отметить как прошедшего'}
                      </BtnProbation>
                    )}
                  </Td>
                  <CellActions>
                    <BtnDelete
                      type="button"
                      disabled={deletingId === u.userId}
                      onClick={() => handleDelete(u.userId, u.fullName)}
                    >
                      {deletingId === u.userId ? '...' : 'Удалить'}
                    </BtnDelete>
                  </CellActions>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      )}
    </>
  );
};

export default AdminCandidates;
