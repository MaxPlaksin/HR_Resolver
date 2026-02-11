import React, { useState } from 'react';
import styled from 'styled-components';
import { 
  FiX, 
  FiEdit3, 
  FiArchive, 
  FiTrash2, 
  FiGitBranch, 
  FiServer, 
  FiKey, 
  FiFileText, 
  FiCalendar, 
  FiFlag, 
  FiClock,
  FiUser,
  FiCopy,
  FiEye,
  FiEyeOff,
  FiUpload,
  FiDownload,
  FiFile,
  FiPaperclip,
  FiActivity,
  FiTrendingUp,
  FiFolder
} from 'react-icons/fi';
import TaskForm from './TaskForm';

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
  
  @media (max-width: 768px) {
    padding: 10px;
    align-items: flex-end;
  }
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 800px;
  max-height: 90vh;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  
  @media (max-width: 768px) {
    max-height: 95vh;
    border-radius: 12px 12px 0 0;
    max-width: 100%;
  }
`;

const ModalHeader = styled.div`
  padding: 20px 24px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ModalTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: white;
  color: #666;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #f5f5f5;
  }

  ${props => props.variant === 'danger' && `
    border-color: #e74c3c;
    color: #e74c3c;
    
    &:hover {
      background: #fdf2f2;
    }
  `}

  ${props => props.variant === 'warning' && `
    border-color: #f39c12;
    color: #f39c12;
    
    &:hover {
      background: #fef9e7;
    }
  `}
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

const ModalBody = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 24px;
`;

const TaskInfo = styled.div`
  margin-bottom: 24px;
`;

const TaskTitle = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
  line-height: 1.3;
`;

const TaskDescription = styled.p`
  font-size: 16px;
  color: #666;
  line-height: 1.5;
  margin-bottom: 20px;
`;

const MetaGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
`;

const MetaIcon = styled.div`
  font-size: 16px;
  color: #4a90e2;
`;

const MetaContent = styled.div`
  flex: 1;
`;

const MetaLabel = styled.div`
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
`;

const MetaValue = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: #333;
`;

const Section = styled.div`
  margin-bottom: 32px;
`;

const SectionTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const SectionContent = styled.div`
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
`;

const CodeBlock = styled.pre`
  background: #2d3748;
  color: #e2e8f0;
  padding: 16px;
  border-radius: 6px;
  font-size: 12px;
  line-height: 1.4;
  overflow-x: auto;
  margin: 0;
`;

const TextContent = styled.div`
  font-size: 14px;
  line-height: 1.6;
  color: #333;
  white-space: pre-wrap;
`;

const CopyButton = styled.button`
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  opacity: 0;
  transition: opacity 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
`;

const CodeContainer = styled.div`
  position: relative;
  
  &:hover ${CopyButton} {
    opacity: 1;
  }
`;

const PasswordContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const PasswordInput = styled.input`
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  background: white;
`;

const ToggleButton = styled.button`
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  
  &:hover {
    background: #f5f5f5;
  }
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

const FileUploadSection = styled.div`
  margin-top: 16px;
`;

const FileUploadArea = styled.div`
  border: 2px dashed #ddd;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  background: #fafafa;
  transition: all 0.2s;
  cursor: pointer;

  &:hover {
    border-color: #4a90e2;
    background: #f0f7ff;
  }

  &.dragover {
    border-color: #4a90e2;
    background: #e3f2fd;
  }
`;

const FileUploadText = styled.div`
  color: #666;
  font-size: 14px;
  margin-bottom: 8px;
`;

const FileUploadButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background: #357abd;
  }
`;

const FileList = styled.div`
  margin-top: 16px;
`;

const FileItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  margin-bottom: 8px;
`;

const FileIcon = styled.div`
  font-size: 20px;
  color: #4a90e2;
`;

const FileInfo = styled.div`
  flex: 1;
`;

const FileName = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
`;

