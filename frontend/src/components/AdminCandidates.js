import React, { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { useTheme } from '../ThemeContext';
import { apiUrl } from '../utils/api';
import { FiDownload } from 'react-icons/fi';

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
  text-align: center;
  padding: 12px 16px;
  background: ${(p) => p.theme.bg};
  color: ${(p) => p.theme.textMuted};
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
`;

const Td = styled.td`
  text-align: center;
  padding: 12px 16px;
  border-top: 1px solid ${(p) => p.theme.border};
  color: ${(p) => p.theme.text};
  font-size: 14px;
  vertical-align: middle;
`;

const ActionGroup = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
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

const btnActionSize = '44px';
const btnActionMinWidth = '200px';

const BtnProbation = styled.button`
  padding: 10px 16px;
  min-height: ${btnActionSize};
  min-width: ${btnActionMinWidth};
  height: ${btnActionSize};
  font-size: 13px;
  border-radius: ${(p) => p.theme.radius};
  cursor: pointer;
  border: 1px solid ${(p) => (p.$passed ? p.theme.success : p.theme.border)};
  background: ${(p) => (p.$passed ? 'transparent' : (p.theme.success || '#22c55e'))};
  color: ${(p) => (p.$passed ? p.theme.success : 'white')};
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  &:hover {
    opacity: 0.9;
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const BtnDelete = styled.button`
  padding: 10px 16px;
  min-height: ${btnActionSize};
  min-width: ${btnActionMinWidth};
  height: ${btnActionSize};
  font-size: 13px;
  border-radius: ${(p) => p.theme.radius};
  cursor: pointer;
  border: 1px solid ${(p) => p.theme.danger};
  background: transparent;
  color: ${(p) => p.theme.danger};
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  &:hover {
    background: ${(p) => p.theme.danger};
    color: white;
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  @media (max-width: 768px) {
    margin-top: 4px;
  }
`;

const CellActions = styled.td`
  text-align: center;
  padding: 12px 16px;
  border-top: 1px solid ${(p) => p.theme.border};
  color: ${(p) => p.theme.text};
  font-size: 14px;
  vertical-align: middle;
`;

const BtnSecondary = styled.button`
  padding: 10px 16px;
  min-height: 44px;
  font-size: 14px;
  border-radius: ${(p) => p.theme.radius};
  cursor: pointer;
  border: 1px solid ${(p) => p.theme.border};
  background: transparent;
  color: ${(p) => p.theme.text};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  &:hover {
    border-color: ${(p) => p.theme.accent};
    color: ${(p) => p.theme.accent};
  }
`;

const ModalButtons = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const BtnNotPassed = styled.button`
  padding: 10px 16px;
  min-height: ${btnActionSize};
  min-width: ${btnActionMinWidth};
  height: ${btnActionSize};
  font-size: 13px;
  border-radius: ${(p) => p.theme.radius};
  cursor: pointer;
  border: 1px solid ${(p) => p.theme.danger};
  background: transparent;
  color: ${(p) => p.theme.danger};
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  &:hover {
    background: ${(p) => p.theme.danger};
    color: white;
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const SectionTitle = styled.h3`
  color: ${(p) => p.theme.text};
  font-size: 16px;
  margin: 24px 0 12px;
  &:first-of-type {
    margin-top: 0;
  }
`;

const BtnExport = styled.button`
  padding: 10px 16px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: ${(p) => p.theme.accent};
  color: white;
  border: none;
  border-radius: ${(p) => p.theme.radius};
  font-size: 14px;
  cursor: pointer;
  margin-bottom: 16px;
  &:hover {
    opacity: 0.9;
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const BtnReport = styled.button`
  padding: 10px 16px;
  min-height: ${btnActionSize};
  min-width: ${btnActionMinWidth};
  height: ${btnActionSize};
  font-size: 13px;
  border-radius: ${(p) => p.theme.radius};
  cursor: pointer;
  border: 1px solid ${(p) => p.theme.accent};
  background: transparent;
  color: ${(p) => p.theme.accent};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-sizing: border-box;
  &:hover {
    background: ${(p) => p.theme.accent};
    color: white;
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 16px;
`;

const Modal = styled.div`
  background: ${(p) => p.theme.bgCard};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  padding: 24px;
  width: 100%;
  max-width: 480px;
`;

const ModalTitle = styled.h3`
  margin-bottom: 16px;
  color: ${(p) => p.theme.text};
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 12px;
  min-height: 100px;
  margin-bottom: 16px;
  background: ${(p) => p.theme.bg};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  color: ${(p) => p.theme.text};
  font-size: 14px;
  resize: vertical;
`;

const AdminCandidates = () => {
  const { theme } = useTheme();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [notPassedModal, setNotPassedModal] = useState(null);
  const [notPassedComment, setNotPassedComment] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportingId, setExportingId] = useState(null);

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

  const openNotPassedModal = (u) => setNotPassedModal(u);
  const closeNotPassedModal = () => {
    setNotPassedModal(null);
    setNotPassedComment('');
  };

  const submitNotPassed = async () => {
    if (!notPassedModal) return;
    setUpdatingId(notPassedModal.userId);
    try {
      const res = await fetch(apiUrl(`/api/users/${notPassedModal.userId}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ probationPassed: false, probationComment: notPassedComment.trim() || 'Не прошёл испытательный срок.' }),
      });
      if (res.ok) {
        closeNotPassedModal();
        load();
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportNotPassed = async () => {
    setExporting(true);
    try {
      const res = await fetch(apiUrl('/api/candidates/not-passed/export'), { credentials: 'include' });
      if (!res.ok) throw new Error(res.statusText);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'candidates_not_passed.docx';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
    } finally {
      setExporting(false);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return '—';
    try {
      const d = new Date(iso.slice(0, 10));
      return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
      return '—';
    }
  };

  const handleExportOne = async (userId, fullName) => {
    setExportingId(userId);
    try {
      const res = await fetch(apiUrl(`/api/candidates/${userId}/export`), { credentials: 'include' });
      if (!res.ok) throw new Error(res.statusText);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `candidate_${(fullName || userId).replace(/[^\w\s-]/g, '')}.docx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
    } finally {
      setExportingId(null);
    }
  };

  const pending = useMemo(() => list.filter((u) => !u.probationPassed && !u.probationFailedAt), [list]);
  const passed = useMemo(() => list.filter((u) => u.probationPassed), [list]);
  const notPassed = useMemo(() => list.filter((u) => u.probationFailedAt), [list]);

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

  const renderTable = (items, section) => (
    <TableWrap>
      <Table>
        <thead>
          <tr>
            <Th>Имя</Th>
            <Th>Логин</Th>
            <Th>Сумма баллов</Th>
            <Th>Оценённых</Th>
            <Th>Всего</Th>
            <Th>Дата приёма</Th>
            <Th>Окончание срока</Th>
            <Th>Испытательный срок</Th>
            <Th>Действия</Th>
          </tr>
        </thead>
        <tbody>
          {items.map((u) => (
            <tr key={u.userId}>
              <Td>{u.fullName}</Td>
              <Td>{u.username}</Td>
              <Td><Stars>{u.totalStars}</Stars> баллов</Td>
              <Td>{u.tasksRatedCount}</Td>
              <Td>{u.tasksTotalCount}</Td>
              <Td>{formatDate(u.employmentStartDate)}</Td>
              <Td>{formatDate(u.probationEndDate)}</Td>
              <Td>
                <ActionGroup>
                  {section === 'pending' && (
                    <>
                      <BtnProbation
                        type="button"
                        $passed={false}
                        disabled={updatingId === u.userId}
                        onClick={() => setProbationPassed(u.userId, true)}
                      >
                        {updatingId === u.userId ? '...' : 'Отметить как прошедшего'}
                      </BtnProbation>
                      <BtnNotPassed
                        type="button"
                        disabled={updatingId === u.userId}
                        onClick={() => openNotPassedModal(u)}
                      >
                        {updatingId === u.userId ? '...' : 'Не прошёл'}
                      </BtnNotPassed>
                    </>
                  )}
                  {section === 'passed' && (
                    <>
                      <Badge $passed>Прошёл</Badge>
                      <BtnProbation
                        type="button"
                        $passed
                        disabled={updatingId === u.userId}
                        onClick={() => setProbationPassed(u.userId, false)}
                      >
                        {updatingId === u.userId ? '...' : 'Снять отметку'}
                      </BtnProbation>
                    </>
                  )}
                  {section === 'notPassed' && (
                    <span style={{ color: theme?.textMuted }}>Не прошёл</span>
                  )}
                </ActionGroup>
              </Td>
              <CellActions>
                <ActionGroup>
                  <BtnReport
                    type="button"
                    disabled={exportingId === u.userId}
                    onClick={() => handleExportOne(u.userId, u.fullName)}
                  >
                    <FiDownload size={14} />
                    {exportingId === u.userId ? '...' : 'Отчёт'}
                  </BtnReport>
                  <BtnDelete
                    type="button"
                    disabled={deletingId === u.userId}
                    onClick={() => handleDelete(u.userId, u.fullName)}
                  >
                    {deletingId === u.userId ? '...' : 'Удалить'}
                  </BtnDelete>
                </ActionGroup>
              </CellActions>
            </tr>
          ))}
        </tbody>
      </Table>
    </TableWrap>
  );

  if (loading) return <PageTitle>Загрузка...</PageTitle>;

  return (
    <>
      <PageTitle>Кандидаты</PageTitle>
      <Intro>
        Список пользователей по сумме баллов за проверенные задачи: в начале — с наименьшим баллом.
        Отметьте, кто прошёл испытательный срок или не прошёл.
      </Intro>
      {list.length === 0 ? (
        <p style={{ color: theme?.textMuted }}>Нет пользователей с ролью «Пользователь» или оценки ещё не выставлялись.</p>
      ) : (
        <>
          {pending.length > 0 && (
            <>
              <SectionTitle>Ещё проходят испытательный срок</SectionTitle>
              {renderTable(pending, 'pending')}
            </>
          )}
          {passed.length > 0 && (
            <>
              <SectionTitle>Прошёл испытательный срок</SectionTitle>
              {renderTable(passed, 'passed')}
            </>
          )}
          {notPassed.length > 0 && (
            <>
              <SectionTitle>Не прошёл испытательный срок</SectionTitle>
              <BtnExport type="button" disabled={exporting} onClick={handleExportNotPassed}>
                <FiDownload size={16} />
                {exporting ? 'Формирование...' : 'Сформировать отчёт в Word (все)'}
              </BtnExport>
              {renderTable(notPassed, 'notPassed')}
            </>
          )}
        </>
      )}

      {notPassedModal && (
        <ModalOverlay onClick={closeNotPassedModal}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>Не прошёл испытательный срок: {notPassedModal.fullName}</ModalTitle>
            <p style={{ marginBottom: 12, fontSize: 14, color: theme?.textMuted }}>
              Укажите подробный комментарий проверяющего (почему кандидат не прошёл):
            </p>
            <Textarea
              placeholder="Причина: что не выполнено, замечания по задачам..."
              value={notPassedComment}
              onChange={(e) => setNotPassedComment(e.target.value)}
            />
            <ModalButtons>
              <BtnProbation type="button" $passed={false} onClick={submitNotPassed} disabled={updatingId === notPassedModal.userId}>
                {updatingId === notPassedModal.userId ? 'Сохранение...' : 'Сохранить'}
              </BtnProbation>
              <BtnSecondary type="button" onClick={closeNotPassedModal}>Отмена</BtnSecondary>
            </ModalButtons>
          </Modal>
        </ModalOverlay>
      )}
    </>
  );
};

export default AdminCandidates;
