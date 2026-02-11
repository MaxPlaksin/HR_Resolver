import React, { useState } from 'react';
import styled from 'styled-components';
import { apiUrl } from '../utils/api';

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 16px;
  padding-top: max(16px, env(safe-area-inset-top));
  padding-bottom: max(16px, env(safe-area-inset-bottom));
  overflow: auto;
  -webkit-overflow-scrolling: touch;
`;

const Modal = styled.div`
  background: ${(p) => p.theme.bgCard};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  padding: 24px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow: auto;
  margin: auto;
  @media (max-width: 480px) {
    padding: 16px;
    max-height: 85vh;
  }
`;

const ModalTitle = styled.h3`
  margin-bottom: 20px;
  color: ${(p) => p.theme.text};
`;

const Label = styled.label`
  display: block;
  margin-bottom: 4px;
  color: ${(p) => p.theme.textMuted};
  font-size: 13px;
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 12px;
  margin-bottom: 12px;
  min-height: 100px;
  background: ${(p) => p.theme.bg};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  color: ${(p) => p.theme.text};
  font-size: 16px;
  resize: vertical;
  &:focus {
    outline: none;
    border-color: ${(p) => p.theme.accent};
  }
  @media (max-width: 480px) {
    min-height: 120px;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 12px;
  min-height: 48px;
  margin-bottom: 12px;
  background: ${(p) => p.theme.bg};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  color: ${(p) => p.theme.text};
  font-size: 16px;
`;

const Row = styled.div`
  margin-bottom: 12px;
`;

const FileHint = styled.div`
  font-size: 12px;
  color: ${(p) => p.theme.textMuted};
  margin-top: 4px;
`;

const Buttons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
  @media (max-width: 480px) {
    flex-direction: column;
  }
`;

const Btn = styled.button`
  padding: 12px 18px;
  min-height: 44px;
  background: ${(p) => p.theme.accent};
  color: white;
  border: none;
  border-radius: ${(p) => p.theme.radius};
  font-size: 14px;
  font-weight: 500;
  &:hover {
    background: ${(p) => p.theme.accentHover};
  }
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
  @media (max-width: 480px) {
    flex: 1;
  }
`;

const BtnSecondary = styled.button`
  padding: 12px 18px;
  min-height: 44px;
  background: transparent;
  border: 1px solid ${(p) => p.theme.border};
  color: ${(p) => p.theme.textMuted};
  border-radius: ${(p) => p.theme.radius};
  font-size: 14px;
  &:hover {
    color: ${(p) => p.theme.text};
  }
  @media (max-width: 480px) {
    flex: 1;
  }
`;

const Error = styled.div`
  color: ${(p) => p.theme.danger};
  font-size: 13px;
  margin-bottom: 8px;
`;

const ReportForm = ({ taskId, onClose, onSubmitted }) => {
  const [reportText, setReportText] = useState('');
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState('in_progress');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const doSubmit = async () => {
    setError('');
    setLoading(true);
    const formData = new FormData();
    formData.append('reportText', reportText);
    formData.append('comment', comment);
    formData.append('status', status);
    files.forEach((f) => formData.append('screenshots', f));
    try {
      const res = await fetch(apiUrl(`/api/tasks/${taskId}/reports`), {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          onSubmitted();
        }, 1500);
      } else {
        setError(data.error || 'Ошибка отправки');
      }
    } catch {
      setError('Ошибка соединения');
    } finally {
      setLoading(false);
      setConfirming(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!reportText.trim()) {
      setError('Опишите, что сделано');
      return;
    }
    if (!files.length) {
      setError('Прикрепите хотя бы один скриншот (png, jpg, jpeg, gif, webp)');
      return;
    }
    setConfirming(true);
  };

  if (success) {
    return (
      <ModalOverlay onClick={onClose}>
        <Modal onClick={(e) => e.stopPropagation()}>
          <ModalTitle>Отчёт о работе</ModalTitle>
          <div style={{ padding: '20px 0', color: 'var(--success, #22c55e)', fontSize: 18, fontWeight: 500 }}>
            Отчёт отправлен.
          </div>
          <p style={{ color: 'var(--textMuted)', fontSize: 14 }}>Окно закроется через момент. Вы можете посмотреть свои отчёты ниже в разделе «Мои отчёты».</p>
        </Modal>
      </ModalOverlay>
    );
  }

  if (confirming) {
    return (
      <ModalOverlay onClick={() => setConfirming(false)}>
        <Modal onClick={(e) => e.stopPropagation()}>
          <ModalTitle>Подтверждение</ModalTitle>
          <p style={{ marginBottom: 20, color: 'var(--text)' }}>Отправить отчёт? После отправки вы сможете увидеть его в разделе «Мои отчёты».</p>
          <Buttons>
            <Btn type="button" onClick={doSubmit} disabled={loading}>{loading ? 'Отправка...' : 'Подтвердить'}</Btn>
            <BtnSecondary type="button" onClick={() => setConfirming(false)} disabled={loading}>Отмена</BtnSecondary>
          </Buttons>
        </Modal>
      </ModalOverlay>
    );
  }

  return (
    <ModalOverlay onClick={onClose}>
      <Modal onClick={(e) => e.stopPropagation()}>
        <ModalTitle>Отчёт о работе</ModalTitle>
        {error && <Error>{error}</Error>}
        <form onSubmit={handleSubmit}>
          <Row>
            <Label>Что сделано *</Label>
            <Textarea value={reportText} onChange={(e) => setReportText(e.target.value)} required placeholder="Опишите выполненную работу" />
          </Row>
          <Row>
            <Label>Комментарий</Label>
            <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Дополнительно" />
          </Row>
          <Row>
            <Label>Статус</Label>
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="in_progress">В процессе</option>
              <option value="completed">Выполнил</option>
              <option value="not_completed">Не выполнил</option>
            </Select>
          </Row>
          <Row>
            <Label>Скриншоты * (обязательно)</Label>
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
              style={{ minHeight: 44, padding: 8 }}
            />
            <FileHint>Можно выбрать несколько файлов. Форматы: png, jpg, jpeg, gif, webp</FileHint>
          </Row>
          <Buttons>
            <Btn type="submit" disabled={loading}>{loading ? 'Отправка...' : 'Отправить'}</Btn>
            <BtnSecondary type="button" onClick={onClose}>Отмена</BtnSecondary>
          </Buttons>
        </form>
      </Modal>
    </ModalOverlay>
  );
};

export default ReportForm;
