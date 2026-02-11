import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { 
  FiX, 
  FiEdit3, 
  FiTrash2, 
  FiGitBranch, 
  FiServer, 
  FiKey,
  FiFolder,
  FiFile,
  FiDownload,
  FiCheck,
  FiClock,
  FiUser,
  FiPaperclip
} from 'react-icons/fi';
import ProjectForm from './ProjectForm';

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
  width: 100%;
  max-width: 900px;
  max-height: 90vh;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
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

  ${props => props.variant === 'primary' && `
    border-color: #4a90e2;
    color: #4a90e2;
    
    &:hover {
      background: #e3f2fd;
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

const StagesList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const StageCard = styled.div`
  background: white;
  border-radius: 8px;
  padding: 16px;
  border-left: 4px solid ${props => {
    switch(props.stageType) {
      case 'idea': return '#9b59b6';
      case 'mvp': return '#3498db';
      case 'specification': return '#f39c12';
      case 'implementation': return '#4a90e2';
      case 'testing': return '#e67e22';
      case 'production': return '#27ae60';
      default: return '#95a5a6';
    }
  }};
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
`;

const StageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;

const StageName = styled.div`
  font-weight: 600;
  color: #333;
  font-size: 14px;
`;

const StageStatus = styled.span`
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  background: ${props => {
    switch(props.status) {
      case 'completed': return '#e8f5e9';
      case 'in_progress': return '#e3f2fd';
      default: return '#f5f5f5';
    }
  }};
  color: ${props => {
    switch(props.status) {
      case 'completed': return '#388e3c';
      case 'in_progress': return '#1976d2';
      default: return '#666';
    }
  }};
`;

const StageActions = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 12px;
`;

const CompleteButton = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #27ae60;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background: #229954;
  }

  &:disabled {
    background: #bdc3c7;
    cursor: not-allowed;
  }
`;

const FilesList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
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

const FileMeta = styled.div`
  font-size: 12px;
  color: #666;
