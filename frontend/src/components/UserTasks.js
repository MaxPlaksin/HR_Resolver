import React, { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { useTheme } from '../ThemeContext';
import ReportForm from './ReportForm';
import { apiUrl } from '../utils/api';

const PageTitle = styled.h2`
  color: ${(p) => p.theme.text};
  margin-bottom: 20px;
  font-size: 20px;
`;

const Card = styled.div`
  background: ${(p) => p.theme.bgCard};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  padding: 20px;
  margin-bottom: 16px;
  @media (max-width: 480px) {
    padding: 14px;
    margin-bottom: 12px;
  }
`;

const CardTitle = styled.div`
  font-weight: 600;
  color: ${(p) => p.theme.text};
  margin-bottom: 8px;
  font-size: 16px;
  @media (max-width: 480px) {
    font-size: 15px;
    word-break: break-word;
  }
`;

const Meta = styled.div`
  font-size: 13px;
  color: ${(p) => p.theme.textMuted};
  margin-bottom: 12px;
  @media (max-width: 480px) {
    font-size: 12px;
  }
`;

const Description = styled.div`
  color: ${(p) => p.theme.text};
  font-size: 14px;
  white-space: pre-wrap;
  margin-bottom: 12px;
  word-break: break-word;
`;

const Btn = styled.button`
  padding: 12px 18px;
  min-height: 44px;
  background: ${(p) => p.theme.accent};
  color: white;
  border: none;
  border-radius: ${(p) => p.theme.radius};
  font-size: 14px;
  &:hover {
    background: ${(p) => p.theme.accentHover};
  }
  @media (max-width: 480px) {
    width: 100%;
  }
`;

const formatDate = (s) => s ? new Date(s).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }) : '—';

const SectionTitle = styled.h3`
  color: ${(p) => p.theme.text};
  font-size: 16px;
  font-weight: 600;
  margin: 24px 0 12px;
  &:first-of-type {
    margin-top: 0;
  }
`;

const ReportCard = styled.div`
  background: ${(p) => p.theme.bgCard};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  padding: 14px 16px;
  margin-bottom: 10px;
  font-size: 14px;
`;

const formatDateOnly = (iso) => {
  if (!iso) return '—';
  try {
    return new Date(iso.slice(0, 10)).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return '—';
  }
};

const UserTasks = ({ user }) => {
  const { theme } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportTaskId, setReportTaskId] = useState(null);

  const load = async () => {
    const [tasksRes, reportsRes] = await Promise.all([
      fetch(apiUrl('/api/tasks'), { credentials: 'include' }),
      fetch(apiUrl('/api/reports'), { credentials: 'include' }),
    ]);
    if (tasksRes.ok) setTasks(await tasksRes.json());
    if (reportsRes.ok) setReports(await reportsRes.json());
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const taskIdsWithReport = useMemo(() => new Set(reports.map((r) => r.taskId)), [reports]);
  const tasksWithoutReport = useMemo(() => tasks.filter((t) => !taskIdsWithReport.has(t.id)), [tasks, taskIdsWithReport]);

  const onReportSubmitted = () => {
    setReportTaskId(null);
    load();
  };

  if (loading) return <PageTitle>Загрузка...</PageTitle>;

  const hasProbationDates = user && (user.employmentStartDate || user.probationEndDate);

  return (
    <>
      <PageTitle>Мои задачи</PageTitle>
      {hasProbationDates && (
        <Card style={{ marginBottom: 16 }}>
          <Meta style={{ marginBottom: 0 }}>
            Дата приёма на работу: <strong>{formatDateOnly(user.employmentStartDate)}</strong>
            {' · '}
            Окончание испытательного срока: <strong>{formatDateOnly(user.probationEndDate)}</strong>
          </Meta>
        </Card>
      )}
      {tasks.length === 0 && <p style={{ color: theme?.textMuted }}>Вам пока не назначены задачи.</p>}
      {tasks.length > 0 && tasksWithoutReport.length === 0 && <p style={{ color: theme?.textMuted }}>По всем назначенным задачам отчёт уже отправлен. Ниже — ваши отчёты.</p>}
      {tasksWithoutReport.map((t) => (
        <Card key={t.id}>
          <CardTitle>{t.title}</CardTitle>
          <Meta>Поставлена: {formatDate(t.setDate)} · Срок: {formatDate(t.dueDate)}</Meta>
          <Description>{t.description}</Description>
          <Btn type="button" onClick={() => setReportTaskId(t.id)}>Сдать отчёт</Btn>
        </Card>
      ))}

      {reports.length > 0 && (
        <>
          <SectionTitle>Мои отчёты</SectionTitle>
          <p style={{ color: theme?.textMuted, fontSize: 14, marginBottom: 12 }}>Отправленные вами отчёты по задачам.</p>
          {reports.map((r) => (
            <ReportCard key={r.id}>
              <strong>{r.taskTitle}</strong>
              <div style={{ marginTop: 4, color: theme?.textMuted, fontSize: 13 }}>
                {formatDate(r.createdAt)} · {r.statusLabel}
              </div>
              {r.reportText && (
                <div style={{ marginTop: 8, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {r.reportText.length > 200 ? r.reportText.slice(0, 200) + '…' : r.reportText}
                </div>
              )}
            </ReportCard>
          ))}
        </>
      )}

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
