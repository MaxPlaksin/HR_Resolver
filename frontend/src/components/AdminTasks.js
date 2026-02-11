import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { theme } from '../theme';

const PageTitle = styled.h2`
  color: ${theme.text};
  margin-bottom: 20px;
  font-size: 20px;
`;

const Btn = styled.button`
  padding: 10px 18px;
  background: ${theme.accent};
  color: white;
  border: none;
  border-radius: ${theme.radius};
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 20px;
  &:hover {
    background: ${theme.accentHover};
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  background: ${theme.bgCard};
  border-radius: ${theme.radius};
  overflow: hidden;
  border: 1px solid ${theme.border};
`;

const Th = styled.th`
  text-align: left;
  padding: 12px 16px;
  background: ${theme.bg};
  color: ${theme.textMuted};
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
`;

const Td = styled.td`
  padding: 12px 16px;
  border-top: 1px solid ${theme.border};
  color: ${theme.text};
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
  padding: 20px;
  overflow: auto;
`;

const Modal = styled.div`
  background: ${theme.bgCard};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  padding: 24px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow: auto;
`;

const ModalTitle = styled.h3`
  margin-bottom: 20px;
  color: ${theme.text};
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 12px;
  margin-bottom: 12px;
  background: ${theme.bg};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  color: ${theme.text};
  font-size: 14px;
  &:focus {
    outline: none;
    border-color: ${theme.accent};
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 10px 12px;
  margin-bottom: 12px;
  background: ${theme.bg};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  color: ${theme.text};
  font-size: 14px;
  min-height: 80px;
  resize: vertical;
  &:focus {
    outline: none;
    border-color: ${theme.accent};
  }
`;

const Label = styled.label`
  display: block;
  margin-bottom: 4px;
  color: ${theme.textMuted};
  font-size: 13px;
`;

const Row = styled.div`
  margin-bottom: 12px;
`;

const Select = styled.select`
  width: 100%;
  padding: 10px 12px;
  background: ${theme.bg};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  color: ${theme.text};
  font-size: 14px;
`;

const Buttons = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 20px;
`;

const BtnSecondary = styled.button`
  padding: 10px 18px;
  background: transparent;
  border: 1px solid ${theme.border};
  color: ${theme.textMuted};
  border-radius: ${theme.radius};
  font-size: 14px;
  &:hover {
    color: ${theme.text};
  }
`;

const formatDate = (s) => s ? new Date(s).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' }) : '—';

const AdminTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', assigneeId: '', setDate: '', dueDate: '' });

  const loadTasks = async () => {
    const res = await fetch('/api/tasks', { credentials: 'include' });
    if (res.ok) setTasks(await res.json());
  };
  const loadUsers = async () => {
    const res = await fetch('/api/users', { credentials: 'include' });
    if (res.ok) setUsers(await res.json());
  };

  useEffect(() => {
    (async () => {
      await loadUsers();
      await loadTasks();
      setLoading(false);
    })();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const assigneeId = form.assigneeId ? parseInt(form.assigneeId, 10) : null;
    if (!assigneeId) return;
    const setDate = form.setDate ? new Date(form.setDate).toISOString() : new Date().toISOString();
    const dueDate = form.dueDate ? new Date(form.dueDate).toISOString() : new Date().toISOString();
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ title: form.title, description: form.description, assigneeId, setDate, dueDate }),
    });
    if (res.ok) {
      setModal(false);
      setForm({ title: '', description: '', assigneeId: '', setDate: '', dueDate: '' });
      loadTasks();
    }
  };

  if (loading) return <PageTitle>Загрузка...</PageTitle>;

  return (
    <>
      <PageTitle>Задачи</PageTitle>
      <Btn onClick={() => setModal(true)}>+ Новая задача</Btn>
      <Table>
        <thead>
          <tr>
            <Th>Название</Th>
            <Th>Исполнитель</Th>
            <Th>Дата постановки</Th>
            <Th>Срок</Th>
            <Th>Отчётов</Th>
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
            </tr>
          ))}
        </tbody>
      </Table>

      {modal && (
        <ModalOverlay onClick={() => setModal(false)}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>Новая задача</ModalTitle>
            <form onSubmit={handleCreate}>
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
                <Btn type="submit">Создать</Btn>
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