`;

const ProjectModal = ({ project, onClose, onProjectUpdate, onProjectDelete, tasks = [] }) => {
  const [showEditForm, setShowEditForm] = useState(false);
  const [projectFiles, setProjectFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);

  useEffect(() => {
    if (project && project.id) {
      loadProjectFiles();
    }
  }, [project?.id]);

  const loadProjectFiles = async () => {
    if (!project || !project.id) return;
    
    setLoadingFiles(true);
    try {
      // Получаем все задачи проекта
      const projectTasks = tasks.filter(t => t.projectId === project.id);
      
      // Загружаем файлы для каждой задачи
      const allFiles = [];
      for (const task of projectTasks) {
        try {
          const response = await fetch(`/api/v1/tasks/${task.id}/files`, {
            credentials: 'include'
          });
          if (response.ok) {
            const files = await response.json();
            allFiles.push(...files.map(file => ({ ...file, taskTitle: task.title, taskId: task.id })));
          }
        } catch (error) {
          console.error(`Ошибка загрузки файлов для задачи ${task.id}:`, error);
        }
      }
      
      setProjectFiles(allFiles);
    } catch (error) {
      console.error('Ошибка загрузки файлов проекта:', error);
    } finally {
      setLoadingFiles(false);
    }
  };

  const handleEdit = () => {
    setShowEditForm(true);
  };

  const handleDelete = async () => {
    if (window.confirm('Удалить этот проект? Это действие нельзя отменить.')) {
      onProjectDelete(project.id);
      onClose();
    }
  };

  const handleCompleteStage = async (stageId) => {
    if (!window.confirm('Завершить эту стадию? Будет создана следующая стадия.')) {
      return;
    }

    try {
      const response = await fetch(`/api/v1/projects/${project.id}/stages/${stageId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (response.ok) {
        const updatedProject = await response.json();
        onProjectUpdate(updatedProject);
        // Перезагружаем файлы, так как могли появиться новые задачи
        loadProjectFiles();
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Неизвестная ошибка' }));
        alert(errorData.error || 'Ошибка завершения стадии');
      }
    } catch (error) {
      console.error('Ошибка завершения стадии:', error);
      alert('Ошибка соединения с сервером');
    }
  };

  const handleFileDownload = (file) => {
    const filePath = file.filePath || file.filename;
    const url = filePath.startsWith('/') ? filePath : `/uploads/${filePath}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = file.originalFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const getStageLabel = (stageType) => {
    const labels = {
      'idea': 'Идея',
      'mvp': 'MVP',
      'specification': 'Техническое задание',
      'implementation': 'Реализация',
      'testing': 'Тестирование',
      'production': 'Продакшен'
    };
    return labels[stageType] || stageType;
  };

  if (!project) {
    return null;
  }

  if (showEditForm) {
    return (
      <ProjectForm
        project={project}
        onSave={(updatedProject) => {
          onProjectUpdate(updatedProject);
          setShowEditForm(false);
        }}
        onCancel={() => setShowEditForm(false)}
      />
    );
  }

  const projectTasks = tasks.filter(t => t.projectId === project.id);
  const stages = project.stages || [];

  return (
    <ModalOverlay>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>{project.name}</ModalTitle>
          <ActionButtons>
            <ActionButton onClick={handleEdit}>
              <FiEdit3 />
              Редактировать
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
          {project.description && (
            <Section>
              <SectionTitle>Описание</SectionTitle>
              <SectionContent>
                <div style={{ fontSize: '14px', lineHeight: '1.6', color: '#333' }}>
                  {project.description}
                </div>
              </SectionContent>
            </Section>
          )}

          <Section>
            <SectionTitle>Информация о проекте</SectionTitle>
            <MetaGrid>
              <MetaItem>
                <MetaIcon><FiFolder /></MetaIcon>
                <MetaContent>
                  <MetaLabel>Статус</MetaLabel>
                  <MetaValue>{project.status === 'active' ? 'Активный' : 'Завершен'}</MetaValue>
                </MetaContent>
              </MetaItem>

              <MetaItem>
                <MetaIcon><FiClock /></MetaIcon>
                <MetaContent>
                  <MetaLabel>Текущая стадия</MetaLabel>
                  <MetaValue>{getStageLabel(project.currentStage)}</MetaValue>
                </MetaContent>
              </MetaItem>

              <MetaItem>
                <MetaIcon><FiUser /></MetaIcon>
                <MetaContent>
                  <MetaLabel>Создатель</MetaLabel>
                  <MetaValue>{project.creatorName || 'Не указан'}</MetaValue>
                </MetaContent>
              </MetaItem>

              <MetaItem>
                <MetaIcon><FiFolder /></MetaIcon>
                <MetaContent>
                  <MetaLabel>Задач в проекте</MetaLabel>
                  <MetaValue>{projectTasks.length}</MetaValue>
                </MetaContent>
              </MetaItem>
            </MetaGrid>
          </Section>

          <Section>
            <SectionTitle>
              <FiFolder />
              Стадии проекта
            </SectionTitle>
            <StagesList>
              {stages.map(stage => {
                const stageTasks = projectTasks.filter(t => t.stageId === stage.id);
                const canComplete = stage.status === 'in_progress' && 
                                   stage.stageType !== 'production';
                
                return (
                  <StageCard key={stage.id} stageType={stage.stageType}>
                    <StageHeader>
                      <StageName>{getStageLabel(stage.stageType)}</StageName>
                      <StageStatus status={stage.status}>
                        {stage.status === 'completed' ? 'Завершена' : 
                         stage.status === 'in_progress' ? 'В работе' : 
                         'Не начата'}
                      </StageStatus>
                    </StageHeader>
                    
                    {stage.description && (
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                        {stage.description}
                      </div>
                    )}
                    
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                      Задач в стадии: {stageTasks.length}
                    </div>

                    {stage.startDate && (
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                        Начало: {new Date(stage.startDate).toLocaleDateString('ru-RU')}
                      </div>
                    )}

                    {stage.endDate && (
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                        Завершена: {new Date(stage.endDate).toLocaleDateString('ru-RU')}
                      </div>
                    )}

                    <StageActions>
                      {canComplete && (
                        <CompleteButton onClick={() => handleCompleteStage(stage.id)}>
                          <FiCheck />
                          Завершить стадию
                        </CompleteButton>
                      )}
                    </StageActions>
                  </StageCard>
                );
              })}
            </StagesList>
          </Section>

          <Section>
            <SectionTitle>
              <FiPaperclip />
              Файлы проекта ({projectFiles.length})
            </SectionTitle>
            {loadingFiles ? (
              <SectionContent>
                <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                  Загрузка файлов...
                </div>
              </SectionContent>
            ) : projectFiles.length === 0 ? (
              <SectionContent>
                <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                  Нет файлов в проекте
                </div>
              </SectionContent>
            ) : (
              <FilesList>
                {projectFiles.map(file => (
                  <FileItem key={file.id}>
                    <FileIcon>
                      <FiFile />
                    </FileIcon>
                    <FileInfo>
                      <FileName>{file.originalFilename}</FileName>
                      <FileMeta>
                        Из задачи: {file.taskTitle} • 
                        Размер: {(file.fileSize / 1024).toFixed(1)} KB • 
                        {new Date(file.uploadedAt).toLocaleDateString('ru-RU')}
                      </FileMeta>
                    </FileInfo>
                    <ActionButton onClick={() => handleFileDownload(file)}>
                      <FiDownload />
                      Скачать
                    </ActionButton>
                  </FileItem>
                ))}
              </FilesList>
            )}
          </Section>
        </ModalBody>
      </ModalContent>
    </ModalOverlay>
  );
};

export default ProjectModal;