const FileSize = styled.div`
  font-size: 12px;
  color: #666;
`;

const FileActions = styled.div`
  display: flex;
  gap: 8px;
`;

const FileActionButton = styled.button`
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  
  &:hover {
    background: #f5f5f5;
  }
`;

const TaskModal = ({ task, onClose, onTaskUpdate, onTaskDelete, onNavigateToProject, projects = [], departments = [] }) => {
  const [showEditForm, setShowEditForm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [files, setFiles] = useState(task?.files || []);
  const [isDragOver, setIsDragOver] = useState(false);

  if (!task) {
    return null;
  }

  const handleEdit = () => {
    setShowEditForm(true);
  };

  const handleArchive = async () => {
    if (window.confirm('Архивировать эту задачу?')) {
      onTaskUpdate({ ...task, status: 'archived' });
      onClose();
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Удалить эту задачу? Это действие нельзя отменить.')) {
      onTaskDelete(task.id);
      onClose();
    }
  };

  const handleSave = async (updatedTask) => {
    try {
      // Очищаем лишние поля
      const { links, attachments, id, ...taskPayload } = updatedTask;
      
      // Убеждаемся, что все поля правильно преобразованы
      const cleanPayload = {
        ...taskPayload,
        // Преобразуем пустые строки в null для опциональных полей
        description: taskPayload.description && taskPayload.description.trim() ? taskPayload.description.trim() : null,
        gitRepository: taskPayload.gitRepository && taskPayload.gitRepository.trim() ? taskPayload.gitRepository.trim() : null,
        serverIp: taskPayload.serverIp && taskPayload.serverIp.trim() ? taskPayload.serverIp.trim() : null,
        serverPassword: taskPayload.serverPassword && taskPayload.serverPassword.trim() ? taskPayload.serverPassword.trim() : null,
        sshKey: taskPayload.sshKey && taskPayload.sshKey.trim() ? taskPayload.sshKey.trim() : null,
        technicalSpec: taskPayload.technicalSpec && taskPayload.technicalSpec.trim() ? taskPayload.technicalSpec.trim() : null,
        // Преобразуем пустые строки в null для ID полей
        projectId: taskPayload.projectId && taskPayload.projectId !== '' ? parseInt(taskPayload.projectId) : null,
        stageId: taskPayload.stageId && taskPayload.stageId !== '' ? parseInt(taskPayload.stageId) : null,
        departmentId: taskPayload.departmentId && taskPayload.departmentId !== '' ? parseInt(taskPayload.departmentId) : null,
        assigneeId: taskPayload.assigneeId && taskPayload.assigneeId !== '' ? parseInt(taskPayload.assigneeId) : null,
        // Преобразуем числовые поля
        estimatedHours: taskPayload.estimatedHours && taskPayload.estimatedHours !== '' ? parseFloat(taskPayload.estimatedHours) : null,
        actualHours: taskPayload.actualHours && taskPayload.actualHours !== '' ? parseFloat(taskPayload.actualHours) : 0,
      };
      
      console.log('Sending task update:', cleanPayload);
      
      const response = await fetch(`/api/v1/tasks/${updatedTask.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(cleanPayload)
      });

      if (response.ok) {
        const savedTask = await response.json();
        
        // Загружаем новые файлы, если они есть
        if (attachments && attachments.length > 0) {
          for (const attachment of attachments) {
            // Проверяем, что это новый файл (не из БД)
            if (attachment.file && !attachment.id) {
              await uploadFileToTask(updatedTask.id, attachment.file);
            }
          }
        }
        
        onTaskUpdate({
          ...savedTask,
          startDate: savedTask.startDate ? new Date(savedTask.startDate) : null,
          dueDate: savedTask.dueDate ? new Date(savedTask.dueDate) : null,
          createdAt: new Date(savedTask.createdAt),
          updatedAt: new Date(savedTask.updatedAt)
        });
        setShowEditForm(false);
        
        // Перезагружаем файлы задачи
        loadTaskFiles(updatedTask.id);
      } else {
        const errorText = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText || 'Неизвестная ошибка' };
        }
        console.error('Ошибка сохранения задачи:', errorData);
        alert(errorData.error || `Ошибка сохранения задачи (${response.status})`);
      }
    } catch (error) {
      console.error('Ошибка сохранения задачи:', error);
      alert(`Ошибка соединения с сервером: ${error.message}`);
    }
  };
  
  const uploadFileToTask = async (taskId, file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch(`/api/v1/tasks/${taskId}/files`, {
        method: 'POST',
        credentials: 'include',
        body: formData
      });
      
      if (response.ok) {
        const uploadedFile = await response.json();
        setFiles(prev => [...prev, uploadedFile]);
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Неизвестная ошибка' }));
        console.error('Ошибка загрузки файла:', errorData);
      }
    } catch (error) {
      console.error('Ошибка загрузки файла:', error);
    }
  };
  
  const loadTaskFiles = async (taskId) => {
    try {
      const response = await fetch(`/api/v1/tasks/${taskId}/files`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const filesData = await response.json();
        setFiles(filesData);
      }
    } catch (error) {
      console.error('Ошибка загрузки файлов:', error);
    }
  };
  
  // Загружаем файлы при открытии модального окна
  React.useEffect(() => {
    if (task && task.id) {
      loadTaskFiles(task.id);
    }
  }, [task?.id]);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // Можно добавить уведомление о копировании
  };

  const formatDate = (date) => {
    if (!date) return 'Не указан';
    return new Date(date).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (date) => {
    if (!date) return 'Не указан';
    return new Date(date).toLocaleString('ru-RU');
  };

  const getProgressColor = (progress) => {
    switch (progress) {
      case 'not_started': return '#6c757d';
      case 'in_progress': return '#007bff';
      case 'testing': return '#ffc107';
      case 'completed': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getProgressText = (progress) => {
    switch (progress) {
      case 'not_started': return 'Не начато';
      case 'in_progress': return 'В работе';
      case 'testing': return 'Тестирование';
      case 'completed': return 'Завершено';
      default: return 'Не указано';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#e74c3c';
      case 'medium': return '#f39c12';
      case 'low': return '#27ae60';
      default: return '#bdc3c7';
    }
  };

  const getPriorityText = (priority) => {
    switch (priority) {
      case 'high': return 'Высокий';
      case 'medium': return 'Средний';
      case 'low': return 'Низкий';
      default: return 'Не указан';
    }
  };

  const handleFileDelete = async (fileId) => {
    if (window.confirm('Удалить этот файл?')) {
      try {
        const response = await fetch(`/api/v1/tasks/${task.id}/files/${fileId}`, {
          method: 'DELETE',
          credentials: 'include'
        });
        
        if (response.ok) {
          setFiles(prev => prev.filter(file => file.id !== fileId));
        } else {
          const errorData = await response.json().catch(() => ({ error: 'Неизвестная ошибка' }));
          alert(errorData.error || 'Ошибка удаления файла');
        }
      } catch (error) {
        console.error('Ошибка удаления файла:', error);
        alert('Ошибка удаления файла');
      }
    }
  };

  const handleFileDownload = async (fileId, filename) => {
    try {
      // Используем endpoint для скачивания файла через uploads
      const file = files.find(f => f.id === fileId);
      if (file) {
        // Используем filePath если есть, иначе filename
        const filePath = file.filePath || file.filename;
        // Убеждаемся, что путь начинается с /uploads/
        const url = filePath.startsWith('/') ? filePath : `/uploads/${filePath}`;
        const a = document.createElement('a');
        a.href = url;
        a.download = filename || file.originalFilename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else {
        alert('Файл не найден');
      }
    } catch (error) {
      console.error('Ошибка скачивания файла:', error);
      alert('Ошибка скачивания файла');
    }
  };

  const handleFileUpload = async (event) => {
    const uploadedFiles = Array.from(event.target.files);
    
    for (const file of uploadedFiles) {
      await uploadFileToTask(task.id, file);
    }
    
    // Очищаем input
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    setIsDragOver(false);
    const droppedFiles = Array.from(event.dataTransfer.files);
    
    for (const file of droppedFiles) {
      await uploadFileToTask(task.id, file);
    }
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const downloadFile = (file) => {
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (showEditForm) {
    return (
      <TaskForm
        key={`task-edit-${task?.id || 'new'}-${task?.projectId || 'no-project'}-${task?.stageId || 'no-stage'}`}
        task={task}
        onSave={handleSave}
        onCancel={() => setShowEditForm(false)}
        projects={projects}
      />
    );
  }

  return (
    <ModalOverlay>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Детали задачи</ModalTitle>
          <ActionButtons>
            <ActionButton onClick={handleEdit}>
              <FiEdit3 />
              Редактировать
            </ActionButton>
            <ActionButton variant="warning" onClick={handleArchive}>
              <FiArchive />
              Архивировать
            </ActionButton>
            <ActionButton variant="danger" onClick={handleDelete}>
              <FiTrash2 />
              Удалить
            </ActionButton>
            <CloseButton onClick={onClose}>
              <FiX />
            </CloseButton>
          </ActionButtons>
        </ModalHeader>

        <ModalBody>
          <TaskInfo>
            <TaskTitle>{task.title}</TaskTitle>
            <TaskDescription>{task.description}</TaskDescription>
            
            <MetaGrid>
              <MetaItem>
                <MetaIcon>
                  <FiFlag />
                </MetaIcon>
                <MetaContent>
                  <MetaLabel>Приоритет</MetaLabel>
                  <MetaValue style={{ color: getPriorityColor(task.priority) }}>
                    {getPriorityText(task.priority)}
                  </MetaValue>
                </MetaContent>
              </MetaItem>

              <MetaItem>
                <MetaIcon>
                  <FiTrendingUp />
                </MetaIcon>
                <MetaContent>
                  <MetaLabel>Степень готовности</MetaLabel>
                  <MetaValue style={{ color: getProgressColor(task.progress) }}>
                    {getProgressText(task.progress)}
                  </MetaValue>
                </MetaContent>
              </MetaItem>

              <MetaItem>
                <MetaIcon>
                  <FiCalendar />
                </MetaIcon>
                <MetaContent>
                  <MetaLabel>Срок выполнения</MetaLabel>
                  <MetaValue>{formatDate(task.dueDate)}</MetaValue>
                </MetaContent>
              </MetaItem>

              <MetaItem>
                <MetaIcon>
                  <FiClock />
                </MetaIcon>
                <MetaContent>
                  <MetaLabel>Оценка времени</MetaLabel>
                  <MetaValue>{task.estimatedHours ? `${task.estimatedHours} ч` : 'Не указано'}</MetaValue>
                </MetaContent>
              </MetaItem>

              <MetaItem>
                <MetaIcon>
                  <FiActivity />
                </MetaIcon>
                <MetaContent>
                  <MetaLabel>Фактическое время</MetaLabel>
                  <MetaValue>{task.actualHours ? `${task.actualHours} ч` : '0 ч'}</MetaValue>
                </MetaContent>
              </MetaItem>

              <MetaItem>
                <MetaIcon>
                  <FiClock />
                </MetaIcon>
                <MetaContent>
                  <MetaLabel>Создано</MetaLabel>
                  <MetaValue>{formatDateTime(task.createdAt)}</MetaValue>
                </MetaContent>
              </MetaItem>

              <MetaItem>
                <MetaIcon>
                  <FiUser />
                </MetaIcon>
                <MetaContent>
                  <MetaLabel>Обновлено</MetaLabel>
                  <MetaValue>{formatDateTime(task.updatedAt)}</MetaValue>
                </MetaContent>
              </MetaItem>
            </MetaGrid>
          </TaskInfo>

          {task.gitRepository && (
            <Section>
              <SectionTitle>
                <FiGitBranch />
                Git репозиторий
              </SectionTitle>
              <SectionContent>
                <CodeContainer>
                  <CodeBlock>{task.gitRepository}</CodeBlock>
                  <CopyButton onClick={() => copyToClipboard(task.gitRepository)}>
                    <FiCopy />
                  </CopyButton>
                </CodeContainer>
              </SectionContent>
            </Section>
          )}

          {(task.serverIp || task.serverPassword) && (
            <Section>
              <SectionTitle>
                <FiServer />
                Данные сервера
              </SectionTitle>
              <SectionContent>
                {task.serverIp && (
                  <CodeContainer>
                    <CodeBlock>IP: {task.serverIp}</CodeBlock>
                    <CopyButton onClick={() => copyToClipboard(task.serverIp)}>
                      <FiCopy />
                    </CopyButton>
                  </CodeContainer>
                )}
                {task.serverPassword && (
                  <CodeContainer style={{ marginTop: '10px' }}>
                    <CodeBlock>Пароль SSH: {showPassword ? task.serverPassword : '••••••••'}</CodeBlock>
                    <PasswordToggle onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <FiEyeOff /> : <FiEye />}
                    </PasswordToggle>
                    <CopyButton onClick={() => copyToClipboard(task.serverPassword)}>
                      <FiCopy />
                    </CopyButton>
                  </CodeContainer>
                )}
              </SectionContent>
            </Section>
          )}

          {task.sshKey && (
            <Section>
              <SectionTitle>
                <FiKey />
                SSH ключ
              </SectionTitle>
              <SectionContent>
                <CodeContainer>
                  <CodeBlock>{task.sshKey}</CodeBlock>
                  <CopyButton onClick={() => copyToClipboard(task.sshKey)}>
                    <FiCopy />
                  </CopyButton>
                </CodeContainer>
              </SectionContent>
            </Section>
          )}

          {task.technicalSpec && (
            <Section>
              <SectionTitle>
                <FiFileText />
                Техническое задание
              </SectionTitle>
              <SectionContent>
                <TextContent>{task.technicalSpec}</TextContent>
              </SectionContent>
            </Section>
          )}

          <Section>
            <SectionTitle>
              <FiPaperclip />
              Прикрепленные файлы
            </SectionTitle>
            <SectionContent>
              <FileUploadArea
                className={isDragOver ? 'dragover' : ''}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-upload').click()}
              >
                <FileUploadText>
                  Перетащите файлы сюда или нажмите для выбора
                </FileUploadText>
                <FileUploadButton>
                  <FiUpload />
                  Выбрать файлы
                </FileUploadButton>
                <input
                  id="file-upload"
                  type="file"
                  multiple
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />
              </FileUploadArea>

              {files.length > 0 && (
                <FileList>
                  {files.map((file) => (
                    <FileItem key={file.id}>
                      <FileIcon>
                        <FiFile />
                      </FileIcon>
                      <FileInfo>
                        <FileName>{file.originalFilename}</FileName>
                        <FileSize>{(file.fileSize / 1024).toFixed(1)} KB</FileSize>
                      </FileInfo>
                      <FileActions>
                        <FileActionButton onClick={() => handleFileDownload(file.id, file.originalFilename)}>
                          <FiDownload />
                        </FileActionButton>
                        <FileActionButton onClick={() => handleFileDelete(file.id)}>
                          <FiTrash2 />
                        </FileActionButton>
                      </FileActions>
                    </FileItem>
                  ))}
                </FileList>
              )}
            </SectionContent>
          </Section>
        </ModalBody>
      </ModalContent>
    </ModalOverlay>
  );
};

export default TaskModal;
