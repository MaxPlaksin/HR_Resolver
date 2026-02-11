import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { FiSend, FiMessageCircle, FiX, FiZap, FiPlusCircle, FiCheck } from 'react-icons/fi';

const ChatContainer = styled.div`
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 400px;
  height: 600px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  z-index: 1000;
  overflow: hidden;
`;

const ChatHeader = styled.div`
  background: #4a90e2;
  color: white;
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 12px 12px 0 0;
`;

const ChatTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 16px;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: white;
  font-size: 20px;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: #f8f9fa;
`;

const Message = styled.div`
  display: flex;
  flex-direction: column;
  align-items: ${props => props.isUser ? 'flex-end' : 'flex-start'};
`;

const MessageBubble = styled.div`
  max-width: 80%;
  padding: 12px 16px;
  border-radius: 12px;
  background: ${props => props.isUser ? '#4a90e2' : 'white'};
  color: ${props => props.isUser ? 'white' : '#333'};
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  word-wrap: break-word;
  line-height: 1.5;
`;

const MessageTime = styled.div`
  font-size: 11px;
  color: #666;
  margin-top: 4px;
  padding: 0 4px;
`;

const InputContainer = styled.div`
  padding: 16px;
  border-top: 1px solid #e0e0e0;
  background: white;
  display: flex;
  gap: 8px;
`;

const MessageInput = styled.textarea`
  flex: 1;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 14px;
  resize: none;
  min-height: 40px;
  max-height: 120px;
  font-family: inherit;
  
  &:focus {
    outline: none;
    border-color: #4a90e2;
  }
`;

const SendButton = styled.button`
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  transition: background-color 0.2s;
  
  &:hover {
    background: #357abd;
  }
  
  &:disabled {
    background: #ccc;
    cursor: not-allowed;
  }
`;

const ChatButton = styled.button`
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #4a90e2;
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  z-index: 999;
  transition: transform 0.2s;
  
  &:hover {
    transform: scale(1.1);
  }
`;

const TaskSuggestion = styled.div`
  background: white;
  border: 2px solid #4a90e2;
  border-radius: 8px;
  padding: 16px;
  margin: 12px 0;
  max-height: 400px;
  overflow-y: auto;
`;

const TaskSuggestionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #4a90e2;
  margin-bottom: 12px;
  font-size: 14px;
`;

const TaskSuggestionList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
`;

const TaskSuggestionItem = styled.div`
  padding: 8px 12px;
  background: #f8f9fa;
  border-radius: 6px;
  font-size: 13px;
  line-height: 1.5;
  
  strong {
    color: #4a90e2;
  }
`;

const SelectionContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
`;

const Select = styled.select`
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 13px;
  background: white;
  
  &:focus {
    outline: none;
    border-color: #4a90e2;
  }
`;

const CreateTasksButton = styled.button`
  width: 100%;
  padding: 10px;
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background-color 0.2s;
  
  &:hover:not(:disabled) {
    background: #357abd;
  }
  
  &:disabled {
    background: #ccc;
    cursor: not-allowed;
  }
`;

