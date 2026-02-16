import React, { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { useTheme } from '../ThemeContext';
import { log } from '../utils/logger';
import { apiUrl } from '../utils/api';
import { FiTrash2, FiRotateCcw, FiDownload } from 'react-icons/fi';

const PageTitle = styled.h2`
  color: ${(p) => p.theme.text};
  margin-bottom: 20px;
  font-size: 20px;
`;

const SectionTitle = styled.h3`
  color: ${(p) => p.theme.text};
  font-size: 16px;
  font-weight: 600;
  margin: 24px 0 12px;
  &:first-of-type {
    margin-top: 0;
  }
`;

const Btn = styled.button`
  padding: 10px 18px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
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
`;

const SearchInput = styled.input`
  width: 100%;
  max-width: 320px;
  padding: 10px 14px;
  margin-bottom: 12px;
  min-height: 44px;
  background: ${(p) => p.theme.bg};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  color: ${(p) => p.theme.text};
  font-size: 14px;
  &:focus {
    outline: none;
    border-color: ${(p) => p.theme.accent};
  }
  &::placeholder {
    color: ${(p) => p.theme.textMuted};
  }
  @media (max-width: 768px) {
    max-width: 100%;
  }
`;

const TableWrap = styled.div`
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  margin-bottom: 16px;
  border-radius: ${(p) => p.theme.radius};
  border: 1px solid ${(p) => p.theme.border};
`;

const Table = styled.table`
  width: 100%;
  min-width: 520px;
  border-collapse: collapse;
  background: ${(p) => p.theme.bgCard};
  border-radius: ${(p) => p.theme.radius};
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

const BtnDelete = styled.button`
  padding: 6px 12px;
  min-height: 44px;
  background: transparent;
  border: 1px solid ${(p) => p.theme.danger};
  color: ${(p) => p.theme.danger};
  border-radius: ${(p) => p.theme.radius};
  font-size: 13px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-right: 8px;
  &:hover {
    background: ${(p) => p.theme.danger};
    color: white;
  }
  @media (max-width: 768px) {
    margin-bottom: 4px;
  }
`;

const BtnRestore = styled.button`
  padding: 6px 12px;
  min-height: 44px;
  background: transparent;
  border: 1px solid ${(p) => p.theme.success};
  color: ${(p) => p.theme.success};
  border-radius: ${(p) => p.theme.radius};
  font-size: 13px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  &:hover {
    background: ${(p) => p.theme.success};
    color: white;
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
  padding: 20px;
`;

const Modal = styled.div`
  background: ${(p) => p.theme.bgCard};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  padding: 24px;
  width: 100%;
  max-width: 400px;
  max-height: 90vh;
  overflow-y: auto;
  @media (max-width: 480px) {
    padding: 16px;
    margin: 12px;
  }
`;

const ModalTitle = styled.h3`
  margin-bottom: 20px;
  color: ${(p) => p.theme.text};
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 12px;
  margin-bottom: 12px;
  background: ${(p) => p.theme.bg};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  color: ${(p) => p.theme.text};
  font-size: 14px;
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

const ProbationBadge = styled.span`
  margin-left: 8px;
  font-size: 11px;
  color: ${(p) => p.theme.success};
  background: rgba(34, 197, 94, 0.2);
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
`;

const Buttons = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
  & > button {
    margin-bottom: 0;
  }
`;

const BtnSecondary = styled.button`
  padding: 10px 18px;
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
`;

const BtnEdit = styled.button`
  padding: 6px 12px;
  min-height: 44px;
  background: transparent;
  border: 1px solid ${(p) => p.theme.border};
  color: ${(p) => p.theme.textMuted};
  border-radius: ${(p) => p.theme.radius};
  font-size: 13px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  &:hover {
    border-color: ${(p) => p.theme.accent};
    color: ${(p) => p.theme.accent};
  }
  @media (max-width: 768px) {
    margin-bottom: 4px;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 10px 12px;
  margin-bottom: 12px;
  background: ${(p) => p.theme.bg};
  border: 1px solid ${(p) => p.theme.border};
  border-radius: ${(p) => p.theme.radius};
  color: ${(p) => p.theme.text};
  font-size: 14px;
  &:focus {
    outline: none;
    border-color: ${(p) => p.theme.accent};
  }
`;

const Error = styled.div`
  color: ${(p) => p.theme.danger};
  font-size: 13px;
  margin-bottom: 8px;
`;

const AdminUsers = ({ showOnlyTrash = false }) => {
  const { theme } = useTheme();
  const [users, setUsers] = useState([]);
  const [trash, setTrash] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    username: '', email: '', password: '', fullName: '', role: 'user', probationPassed: false,
    employmentStartDate: '', probationEndDate: '', probationDurationMonths: '',
  });
  const [error, setError] = useState('');
  const [exportingNotPassed, setExportingNotPassed] = useState(false);

  const load = async () => {
    if (showOnlyTrash) {
      const resTrash = await fetch(apiUrl('/api/users?deleted=1'), { credentials: 'include' });
      if (resTrash.ok) setTrash(await resTrash.json());
      setLoading(false);
      return;
    }
    const [resActive, resTrash] = await Promise.all([
      fetch(apiUrl('/api/users'), { credentials: 'include' }),
      fetch(apiUrl('/api/users?deleted=1'), { credentials: 'include' }),
    ]);
    if (resActive.ok) setUsers(await resActive.json());
    if (resTrash.ok) setTrash(await resTrash.json());
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const addMonths = (dateStr, months) => {
    if (!dateStr || !months) return '';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return '';
    d.setMonth(d.getMonth() + Number(months));
    return d.toISOString().slice(0, 10);
  };

  const openCreate = () => {
    setEditId(null);
    setForm({
      username: '', email: '', password: '', fullName: '', role: 'user', probationPassed: false,
      employmentStartDate: '', probationEndDate: '', probationDurationMonths: '',
    });
    setError('');
    setModal(true);
  };

  const openEdit = (u) => {
    setEditId(u.id);
    setForm({
      username: u.username || '',
      email: u.email || '',
      password: '',
      fullName: u.fullName || '',
      role: u.role || 'user',
      probationPassed: !!u.probationPassed,
      employmentStartDate: u.employmentStartDate ? u.employmentStartDate.slice(0, 10) : '',
      probationEndDate: u.probationEndDate ? u.probationEndDate.slice(0, 10) : '',
      probationDurationMonths: '',
    });
    setError('');
    setModal(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      username: form.username.trim(),
      password: form.password,
      fullName: form.fullName.trim(),
      role: form.role || 'user',
    };
    const emailTrimmed = form.email.trim();
    if (emailTrimmed) payload.email = emailTrimmed;
    if (form.role === 'user') {
      if (form.employmentStartDate) payload.employmentStartDate = form.employmentStartDate;
      if (form.probationEndDate) payload.probationEndDate = form.probationEndDate;
      if (form.probationDurationMonths) payload.probationDurationMonths = Number(form.probationDurationMonths);
    }
    log.info('createUser: отправка', { ...payload, password: '***' });
    try {
      const res = await fetch(apiUrl('/api/users'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        log.api('POST', '/api/users', { status: res.status, body: data });
        setModal(false);
        setForm({ username: '', email: '', password: '', fullName: '', role: 'user' });
        load();
      } else {
        const msg = data.error || data.message || (res.status === 400 ? 'Неверный запрос. Проверьте поля.' : `Ошибка ${res.status}`);
        log.api('POST', '/api/users', { status: res.status, error: msg, body: data });
        setError(msg);
      }
    } catch (err) {
      log.error('createUser: исключение', err.message || err);
      setError(err.message || 'Ошибка соединения с сервером');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editId) return;
    setError('');
    const payload = {
      username: form.username.trim(),
      fullName: form.fullName.trim(),
      role: form.role || 'user',
      email: form.email.trim() || null,
    };
    if (form.role === 'user') {
      payload.probationPassed = form.probationPassed;
      payload.employmentStartDate = form.employmentStartDate || null;
      payload.probationEndDate = form.probationEndDate || null;
      if (form.probationDurationMonths) payload.probationDurationMonths = Number(form.probationDurationMonths);
    }
    if (form.password) payload.password = form.password;
    try {
      const res = await fetch(apiUrl(`/api/users/${editId}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setModal(false);
        setEditId(null);
        load();
      } else {
        setError(data.error || `Ошибка ${res.status}`);
      }
    } catch (err) {
      setError(err.message || 'Ошибка соединения с сервером');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Переместить пользователя в корзину? Его можно будет восстановить.')) return;
    const res = await fetch(apiUrl(`/api/users/${id}`), { method: 'DELETE', credentials: 'include' });
    if (res.ok) load();
  };

  const handleRestore = async (id) => {
    const res = await fetch(apiUrl(`/api/users/${id}`), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ isActive: true }),
    });
    if (res.ok) load();
  };

  const handleEmptyTrash = async () => {
    if (trash.length === 0) return;
    if (!window.confirm(`Окончательно удалить всех пользователей из корзины (${trash.length})? Восстановить будет невозможно.`)) return;
    try {
      const res = await fetch(apiUrl('/api/users/trash'), { method: 'DELETE', credentials: 'include' });
      if (res.ok) load();
    } catch (e) {
      log.error('emptyTrash', e.message);
    }
  };

  const admins = useMemo(() => users.filter((u) => u.role === 'admin'), [users]);
  const usersList = useMemo(() => users.filter((u) => u.role === 'user'), [users]);
  const notPassedCount = useMemo(() => usersList.filter((u) => u.probationFailedAt).length, [usersList]);

  const handleExportNotPassed = async () => {
    setExportingNotPassed(true);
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
      log.error('exportNotPassed', e.message);
    } finally {
      setExportingNotPassed(false);
    }
  };
  const searchLower = search.trim().toLowerCase();
  const usersFiltered = useMemo(
    () =>
      searchLower
        ? usersList.filter(
            (u) =>
              (u.fullName || '').toLowerCase().includes(searchLower) ||
              (u.username || '').toLowerCase().includes(searchLower) ||
              (u.email || '').toLowerCase().includes(searchLower)
          )
        : usersList,
    [usersList, searchLower]
  );

  if (loading) return <PageTitle>Загрузка...</PageTitle>;

  if (showOnlyTrash) {
    return (
      <>
        <PageTitle>Корзина</PageTitle>
        {trash.length > 0 && (
          <BtnDelete type="button" onClick={handleEmptyTrash} style={{ marginBottom: 16 }}>
            <FiTrash2 size={14} /> Очистить корзину
          </BtnDelete>
        )}
        {trash.length === 0 ? (
          <p style={{ color: theme?.textMuted }}>В корзине никого нет.</p>
        ) : (
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <Th>Имя</Th>
                  <Th>Логин</Th>
                  <Th>Email</Th>
                  <Th>Действия</Th>
                </tr>
              </thead>
              <tbody>
                {trash.map((u) => (
                  <tr key={u.id} style={{ opacity: 0.85 }}>
                    <Td>{u.fullName}{u.role === 'user' && u.probationPassed && <ProbationBadge>Прошёл</ProbationBadge>}</Td>
                    <Td>{u.username}</Td>
                    <Td>{u.email || '—'}</Td>
                    <Td>
                      <BtnRestore type="button" onClick={() => handleRestore(u.id)}><FiRotateCcw size={14} /> Восстановить</BtnRestore>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        )}
      </>
    );
  }

  const isEdit = editId != null;

  return (
    <>
      <PageTitle>Пользователи</PageTitle>
      <Btn onClick={openCreate}>+ Добавить пользователя</Btn>

      <SectionTitle>Администраторы</SectionTitle>
      <TableWrap>
        <Table>
          <thead>
            <tr>
              <Th>Имя</Th>
              <Th>Логин</Th>
              <Th>Email</Th>
              <Th>Действия</Th>
            </tr>
          </thead>
          <tbody>
            {admins.length === 0 ? (
              <tr><Td colSpan={4} style={{ color: theme?.textMuted }}>Нет администраторов</Td></tr>
            ) : (
              admins.map((u) => (
                <tr key={u.id}>
                  <Td>{u.fullName}</Td>
                  <Td>{u.username}</Td>
                  <Td>{u.email || '—'}</Td>
                  <Td>
                    <BtnEdit type="button" onClick={() => openEdit(u)}>Изменить</BtnEdit>
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </TableWrap>

      <SectionTitle>Пользователи</SectionTitle>
      <SearchInput type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Поиск по имени, логину или email..." />
      <TableWrap>
        <Table>
          <thead>
            <tr>
              <Th>Имя</Th>
              <Th>Логин</Th>
              <Th>Email</Th>
              <Th>Действия</Th>
            </tr>
          </thead>
          <tbody>
            {usersFiltered.length === 0 ? (
              <tr><Td colSpan={4} style={{ color: theme?.textMuted }}>{search ? 'Ничего не найдено' : 'Нет пользователей'}</Td></tr>
            ) : (
            usersFiltered.map((u) => (
              <tr key={u.id}>
                <Td>{u.fullName}{u.role === 'user' && u.probationPassed && <ProbationBadge>Прошёл</ProbationBadge>}</Td>
                <Td>{u.username}</Td>
                <Td>{u.email || '—'}</Td>
                <Td>
                  <BtnEdit type="button" onClick={() => openEdit(u)}>Изменить</BtnEdit>
                  <BtnDelete type="button" onClick={() => handleDelete(u.id)}><FiTrash2 size={14} /> В корзину</BtnDelete>
                </Td>
              </tr>
            ))
            )}
          </tbody>
        </Table>
      </TableWrap>

      {notPassedCount > 0 && (
        <>
          <SectionTitle>Не прошёл испытательный срок</SectionTitle>
          <Btn
            type="button"
            onClick={handleExportNotPassed}
            disabled={exportingNotPassed}
            style={{ marginBottom: 8, display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            <FiDownload size={16} />
            {exportingNotPassed ? 'Формирование...' : 'Сформировать отчёт в Word'}
          </Btn>
        </>
      )}

      {modal && (
        <ModalOverlay onClick={() => setModal(false)}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>{isEdit ? 'Редактировать пользователя' : 'Новый пользователь'}</ModalTitle>
            {error && <Error>{error}</Error>}
            <form onSubmit={isEdit ? handleUpdate : handleCreate}>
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
                <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="Можно добавить позже" />
              </Row>
              <Row>
                <Label>Роль</Label>
                <Select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
                  <option value="admin">Администратор</option>
                  <option value="user">Пользователь</option>
                </Select>
              </Row>
              {form.role === 'user' && (
                <>
                  <Row>
                    <Label>Дата принятия на работу</Label>
                    <Input
                      type="date"
                      value={form.employmentStartDate}
                      onChange={(e) => {
                        const v = e.target.value;
                        setForm((f) => ({
                          ...f,
                          employmentStartDate: v,
                          ...(f.probationDurationMonths ? { probationEndDate: addMonths(v, f.probationDurationMonths) } : {}),
                        }));
                      }}
                    />
                  </Row>
                  <Row>
                    <Label>Срок испытательного срока</Label>
                    <Select
                      value={form.probationDurationMonths}
                      onChange={(e) => {
                        const v = e.target.value;
                        setForm((f) => ({
                          ...f,
                          probationDurationMonths: v,
                          ...(v && f.employmentStartDate ? { probationEndDate: addMonths(f.employmentStartDate, v) } : {}),
                        }));
                      }}
                    >
                      <option value="">Вручную</option>
                      <option value="1">1 месяц</option>
                      <option value="2">2 месяца</option>
                      <option value="3">3 месяца</option>
                      <option value="6">6 месяцев</option>
                    </Select>
                  </Row>
                  <Row>
                    <Label>Окончание испытательного срока</Label>
                    <Input
                      type="date"
                      value={form.probationEndDate}
                      onChange={(e) => setForm((f) => ({ ...f, probationEndDate: e.target.value }))}
                    />
                  </Row>
                </>
              )}
              {isEdit && form.role === 'user' && (
                <Row>
                  <Label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={form.probationPassed}
                      onChange={(e) => setForm((f) => ({ ...f, probationPassed: e.target.checked }))}
                    />
                    Прошёл испытательный срок
                  </Label>
                </Row>
              )}
              <Row>
                <Label>{isEdit ? 'Новый пароль (оставьте пустым, чтобы не менять)' : 'Пароль (не менее 8 символов)'}</Label>
                <Input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required={!isEdit} minLength={isEdit ? undefined : 8} placeholder={isEdit ? 'Не заполняйте, если не меняете' : ''} />
              </Row>
              <Buttons>
                <Btn type="submit">{isEdit ? 'Сохранить' : 'Создать'}</Btn>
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
