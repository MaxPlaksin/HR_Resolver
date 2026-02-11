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
`;

const Modal = styled.div`
  background: ${theme.bgCard};
  border: 1px solid ${theme.border};
  border-radius: ${theme.radius};
  padding: 24px;
  width: 100%;
  max-width: 400px;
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

const Label = styled.label`
  display: block;
  margin-bottom: 4px;
  color: ${theme.textMuted};
  font-size: 13px;
`;

const Row = styled.div`
  margin-bottom: 12px;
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

const Error = styled.div`
  color: ${theme.danger};
  font-size: 13px;
  margin-bottom: 8px;
`;

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', password: '', fullName: '' });
  const [error, setError] = useState('');

  const load = async () => {
    const res = await fetch('/api/users', { credentials: 'include' });
    if (res.ok) setUsers(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        username: form.username,
        email: form.email,
        password: form.password,
        fullName: form.fullName,
        role: 'user',
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setModal(false);
      setForm({ username: '', email: '', password: '', fullName: '' });
      load();
    } else {
      setError(data.error || 'Ошибка');
    }
  };

  if (loading) return <PageTitle>Загрузка...</PageTitle>;

  return (
    <>
      <PageTitle>Пользователи</PageTitle>
      <Btn onClick={() => setModal(true)}>+ Добавить пользователя</Btn>
      <Table>
        <thead>
          <tr>
            <Th>Имя</Th>
            <Th>Логин</Th>
            <Th>Email</Th>
            <Th>Роль</Th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <Td>{u.fullName}</Td>
              <Td>{u.username}</Td>
              <Td>{u.email}</Td>
              <Td>{u.role}</Td>
            </tr>
          ))}
        </tbody>
      </Table>

      {modal && (
        <ModalOverlay onClick={() => setModal(false)}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>Новый пользователь</ModalTitle>
            {error && <Error>{error}</Error>}
            <form onSubmit={handleCreate}>
              <Row>
                <Label>Полное имя</Label>
                <Input value={form.fullName} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} required placeholder="Иванов И. И." />
              </Row>
              <Row>
                <Label>Логин</Label>
                <Input value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))} required placeholder="ivanov" />
              </Row>
              <Row>
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required placeholder="ivanov@example.com" />
              </Row>
              <Row>
                <Label>Пароль (не менее 8 символов)</Label>
                <Input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required minLength={8} />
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

export default AdminUsers;
