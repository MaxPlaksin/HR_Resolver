import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { theme } from '../theme';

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

const Status = styled.span`
  display: inline-block;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  margin-left: 8px;
  background: ${(p) =>
    p.status === 'completed' ? 'rgba(34, 197, 94, 0.2)' :
    p.status === 'not_completed' ? 'rgba(239, 68, 68, 0.2)' :
    'rgba(234, 179, 8, 0.2)'};
  color: ${(p) =>
    p.status === 'completed' ? theme.success :
    p.status === 'not_completed' ? theme.danger :
    theme.warning};
`;

const Text = styled.div`
  color: ${theme.text};
  font-size: 14px;
  white-space: pre-wrap;
  margin-bottom: 8px;
`;

const Screenshots = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
`;

const Img = styled.img`
  max-width: 200px;
  max-height: 150px;
  object-fit: contain;
  border-radius: ${theme.radius};
  border: 1px solid ${theme.border};
  cursor: pointer;
  &:hover {
    opacity: 0.9;
  }
`;

const formatDate = (s) => s ? new Date(s).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }) : '—';

const AdminReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const res = await fetch('/api/reports', { credentials: 'include' });
      if (res.ok) setReports(await res.json());
      setLoading(false);
    })();
  }, []);

  if (loading) return <PageTitle>Загрузка...</PageTitle>;

  return (
    <>
      <PageTitle>Отчёты о работе</PageTitle>
      {reports.length === 0 && <p style={{ color: theme.textMuted }}>Отчётов пока нет.</p>}
      {reports.map((r) => (
        <Card key={r.id}>
          <CardTitle>
            {r.taskTitle}
            <Status status={r.status}>{r.statusLabel}</Status>
          </CardTitle>
          <Meta>{r.userName} · {formatDate(r.createdAt)}</Meta>
          <Text><strong>Что сделано:</strong><br />{r.reportText}</Text>
          {r.comment && <Text><strong>Комментарий:</strong><br />{r.comment}</Text>}
          {r.screenshots && r.screenshots.length > 0 && (
            <Screenshots>
              {r.screenshots.map((s) => (
                <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" title={s.originalFilename}>
                  <Img src={s.url} alt={s.originalFilename} />
                </a>
              ))}
            </Screenshots>
          )}
        </Card>
      ))}
    </>
  );
};

export default AdminReports;
