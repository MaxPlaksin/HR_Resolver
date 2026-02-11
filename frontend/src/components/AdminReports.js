import React, { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { useTheme } from '../ThemeContext';
import { FiDownload, FiX } from 'react-icons/fi';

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
    p.status === 'completed' ? p.theme.success :
    p.status === 'not_completed' ? p.theme.danger :
    p.theme.warning};
`;

const Text = styled.div`
  color: ${(p) => p.theme.text};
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
  width: 100%;
  object-fit: contain;
  border-radius: ${(p) => p.theme.radius};
  border: 1px solid ${(p) => p.theme.border};
  cursor: pointer;
  &:hover {
    opacity: 0.9;
  }
  @media (max-width: 480px) {
    max-width: 100%;
    max-height: 200px;
  }
`;

const BtnExport = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  padding: 8px 14px;
  background: ${(p) => p.theme.accent};
  color: white;
  border-radius: ${(p) => p.theme.radius};
  font-size: 14px;
  text-decoration: none;
  cursor: pointer;
  &:hover {
    background: ${(p) => p.theme.accentHover};
    color: white;
  }
`;

const LightboxOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.85);
  z-index: 1000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
  padding-top: max(16px, env(safe-area-inset-top));
  padding-bottom: max(16px, env(safe-area-inset-bottom));
`;

const LightboxToolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 90vw;
  margin-bottom: 12px;
  color: ${(p) => p.theme.text};
`;

const LightboxImg = styled.img`
  max-width: 95vw;
  max-height: 80vh;
  object-fit: contain;
  border-radius: ${(p) => p.theme.radius};
`;

const LightboxDownload = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  background: ${(p) => p.theme.accent};
  color: white;
  border-radius: ${(p) => p.theme.radius};
  text-decoration: none;
  margin-top: 12px;
  cursor: pointer;
  border: none;
  font-size: 14px;
  &:hover {
    background: ${(p) => p.theme.accentHover};
    color: white;
  }
`;

const UserSection = styled.div`
  margin-bottom: 32px;
`;

const UserSectionTitle = styled.h3`
  color: ${(p) => p.theme.text};
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid ${(p) => p.theme.border};
`;

const ReviewBlock = styled.div`
  margin-top: 16px;
  padding: 12px;
  background: ${(p) => p.theme.bg};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
`;

const ReviewLabel = styled.div`
  font-size: 12px;
  color: ${(p) => p.theme.textMuted};
  margin-bottom: 8px;
`;

const StarRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
`;

const StarBtn = styled.button`
  background: none;
  border: none;
  padding: 8px;
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 24px;
  color: ${(p) => (p.$active ? (p.theme.warning || '#eab308') : p.theme.textMuted)};
  &:hover {
    color: ${(p) => p.theme.warning || '#eab308'};
  }
  @media (max-width: 480px) {
    font-size: 28px;
    padding: 10px;
  }
`;

const ReviewTextarea = styled.textarea`
  width: 100%;
  min-height: 80px;
  padding: 10px 12px;
  margin-bottom: 8px;
  background: ${(p) => p.theme.bgCard};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  color: ${(p) => p.theme.text};
  font-size: 14px;
  resize: vertical;
  &:focus {
    outline: none;
    border-color: ${(p) => p.theme.accent};
  }
`;

const BtnSaveReview = styled.button`
  padding: 10px 16px;
  min-height: 44px;
  background: ${(p) => p.theme.accent};
  color: white;
  border: none;
  border-radius: ${(p) => p.theme.radius};
  font-size: 14px;
  cursor: pointer;
  &:hover {
    background: ${(p) => p.theme.accentHover};
  }
  @media (max-width: 480px) {
    width: 100%;
  }
`;

const formatDate = (s) => s ? new Date(s).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }) : '—';

