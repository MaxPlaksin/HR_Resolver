import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { apiUrl } from '../utils/api';

const PageTitle = styled.h2`
  color: ${(p) => p.theme.text};
  margin-bottom: 20px;
  font-size: 20px;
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
  margin-bottom: 20px;
  &:hover {
    background: ${(p) => p.theme.accentHover};
  }
  @media (max-width: 480px) {
    width: 100%;
  }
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
  min-width: 480px;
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
  text-transform: ${(p) => (p.$normalCase ? 'none' : 'uppercase')};
`;

const Td = styled.td`
  padding: 12px 16px;
  border-top: 1px solid ${(p) => p.theme.border};
  color: ${(p) => p.theme.text};
  font-size: 14px;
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
  }
`;

const ModalTitle = styled.h3`
  margin-bottom: 20px;
  color: ${(p) => p.theme.text};
`;

const Input = styled.input`
  width: 100%;
  padding: 12px;
  min-height: 48px;
  margin-bottom: 12px;
  background: ${(p) => p.theme.bg};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  color: ${(p) => p.theme.text};
  font-size: 16px;
  &:focus {
    outline: none;
    border-color: ${(p) => p.theme.accent};
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 12px;
  margin-bottom: 12px;
  min-height: 80px;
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
`;

const Label = styled.label`
  display: block;
  margin-bottom: 4px;
  color: ${(p) => p.theme.textMuted};
  font-size: 13px;
`;

const Row = styled.div`
  margin-bottom: 12px;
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

const Buttons = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
  & > button {
    margin-bottom: 0;
  }
  @media (max-width: 480px) {
    flex-direction: column;
  }
`;

const BtnSecondary = styled.button`
  padding: 12px 18px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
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

const formatDate = (s) => s ? new Date(s).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }) : '—';

const BtnEdit = styled.button`
  padding: 6px 12px;
  min-height: 36px;
  font-size: 13px;
  border-radius: ${(p) => p.theme.radius};
  cursor: pointer;
  border: 1px solid ${(p) => p.theme.border};
  background: transparent;
  color: ${(p) => p.theme.text};
  margin-right: 8px;
  &:hover {
    border-color: ${(p) => p.theme.accent};
    color: ${(p) => p.theme.accent};
  }
`;

const BtnDelete = styled.button`
  padding: 6px 12px;
  min-height: 36px;
  font-size: 13px;
  border-radius: ${(p) => p.theme.radius};
  cursor: pointer;
  border: 1px solid ${(p) => p.theme.danger};
  background: transparent;
  color: ${(p) => p.theme.danger};
  &:hover {
    background: ${(p) => p.theme.danger};
    color: white;
  }
`;

const AdminTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', assigneeId: '', setDate: '', dueDate: '' });

  const loadTasks = async () => {
    const res = await fetch(apiUrl('/api/tasks'), { credentials: 'include' });
    if (res.ok) setTasks(await res.json());
  };
  const loadUsers = async () => {
    const res = await fetch(apiUrl('/api/users'), { credentials: 'include' });
    if (res.ok) setUsers(await res.json());
  };

  useEffect(() => {
    (async () => {
      await loadUsers();
      await loadTasks();
      setLoading(false);
    })();
  }, []);

  const openCreate = () => {
    setEditId(null);
    setForm({ title: '', description: '', assigneeId: '', setDate: '', dueDate: '' });
    setModal(true);
  };

  const openEdit = (t) => {
    setEditId(t.id);
    const setDate = t.setDate ? t.setDate.slice(0, 16) : '';
    const dueDate = t.dueDate ? t.dueDate.slice(0, 16) : '';
    setForm({
      title: t.title || '',
      description: t.description || '',
      assigneeId: String(t.assigneeId || ''),
      setDate: setDate,
      dueDate: dueDate,
    });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const assigneeId = form.assigneeId ? parseInt(form.assigneeId, 10) : null;
    if (!assigneeId) return;
    const setDate = form.setDate ? new Date(form.setDate).toISOString() : new Date().toISOString();
    const dueDate = form.dueDate ? new Date(form.dueDate).toISOString() : new Date().toISOString();
    const payload = { title: form.title, description: form.description, assigneeId, setDate, dueDate };
    const url = editId ? apiUrl(`/api/tasks/${editId}`) : apiUrl('/api/tasks');
    const method = editId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setModal(false);
      setEditId(null);
      setForm({ title: '', description: '', assigneeId: '', setDate: '', dueDate: '' });
      loadTasks();
    }
  };

  const handleDeleteTask = async (taskId, title) => {
    if (!window.confirm(`Удалить задачу «${title}»? Отчёты и скриншоты будут удалены.`)) return;
    const res = await fetch(apiUrl(`/api/tasks/${taskId}`), { method: 'DELETE', credentials: 'include' });
    if (res.ok) loadTasks();
  };

  if (loading) return <PageTitle>Загрузка...</PageTitle>;

  return (
    <>
      <PageTitle>Задачи</PageTitle>
      <Btn onClick={openCreate}>+ Новая задача</Btn>
      <TableWrap>
        <Table>
          <thead>
            <tr>
              <Th>Название</Th>
              <Th>Исполнитель</Th>
              <Th>Дата постановки</Th>
              <Th>Срок</Th>
              <Th>Отчётов</Th>
              <Th>Действия</Th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id}>
                <Td>{t.title}</Td>
                <Td>{t.assigneeName}</Td>
                <Td>{formatDate(t.setDate)}</Td>
                <Td>{formatDate(t.dueDate)}</Td>
                <Td>{t.reportsCount || 0}</Td>
                <Td>
                  <BtnEdit type="button" onClick={() => openEdit(t)}>Редактировать</BtnEdit>
                  <BtnDelete type="button" onClick={() => handleDeleteTask(t.id, t.title)}>Удалить</BtnDelete>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </TableWrap>

      {modal && (
        <ModalOverlay onClick={() => setModal(false)}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>{editId ? 'Редактировать задачу' : 'Новая задача'}</ModalTitle>
            <form onSubmit={handleSubmit}>
              <Row>
                <Label>Название</Label>
                <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required placeholder="Текст задачи" />
              </Row>
              <Row>
                <Label>Описание</Label>
                <Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} required placeholder="Подробное описание" />
              </Row>
              <Row>
                <Label>Исполнитель</Label>
                <Select value={form.assigneeId} onChange={(e) => setForm((f) => ({ ...f, assigneeId: e.target.value }))} required>
                  <option value="">Выберите пользователя</option>
                  {users.filter((u) => u.role === 'user').map((u) => (
                    <option key={u.id} value={u.id}>{u.fullName}</option>
                  ))}
                </Select>
              </Row>
              <Row>
                <Label>Дата постановки</Label>
                <Input type="datetime-local" value={form.setDate} onChange={(e) => setForm((f) => ({ ...f, setDate: e.target.value }))} />
              </Row>
              <Row>
                <Label>Срок выполнения</Label>
                <Input type="datetime-local" value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} required />
              </Row>
              <Buttons>
                <Btn type="submit">{editId ? 'Сохранить' : 'Создать'}</Btn>
                <BtnSecondary type="button" onClick={() => setModal(false)}>Отмена</BtnSecondary>
              </Buttons>
            </form>
          </Modal>
        </ModalOverlay>
      )}
    </>
  );
};

export default AdminTasks;
