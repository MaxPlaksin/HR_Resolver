import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { 
  FiUsers, 
  FiUserPlus, 
  FiEdit2, 
  FiTrash2, 
  FiX, 
  FiCheck,
  FiEye,
  FiEyeOff,
  FiSave,
  FiKey,
  FiMail,
  FiSend
} from 'react-icons/fi';

const Container = styled.div`
  padding: 30px;
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
`;

const Title = styled.h2`
  color: #333;
  font-size: 24px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const Button = styled.button`
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  border: none;
  background: #4a90e2;
  color: white;

  &:hover {
    background: #357abd;
    transform: translateY(-2px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const Table = styled.table`
  width: 100%;
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
`;

const TableHeader = styled.thead`
  background: #f8f9fa;
`;

const TableRow = styled.tr`
  border-bottom: 1px solid #e0e0e0;
  
  &:hover {
    background: #f8f9fa;
  }
`;

const TableHeaderCell = styled.th`
  padding: 16px;
  text-align: left;
  font-weight: 600;
  color: #555;
  font-size: 14px;
`;

const TableCell = styled.td`
  padding: 16px;
  color: #333;
  font-size: 14px;
`;

const ActionButton = styled.button`
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-right: 8px;

  &:hover {
    background: #f0f0f0;
    color: #4a90e2;
  }

  ${props => props.danger && `
    &:hover {
      color: #dc3545;
      background: #fee;
    }
  `}
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 30px;
  max-width: 500px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const ModalTitle = styled.h3`
  color: #333;
  font-size: 20px;
  font-weight: 600;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  font-size: 24px;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;

  &:hover {
    background: #f0f0f0;
    color: #333;
  }
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 8px;
  color: #555;
  font-weight: 500;
  font-size: 14px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 15px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s ease;
  box-sizing: border-box;

  &:focus {
    border-color: #4a90e2;
    outline: none;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 12px 15px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s ease;
  box-sizing: border-box;
  background: white;

  &:focus {
    border-color: #4a90e2;
    outline: none;
  }
`;

const PasswordSection = styled.div`
  position: relative;
`;

const PasswordToggle = styled.button`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  font-size: 18px;
  padding: 4px;

  &:hover {
    color: #333;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 24px;
`;

const SecondaryButton = styled(Button)`
  background: #f8f9fa;
  color: #666;
  border: 1px solid #e0e0e0;

  &:hover {
    background: #e9ecef;
    color: #333;
  }
`;

const Badge = styled.span`
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;

  ${props => props.role === 'admin' && `
    background: #fee;
    color: #c33;
  `}

  ${props => props.role === 'manager' && `
    background: #e3f2fd;
    color: #1976d2;
  `}

  ${props => props.role === 'developer' && `
    background: #f3e5f5;
    color: #7b1fa2;
  `}
`;

const StatusBadge = styled.span`
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;

  ${props => props.active ? `
    background: #d4edda;
    color: #155724;
  ` : `
    background: #f8d7da;
    color: #721c24;
  `}
`;

const Message = styled.div`
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;

  ${props => props.success ? `
    background: #d4edda;
    color: #155724;
  ` : `
    background: #f8d7da;
    color: #721c24;
  `}
`;

const UserManagement = ({ currentUser }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPasswordResetModal, setShowPasswordResetModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [passwordResetUser, setPasswordResetUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
    role: 'developer',
    is_active: true
  });
  const [passwordResetData, setPasswordResetData] = useState({
    new_password: '',
    generate_random: true
  });
  const [notificationData, setNotificationData] = useState({
    user_ids: [],
    role: '',
    title: '',
    message: '',
    type: 'info'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await fetch('/api/auth/users', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (err) {
      console.error('Ошибка загрузки пользователей:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingUser(null);
    setFormData({
      username: '',
      email: '',
      password: '',
      full_name: '',
      role: 'developer',
      is_active: true
    });
    setMessage('');
    setError('');
    setShowModal(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      password: '',
      full_name: user.fullName,
      role: user.role,
      is_active: user.isActive
    });
    setMessage('');
    setError('');
    setShowModal(true);
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Вы уверены, что хотите удалить этого пользователя?')) {
      return;
    }

    try {
      const response = await fetch(`/api/auth/users/${userId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        setMessage('Пользователь успешно удален');
        loadUsers();
        setTimeout(() => setMessage(''), 3000);
      } else {
        const data = await response.json();
        setError(data.error || 'Ошибка удаления пользователя');
        setTimeout(() => setError(''), 3000);
      }
    } catch (err) {
      setError('Ошибка соединения с сервером');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      const url = editingUser 
        ? `/api/auth/users/${editingUser.id}`
        : '/api/auth/register';
      
      const method = editingUser ? 'PUT' : 'POST';
      
      const data = { ...formData };
      if (!editingUser || data.password) {
        // Пароль обязателен при создании, опционален при редактировании
        if (!data.password && !editingUser) {
          setError('Пароль обязателен при создании пользователя');
          return;
        }
      } else {
        delete data.password; // Не отправляем пустой пароль
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(data)
      });

      if (response.ok) {
        setMessage(editingUser ? 'Пользователь успешно обновлен' : 'Пользователь успешно создан');
        setShowModal(false);
        loadUsers();
        setTimeout(() => setMessage(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Ошибка сохранения пользователя');
      }
    } catch (err) {
      setError('Ошибка соединения с сервером');
    }
  };

  const handleResetPassword = (user) => {
    setPasswordResetUser(user);
    setPasswordResetData({
      new_password: '',
      generate_random: true
    });
    setMessage('');
    setError('');
    setShowPasswordResetModal(true);
  };

  const handlePasswordResetSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      const data = passwordResetData.generate_random 
        ? {} 
        : { new_password: passwordResetData.new_password };

      const response = await fetch(`/api/auth/users/${passwordResetUser.id}/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(data)
      });

      if (response.ok) {
        const result = await response.json();
        setMessage(`Пароль успешно сброшен. Новый пароль: ${result.new_password}`);
        setShowPasswordResetModal(false);
        setTimeout(() => setMessage(''), 10000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Ошибка сброса пароля');
      }
    } catch (err) {
      setError('Ошибка соединения с сервером');
    }
  };

  const handleSendNotification = () => {
    setNotificationData({
      user_ids: [],
      role: '',
      title: '',
      message: '',
      type: 'info'
    });
    setMessage('');
    setError('');
    setShowNotificationModal(true);
  };

  const handleNotificationSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!notificationData.message) {
      setError('Сообщение обязательно');
      return;
    }

    if (!notificationData.user_ids.length && !notificationData.role) {
      setError('Выберите получателей или роль');
      return;
    }

    try {
      const response = await fetch('/api/auth/notifications/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(notificationData)
      });

      if (response.ok) {
        const result = await response.json();
        setMessage(result.message);
        setShowNotificationModal(false);
        setTimeout(() => setMessage(''), 5000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Ошибка отправки уведомления');
      }
    } catch (err) {
      setError('Ошибка соединения с сервером');
    }
  };

  const toggleUserSelection = (userId) => {
    setNotificationData(prev => {
      const userIds = prev.user_ids.includes(userId)
        ? prev.user_ids.filter(id => id !== userId)
        : [...prev.user_ids, userId];
      return { ...prev, user_ids: userIds };
    });
  };

  const getRoleLabel = (role) => {
    const labels = {
      admin: 'Администратор',
      manager: 'Менеджер',
      developer: 'Разработчик'
    };
    return labels[role] || role;
  };

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <Container>
        <Message>У вас нет прав для управления пользователями</Message>
      </Container>
    );
  }

  return (
    <Container>
      {message && <Message success>{message}</Message>}
      {error && <Message>{error}</Message>}

      <Header>
        <Title>
          <FiUsers />
          Управление пользователями
        </Title>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Button onClick={handleSendNotification} style={{ background: '#28a745' }}>
            <FiMail />
            Отправить уведомление
          </Button>
          <Button onClick={handleCreate}>
            <FiUserPlus />
            Добавить пользователя
          </Button>
        </div>
      </Header>

      {loading ? (
        <div>Загрузка...</div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Имя пользователя</TableHeaderCell>
              <TableHeaderCell>Email</TableHeaderCell>
              <TableHeaderCell>Полное имя</TableHeaderCell>
              <TableHeaderCell>Роль</TableHeaderCell>
              <TableHeaderCell>Статус</TableHeaderCell>
              <TableHeaderCell>Действия</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <tbody>
            {users.map(user => (
              <TableRow key={user.id}>
                <TableCell>{user.username}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.fullName}</TableCell>
                <TableCell>
                  <Badge role={user.role}>{getRoleLabel(user.role)}</Badge>
                </TableCell>
                <TableCell>
                  <StatusBadge active={user.isActive}>
                    {user.isActive ? 'Активен' : 'Неактивен'}
                  </StatusBadge>
                </TableCell>
                <TableCell>
                  <ActionButton onClick={() => handleEdit(user)}>
                    <FiEdit2 />
                    Редактировать
                  </ActionButton>
                  <ActionButton onClick={() => handleResetPassword(user)} style={{ color: '#ffc107' }}>
                    <FiKey />
                    Сбросить пароль
                  </ActionButton>
                  {user.id !== currentUser.id && (
                    <ActionButton danger onClick={() => handleDelete(user.id)}>
                      <FiTrash2 />
                      Удалить
                    </ActionButton>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      )}

      {showModal && (
        <ModalOverlay onClick={() => setShowModal(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>
                {editingUser ? 'Редактировать пользователя' : 'Создать пользователя'}
              </ModalTitle>
              <CloseButton onClick={() => setShowModal(false)}>
                <FiX />
              </CloseButton>
            </ModalHeader>

            <form onSubmit={handleSubmit}>
              <FormGroup>
                <Label>Имя пользователя</Label>
                <Input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  required
                  disabled={!!editingUser}
                />
              </FormGroup>

              <FormGroup>
                <Label>Email</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label>Полное имя</Label>
                <Input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label>Пароль {editingUser && '(оставьте пустым, чтобы не менять)'}</Label>
                <PasswordSection>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required={!editingUser}
                    minLength={8}
                  />
                  <PasswordToggle
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </PasswordToggle>
                </PasswordSection>
              </FormGroup>

              <FormGroup>
                <Label>Роль</Label>
                <Select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  required
                >
                  <option value="developer">Разработчик</option>
                  <option value="manager">Менеджер</option>
                  <option value="admin">Администратор</option>
                </Select>
              </FormGroup>

              <FormGroup>
                <Label>
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  />
                  {' '}Активен
                </Label>
              </FormGroup>

              {error && <Message>{error}</Message>}

              <ButtonGroup>
                <Button type="submit">
                  <FiSave />
                  {editingUser ? 'Сохранить' : 'Создать'}
                </Button>
                <SecondaryButton type="button" onClick={() => setShowModal(false)}>
                  <FiX />
                  Отмена
                </SecondaryButton>
              </ButtonGroup>
            </form>
          </ModalContent>
        </ModalOverlay>
      )}

      {showPasswordResetModal && (
        <ModalOverlay onClick={() => setShowPasswordResetModal(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <ModalTitle>Сброс пароля</ModalTitle>
              <CloseButton onClick={() => setShowPasswordResetModal(false)}>
                <FiX />
              </CloseButton>
            </ModalHeader>

            <form onSubmit={handlePasswordResetSubmit}>
              <FormGroup>
                <Label>
                  Пользователь: {passwordResetUser?.fullName} ({passwordResetUser?.username})
                </Label>
              </FormGroup>

              <FormGroup>
                <Label>
                  <input
                    type="checkbox"
                    checked={passwordResetData.generate_random}
                    onChange={(e) => setPasswordResetData({ ...passwordResetData, generate_random: e.target.checked })}
                  />
                  {' '}Сгенерировать случайный пароль
                </Label>
              </FormGroup>

              {!passwordResetData.generate_random && (
                <FormGroup>
                  <Label>Новый пароль (минимум 8 символов)</Label>
                  <PasswordSection>
                    <Input
                      type={showNewPassword ? 'text' : 'password'}
                      value={passwordResetData.new_password}
                      onChange={(e) => setPasswordResetData({ ...passwordResetData, new_password: e.target.value })}
                      required={!passwordResetData.generate_random}
                      minLength={8}
                    />
                    <PasswordToggle
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? <FiEyeOff /> : <FiEye />}
                    </PasswordToggle>
                  </PasswordSection>
                </FormGroup>
              )}

              {error && <Message>{error}</Message>}

              <ButtonGroup>
                <Button type="submit">
                  <FiKey />
                  Сбросить пароль
                </Button>
                <SecondaryButton type="button" onClick={() => setShowPasswordResetModal(false)}>
                  <FiX />
                  Отмена
                </SecondaryButton>
              </ButtonGroup>
            </form>
          </ModalContent>
        </ModalOverlay>
      )}

      {showNotificationModal && (
        <ModalOverlay onClick={() => setShowNotificationModal(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <ModalHeader>
              <ModalTitle>Отправить уведомление</ModalTitle>
              <CloseButton onClick={() => setShowNotificationModal(false)}>
                <FiX />
              </CloseButton>
            </ModalHeader>

            <form onSubmit={handleNotificationSubmit}>
              <FormGroup>
                <Label>Отправить по роли (или выберите пользователей ниже)</Label>
                <Select
                  value={notificationData.role}
                  onChange={(e) => setNotificationData({ ...notificationData, role: e.target.value, user_ids: [] })}
                >
                  <option value="">Выберите роль (опционально)</option>
                  <option value="admin">Все администраторы</option>
                  <option value="manager">Все менеджеры</option>
                  <option value="developer">Все разработчики</option>
                </Select>
              </FormGroup>

              {!notificationData.role && (
                <FormGroup>
                  <Label>Выберите получателей:</Label>
                  <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #e0e0e0', borderRadius: '8px', padding: '10px' }}>
                    {users.map(user => (
                      <label key={user.id} style={{ display: 'block', padding: '8px', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={notificationData.user_ids.includes(user.id)}
                          onChange={() => toggleUserSelection(user.id)}
                          style={{ marginRight: '8px' }}
                        />
                        {user.fullName} ({user.username}) - {getRoleLabel(user.role)}
                      </label>
                    ))}
                  </div>
                </FormGroup>
              )}

              <FormGroup>
                <Label>Тип уведомления</Label>
                <Select
                  value={notificationData.type}
                  onChange={(e) => setNotificationData({ ...notificationData, type: e.target.value })}
                >
                  <option value="info">Информация</option>
                  <option value="success">Успех</option>
                  <option value="warning">Предупреждение</option>
                  <option value="error">Ошибка</option>
                </Select>
              </FormGroup>

              <FormGroup>
                <Label>Заголовок</Label>
                <Input
                  type="text"
                  value={notificationData.title}
                  onChange={(e) => setNotificationData({ ...notificationData, title: e.target.value })}
                  placeholder="Заголовок уведомления"
                  required
                />
              </FormGroup>

              <FormGroup>
                <Label>Сообщение</Label>
                <textarea
                  style={{
                    width: '100%',
                    padding: '12px 15px',
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    fontSize: '16px',
                    minHeight: '100px',
                    resize: 'vertical',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit'
                  }}
                  value={notificationData.message}
                  onChange={(e) => setNotificationData({ ...notificationData, message: e.target.value })}
                  placeholder="Текст уведомления"
                  required
                />
              </FormGroup>

              {error && <Message>{error}</Message>}

              <ButtonGroup>
                <Button type="submit">
                  <FiSend />
                  Отправить
                </Button>
                <SecondaryButton type="button" onClick={() => setShowNotificationModal(false)}>
                  <FiX />
                  Отмена
                </SecondaryButton>
              </ButtonGroup>
            </form>
          </ModalContent>
        </ModalOverlay>
      )}
    </Container>
  );
};

export default UserManagement;