const AdminReports = () => {
  const { theme } = useTheme();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState(null);
  const [exportingId, setExportingId] = useState(null);
  const [commentDraft, setCommentDraft] = useState({});
  const [savingTaskId, setSavingTaskId] = useState(null);

  const reportsByUser = useMemo(() => {
    const by = {};
    reports.forEach((r) => {
      const key = r.userId;
      if (!by[key]) by[key] = { userId: key, userName: r.userName, items: [] };
      by[key].items.push(r);
    });
    return Object.values(by);
  }, [reports]);

  const saveTaskReview = async (taskId, adminRating, adminComment) => {
    setSavingTaskId(taskId);
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ adminRating: adminRating || undefined, adminComment: adminComment || '' }),
      });
      const res = await fetch('/api/reports', { credentials: 'include' });
      if (res.ok) setReports(await res.json());
      setCommentDraft((prev) => ({ ...prev, [taskId]: undefined }));
    } finally {
      setSavingTaskId(null);
    }
  };

  const downloadImage = async (url, filename) => {
    try {
      const res = await fetch(url, { credentials: 'include' });
      const blob = await res.blob();
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = u;
      a.download = filename || 'image';
      a.click();
      URL.revokeObjectURL(u);
    } catch (e) {
      window.open(url, '_blank');
    }
  };

  useEffect(() => {
    (async () => {
      const res = await fetch('/api/reports', { credentials: 'include' });
      if (res.ok) setReports(await res.json());
      setLoading(false);
    })();
  }, []);

  const handleExportWord = async (reportId) => {
    setExportingId(reportId);
    try {
      const res = await fetch(`/api/reports/${reportId}/export`, { credentials: 'include' });
      if (!res.ok) throw new Error(res.statusText);
      const blob = await res.blob();
      const name = res.headers.get('Content-Disposition')?.match(/filename="?([^";]+)"?/)?.[1] || `report_${reportId}.docx`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Export error', e);
    } finally {
      setExportingId(null);
    }
  };

  if (loading) return <PageTitle>Загрузка...</PageTitle>;

  return (
    <>
      <PageTitle>Отчёты о работе</PageTitle>
      {reports.length === 0 && <p style={{ color: theme?.textMuted }}>Отчётов пока нет.</p>}
      {reportsByUser.map(({ userId, userName, items }) => (
        <UserSection key={userId}>
          <UserSectionTitle>{userName}</UserSectionTitle>
          {items.map((r) => (
            <Card key={r.id}>
              <CardTitle>
                {r.taskTitle}
                <Status status={r.status}>{r.statusLabel}</Status>
              </CardTitle>
              <Meta>{formatDate(r.createdAt)}</Meta>
              <Text><strong>Что сделано:</strong><br />{r.reportText}</Text>
              {r.comment && <Text><strong>Комментарий:</strong><br />{r.comment}</Text>}
              {r.screenshots && r.screenshots.length > 0 && (
                <Screenshots>
                  {r.screenshots.map((s) => (
                    <Img
                      key={s.id}
                      src={s.url}
                      alt={s.originalFilename}
                      title="Нажмите для увеличения"
                      onClick={() => setLightbox({ url: s.url, name: s.originalFilename })}
                    />
                  ))}
                </Screenshots>
              )}
              <ReviewBlock>
                <ReviewLabel>Оценка по задаче (только для администратора)</ReviewLabel>
                <StarRow>
                  {[1, 2, 3].map((star) => (
                    <StarBtn
                      key={star}
                      type="button"
                      $active={r.adminRating === star}
                      onClick={() => saveTaskReview(r.taskId, star, commentDraft[r.taskId] ?? r.adminComment)}
                      title={`${star} ${star === 1 ? 'звезда' : 'звезды'}`}
                    >
                      ★
                    </StarBtn>
                  ))}
                </StarRow>
                <ReviewTextarea
                  placeholder="Комментарий проверки: что так или не так..."
                  value={commentDraft[r.taskId] !== undefined ? commentDraft[r.taskId] : (r.adminComment || '')}
                  onChange={(e) => setCommentDraft((prev) => ({ ...prev, [r.taskId]: e.target.value }))}
                />
                <BtnSaveReview
                  type="button"
                  disabled={savingTaskId === r.taskId}
                  onClick={() => saveTaskReview(r.taskId, r.adminRating, commentDraft[r.taskId] ?? r.adminComment)}
                >
                  {savingTaskId === r.taskId ? 'Сохранение...' : 'Сохранить оценку и комментарий'}
                </BtnSaveReview>
              </ReviewBlock>
              <BtnExport
                as="button"
                type="button"
                onClick={() => handleExportWord(r.id)}
                disabled={exportingId === r.id}
                style={{ marginTop: 12 }}
              >
                <FiDownload size={16} />
                {exportingId === r.id ? 'Выгрузка...' : 'Выгрузить в Word'}
              </BtnExport>
            </Card>
          ))}
        </UserSection>
      ))}

      {lightbox && (
        <LightboxOverlay onClick={() => setLightbox(null)}>
          <LightboxToolbar>
            <span>{lightbox.name}</span>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              style={{ background: 'none', border: 'none', color: theme?.text || '#e8e8e8', cursor: 'pointer', padding: 8 }}
              aria-label="Закрыть"
            >
              <FiX size={24} />
            </button>
          </LightboxToolbar>
          <div onClick={(e) => e.stopPropagation()}>
            <LightboxImg src={lightbox.url} alt={lightbox.name} />
            <LightboxDownload as="button" type="button" onClick={() => downloadImage(lightbox.url, lightbox.name)}>
              <FiDownload size={18} />
              Скачать изображение
            </LightboxDownload>
          </div>
        </LightboxOverlay>
      )}
    </>
  );
};

export default AdminReports;
