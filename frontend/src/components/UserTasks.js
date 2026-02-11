import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { theme } from '../theme';
import ReportForm from './ReportForm';

const PageTitle = styled.h2`
  color: ${theme.text};
  margin-bottom: 20px;
  font-size: 20px;
`;

const Card = styled.div`
  background: ${theme.bgCard};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  padding: 20px;
  margin-bottom: 16px;
`;

const CardTitle = styled.div`
  font-weight: 600;
  color: ${theme.text};
  margin-bottom: 8px;
`;

const Meta = styled.div`
  font-size: 13px;
  color: ${theme.textMuted};
  margin-bottom: 12px;
`;

const Description = styled.div`
  color: ${theme.text};
  font-size: 14px;
  white-space: pre-wrap;
  margin-bottom: 12px;
`;

const Btn = styled.button`
  padding: 8px 16px;
  background: ${theme.accent};
  color: white;
  border: none;
  border-radius: ${theme.radius};
  font-size: 14px;
  &:hover {
    background: ${theme.accentHover};
  }
`;

const formatDate = (s) => s ? new Date(s).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }) : '—';

const UserTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportTaskId, setReportTaskId] = useState(null);

  const load = async () => {
    const res = await fetch('/api/tasks', { credentials: 'include' });
    if (res.ok) setTasks(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const onReportSubmitted = () => {
    setReportTaskId(null);
    load();
  };

  if (loading) return <PageTitle>Загрузка...</PageTitle>;

  return (
    <>
      <PageTitle>Мои задачи</PageTitle>
      {tasks.length === 0 && <p style={{ color: theme.textMuted }}>Вам пока не назначены задачи.</p>}
      {tasks.map((t) => (
        <Card key={t.id}>
          <CardTitle>{t.title}</CardTitle>
          <Meta>Поставлена: {formatDate(t.setDate)} · Срок: {formatDate(t.dueDate)}</Meta>
          <Description>{t.description}</Description>
          <Btn type="button" onClick={() => setReportTaskId(t.id)}>Сдать отчёт</Btn>
        </Card>
      ))}

      {reportTaskId && (
        <ReportForm
          taskId={reportTaskId}
          onClose={() => setReportTaskId(null)}
          onSubmitted={onReportSubmitted}
        />
      )}
    </>
  );
};

export default UserTasks;