const AIChat = ({ onTaskCreate, user, projects = [], departments = [] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: 'Привет! Я AI помощник. Опишите задачу, и я помогу разбить её на подзадачи для разработчиков. Напишите "создать задачу" и опишите что нужно сделать.',
      isUser: false,
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestedTasks, setSuggestedTasks] = useState([]);
  const [selectedProjectForAI, setSelectedProjectForAI] = useState('');
  const [selectedStageForAI, setSelectedStageForAI] = useState('');
  const [selectedDepartmentForAI, setSelectedDepartmentForAI] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: inputValue,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const messageText = inputValue;
    setInputValue('');
    setIsLoading(true);
    setSuggestedTasks([]); // Clear previous suggestions

    try {
      // Проверяем, хочет ли пользователь создать задачи
      const wantsToCreateTasks = messageText.toLowerCase().includes('создать задачу') || 
                                 messageText.toLowerCase().includes('create task') ||
                                 messageText.toLowerCase().includes('создай задачу');
      
      if (wantsToCreateTasks && user) {
        // Сначала анализируем задачу и получаем предложения
        const analyzeResponse = await fetch('/ai/api/v1/ai/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            description: messageText
          })
        });

        if (analyzeResponse.ok) {
          const analysisData = await analyzeResponse.json();
          const aiMessage = {
            id: Date.now() + 1,
            text: analysisData.description || 'Я проанализировал задачу. Выберите проект, стадию и отдел, затем создайте задачи.',
            isUser: false,
            timestamp: new Date()
          };
          setMessages(prev => [...prev, aiMessage]);
          
          if (analysisData.tasks && analysisData.tasks.length > 0) {
            setSuggestedTasks(analysisData.tasks);
          } else {
            // Если нет подзадач, создаем одну из описания
            setSuggestedTasks([{
              title: analysisData.title || messageText.split('.')[0].substring(0, 100),
              description: analysisData.description || messageText,
              assigneeDepartment: null,
              priority: analysisData.priority || 'medium'
            }]);
          }
        } else {
          const errorText = await analyzeResponse.text();
          console.error('Ошибка анализа задачи:', errorText);
          throw new Error('Ошибка анализа задачи');
        }
      } else {
        // Обычный чат
        const response = await fetch('/ai/api/v1/ai/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            message: messageText,
            history: messages.slice(-5).map(m => ({
              user: m.isUser ? m.text : '',
              assistant: m.isUser ? '' : m.text
            }))
          })
        });

        if (response.ok) {
          const data = await response.json();
          const aiMessage = {
            id: Date.now() + 1,
            text: data.response,
            isUser: false,
            timestamp: new Date()
          };
          setMessages(prev => [...prev, aiMessage]);
        } else {
          const errorText = await response.text();
          console.error('Ошибка получения ответа:', errorText);
          throw new Error('Ошибка получения ответа от AI сервиса');
        }
      }
    } catch (error) {
      console.error('Ошибка отправки сообщения:', error);
      const errorMessage = {
        id: Date.now() + 1,
        text: `Извините, произошла ошибка: ${error.message || 'Неизвестная ошибка'}. ${error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError') ? 'AI сервис недоступен. Проверьте подключение.' : 'Попробуйте еще раз.'}`,
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateSuggestedTasks = async () => {
    if (suggestedTasks.length === 0 || !selectedProjectForAI || !selectedStageForAI || !selectedDepartmentForAI) {
      const errorMessage = {
        id: Date.now(),
        text: 'Пожалуйста, выберите проект, стадию и отдел для создания задач.',
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/ai/api/v1/ai/create-tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          description: messages[messages.length - 2]?.text || '', // Последнее сообщение пользователя
          projectId: parseInt(selectedProjectForAI),
          stageId: parseInt(selectedStageForAI),
          departmentId: parseInt(selectedDepartmentForAI),
          createdBy: user.id
        })
      });

      if (response.ok) {
        const data = await response.json();
        const aiMessage = {
          id: Date.now() + 1,
          text: `✅ Создано задач: ${data.totalCreated}\n${data.errors.length > 0 ? `Ошибки: ${data.errors.join(', ')}` : ''}\n\nЗадачи успешно созданы и назначены отделу!`,
          isUser: false,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, aiMessage]);
        setSuggestedTasks([]);
        setSelectedProjectForAI('');
        setSelectedStageForAI('');
        setSelectedDepartmentForAI('');
        
        // Вызываем callback для обновления списка задач
        if (onTaskCreate && data.totalCreated > 0) {
          setTimeout(() => {
            if (onTaskCreate) {
              onTaskCreate();
            }
          }, 1000);
        }
      } else {
        const errorText = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText || 'Неизвестная ошибка' };
        }
        throw new Error(errorData.error || 'Ошибка создания задач');
      }
    } catch (error) {
      console.error('Ошибка создания задач через AI:', error);
      const errorMessage = {
        id: Date.now() + 1,
        text: `Произошла ошибка при создании задач: ${error.message || 'Неизвестная ошибка'}. ${error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError') ? 'AI сервис недоступен. Проверьте подключение.' : 'Пожалуйста, попробуйте еще раз.'}`,
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  };

  if (!isOpen) {
    return (
      <ChatButton onClick={() => setIsOpen(true)}>
        <FiMessageCircle />
      </ChatButton>
    );
  }

  return (
    <ChatContainer>
      <ChatHeader>
        <ChatTitle>
          <FiZap />
          AI Помощник
        </ChatTitle>
        <CloseButton onClick={() => setIsOpen(false)}>
          <FiX />
        </CloseButton>
      </ChatHeader>
      
      <MessagesContainer>
        {messages.map(message => (
          <Message key={message.id} isUser={message.isUser}>
            <MessageBubble isUser={message.isUser}>
              {message.text}
            </MessageBubble>
            <MessageTime>{formatTime(message.timestamp)}</MessageTime>
          </Message>
        ))}
        {isLoading && (
          <Message isUser={false}>
            <MessageBubble isUser={false}>
              Думаю...
            </MessageBubble>
          </Message>
        )}
        <div ref={messagesEndRef} />
      </MessagesContainer>
      
      {suggestedTasks.length > 0 && (
        <TaskSuggestion>
          <TaskSuggestionHeader>
            <FiPlusCircle /> Предложенные задачи:
          </TaskSuggestionHeader>
          <SelectionContainer>
            <Select value={selectedProjectForAI} onChange={(e) => {
              setSelectedProjectForAI(e.target.value);
              setSelectedStageForAI(''); // Reset stage when project changes
            }}>
              <option value="">Выберите проект</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
            {selectedProjectForAI && (
              <Select value={selectedStageForAI} onChange={(e) => setSelectedStageForAI(e.target.value)}>
                <option value="">Выберите стадию</option>
                {projects.find(p => String(p.id) === selectedProjectForAI)?.stages?.map(s => (
                  <option key={s.id} value={s.id}>{s.stageTypeLabel || s.name}</option>
                ))}
              </Select>
            )}
            <Select value={selectedDepartmentForAI} onChange={(e) => setSelectedDepartmentForAI(e.target.value)}>
              <option value="">Выберите отдел</option>
              {departments && departments.length > 0 ? (
                departments.map(d => <option key={d.id} value={String(d.id)}>{d.name}</option>)
              ) : (
                <option value="" disabled>Загрузка отделов...</option>
              )}
            </Select>
          </SelectionContainer>
          <TaskSuggestionList>
            {suggestedTasks.map((task, index) => (
              <TaskSuggestionItem key={index}>
                <strong>{task.title}</strong>: {task.description} (Приоритет: {task.priority})
              </TaskSuggestionItem>
            ))}
          </TaskSuggestionList>
          <CreateTasksButton 
            onClick={handleCreateSuggestedTasks} 
            disabled={isLoading || !selectedProjectForAI || !selectedStageForAI || !selectedDepartmentForAI}
          >
            <FiCheck />
            Создать задачи
          </CreateTasksButton>
        </TaskSuggestion>
      )}
      
      <InputContainer>
        <MessageInput
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Опишите задачу..."
          rows={1}
        />
        <SendButton onClick={handleSend} disabled={isLoading || !inputValue.trim()}>
          <FiSend />
          Отправить
        </SendButton>
      </InputContainer>
    </ChatContainer>
  );
};

export default AIChat;

