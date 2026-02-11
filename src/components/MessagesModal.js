import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FiX, FiSend, FiMessageCircle, FiUser } from 'react-icons/fi';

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
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 700px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
`;

const ModalHeader = styled.div`
  padding: 20px 24px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ModalTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 20px;
  color: #666;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  
  &:hover {
    background: #f5f5f5;
  }
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const MessageItem = styled.div`
  padding: 12px 16px;
  border-radius: 8px;
  background: ${props => props.isOwn ? '#e3f2fd' : '#f5f5f5'};
  align-self: ${props => props.isOwn ? 'flex-end' : 'flex-start'};
  max-width: 70%;
`;

const MessageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`;

const MessageAuthor = styled.div`
  font-weight: 600;
  font-size: 14px;
  color: #333;
`;

const MessageTime = styled.div`
  font-size: 12px;
  color: #666;
`;

const MessageText = styled.div`
  font-size: 14px;
  color: #555;
  line-height: 1.5;
`;

const MessageContext = styled.div`
  margin-top: 8px;
  padding: 8px;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 4px;
  font-size: 12px;
  color: #666;
`;

const FormContainer = styled.div`
  padding: 20px;
  border-top: 1px solid #e0e0e0;
  background: #fafafa;
`;

const Form = styled.form`
  display: flex;
  gap: 12px;
`;

const Select = styled.select`
  padding: 10px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  min-width: 200px;
`;

const Input = styled.input`
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
`;

const SendButton = styled.button`
  padding: 10px 20px;
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s;

  &:hover {
    background: #357abd;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #666;
`;

const MessagesModal = ({ projectId, projectName, onClose, user }) => {
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMessages();
    loadUsers();
    // Обновляем сообщения каждые 5 секунд
    const interval = setInterval(loadMessages, 5000);
    return () => clearInterval(interval);
  }, [projectId]);

  const loadMessages = async () => {
    try {
      const response = await fetch(`/api/v1/messages/project/${projectId}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const messagesData = await response.json();
        setMessages(messagesData.sort((a, b) => new Date(a.created_at) - new Date(b.created_at)));
      }
    } catch (error) {
      console.error('Ошибка загрузки сообщений:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      // Загружаем список пользователей (только менеджеры и админы для разработчиков)
      const response = await fetch('/api/auth/users', {
        credentials: 'include'
      });
      if (response.ok) {
        const usersData = await response.json();
        // Фильтруем: разработчики могут писать только менеджерам и админам
        const filteredUsers = user.role === 'developer'
          ? usersData.filter(u => u.role === 'manager' || u.role === 'admin')
          : usersData;
        setUsers(filteredUsers);
      }
    } catch (error) {
      console.error('Ошибка загрузки пользователей:', error);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedUserId) {
      return;
    }

    try {
      const response = await fetch(`/api/v1/messages/project/${projectId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          to_user_id: parseInt(selectedUserId),
          message: messageText,
          context: {
            projectId: projectId,
            projectName: projectName
          }
        })
      });

      if (response.ok) {
        const newMessage = await response.json();
        setMessages([...messages, newMessage]);
        setMessageText('');
      } else {
        const error = await response.json();
        alert(error.error || 'Ошибка отправки сообщения');
      }
    } catch (error) {
      console.error('Ошибка отправки сообщения:', error);
      alert('Ошибка соединения с сервером');
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>
            <FiMessageCircle />
            Переписка по проекту: {projectName}
          </ModalTitle>
          <CloseButton onClick={onClose}>
            <FiX />
          </CloseButton>
        </ModalHeader>

        <MessagesContainer>
          {loading ? (
            <EmptyState>Загрузка сообщений...</EmptyState>
          ) : messages.length === 0 ? (
            <EmptyState>
              <FiMessageCircle style={{ fontSize: '48px', opacity: 0.3, marginBottom: '16px' }} />
              <div>Нет сообщений. Начните переписку!</div>
            </EmptyState>
          ) : (
            messages.map(message => (
              <MessageItem
                key={message.id}
                isOwn={message.from_user_id === user.id}
              >
                <MessageHeader>
                  <MessageAuthor>
                    <FiUser style={{ marginRight: '6px' }} />
                    {message.from_user_name}
                    {message.to_user_id === user.id && ' → Вам'}
                  </MessageAuthor>
                  <MessageTime>{formatTime(message.created_at)}</MessageTime>
                </MessageHeader>
                <MessageText>{message.message}</MessageText>
                {message.context && (
                  <MessageContext>
                    Проект: {message.context.projectName || 'Не указан'}
                  </MessageContext>
                )}
              </MessageItem>
            ))
          )}
        </MessagesContainer>

        <FormContainer>
          <Form onSubmit={handleSend}>
            <Select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              required
            >
              <option value="">Выберите получателя</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>
                  {u.fullName} ({u.role === 'admin' ? 'Админ' : u.role === 'manager' ? 'Менеджер' : 'Разработчик'})
                </option>
              ))}
            </Select>
            <Input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Введите сообщение..."
              required
            />
            <SendButton type="submit">
              <FiSend />
              Отправить
            </SendButton>
          </Form>
        </FormContainer>
      </ModalContent>
    </ModalOverlay>
  );
};

export default MessagesModal;

