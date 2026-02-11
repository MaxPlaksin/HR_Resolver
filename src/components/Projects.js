import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { 
  FiFolder, 
  FiPlus, 
  FiSearch, 
  FiFilter, 
  FiCalendar, 
  FiFlag,
  FiChevronRight,
  FiChevronDown,
  FiEdit,
  FiTrash2,
  FiLock,
  FiUnlock,
  FiMessageCircle,
  FiGitBranch,
  FiServer,
  FiKey
} from 'react-icons/fi';
import TaskItem from './TaskItem';
import MessagesModal from './MessagesModal';
import ProjectModal from './ProjectModal';

const ProjectsContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
  overflow: hidden;
`;

const ProjectsContent = styled.div`
  flex: 1;
  padding: 20px;
  overflow-y: auto;
`;

const StatsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 20px;
`;

const StatCard = styled.div`
  background: white;
  border-radius: 6px;
  padding: 12px 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  gap: 10px;
`;

const StatIcon = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: white;
  background: ${props => props.color || '#4a90e2'};
  flex-shrink: 0;
`;

const StatContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const StatValue = styled.div`
  font-size: 18px;
  font-weight: 700;
  color: #333;
  margin-bottom: 2px;
  line-height: 1.2;
`;

const StatLabel = styled.div`
  font-size: 11px;
  color: #666;
  line-height: 1.2;
`;

const ProjectsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const ProjectCard = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  overflow: hidden;
`;

const ProjectHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: background-color 0.2s;

  &:hover {
    background: #fafafa;
  }
`;

const ProjectHeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
`;

const ProjectIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #4a90e2;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
`;

const ProjectInfo = styled.div`
  flex: 1;
`;

const ProjectName = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 4px 0;
`;

const ProjectMeta = styled.div`
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #666;
`;

const ProjectActions = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const ActionButton = styled.button`
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: white;
  color: #666;
  font-size: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
  position: relative;

  &:hover {
    background: #f5f5f5;
    border-color: #4a90e2;
    color: #4a90e2;
  }

  ${props => props.danger && `
    &:hover {
      background: #fee;
      border-color: #e74c3c;
      color: #e74c3c;
    }
  `}
`;

const MessageBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  font-size: 10px;
  font-weight: 600;
  background: ${props => props.hasUnread ? '#e74c3c' : '#999'};
  color: white;
  margin-left: 4px;
`;

const ProjectBody = styled.div`
  display: ${props => props.expanded ? 'block' : 'none'};
  padding: 20px;
  background: #fafafa;
`;

const StagesContainer = styled.div`
  margin-bottom: 20px;
`;

const getStageColor = (stageType, status) => {
  // Если стадия завершена, используем зеленый
  if (status === 'completed') {
    return '#27ae60';
  }
  
  // Разные цвета для разных типов стадий
  switch(stageType) {
    case 'idea':
      return '#9b59b6'; // Фиолетовый для идеи
    case 'mvp':
      return '#3498db'; // Синий для MVP
    case 'specification':
      return '#f39c12'; // Оранжевый для ТЗ
    case 'implementation':
      return '#4a90e2'; // Голубой для реализации
    case 'testing':
      return '#e67e22'; // Оранжево-красный для тестирования
    case 'production':
      return '#27ae60'; // Зеленый для продакшена
    default:
      return '#95a5a6'; // Серый по умолчанию
  }
};

const StageItem = styled.div`
  background: white;
  border-radius: 6px;
  padding: 12px 16px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-left: 4px solid ${props => getStageColor(props.stageType, props.status)};
  background: ${props => {
    const color = getStageColor(props.stageType, props.status);
    // Легкий оттенок фона в цвет стадии
    return props.status === 'in_progress' 
      ? `${color}10` // 10% прозрачности для активных стадий
      : 'white';
  }};
`;

const StageInfo = styled.div`
  flex: 1;
`;

const StageName = styled.div`
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
`;

const StageMeta = styled.div`
  font-size: 12px;
  color: #666;
`;

const TasksInStage = styled.div`
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e0e0e0;
`;

const AddProjectButton = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  margin-bottom: 20px;

  &:hover {
    background: #357abd;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #666;
  background: white;
  border-radius: 8px;
`;

const EmptyIcon = styled.div`
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
`;

const EmptyText = styled.p`
  font-size: 16px;
  line-height: 1.5;
`;

const StageBadge = styled.span`
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  background: ${props => {
    switch(props.stage) {
      case 'idea': return '#e3f2fd';
      case 'mvp': return '#fff3e0';
      case 'specification': return '#f3e5f5';
      case 'implementation': return '#e8f5e9';
      case 'testing': return '#fff9c4';
      case 'production': return '#e0f2f1';
      default: return '#f5f5f5';
    }
  }};
  color: ${props => {
    switch(props.stage) {
      case 'idea': return '#1976d2';
      case 'mvp': return '#f57c00';
      case 'specification': return '#7b1fa2';
      case 'implementation': return '#388e3c';
      case 'testing': return '#fbc02d';
      case 'production': return '#00796b';
      default: return '#666';
    }
  }};
`;

const Projects = ({ tasks, onTaskSelect, selectedTask, onCreateTask, onCreateProject, user, projects: propsProjects = [] }) => {
  const [projects, setProjects] = useState(propsProjects);
  // По умолчанию разворачиваем все проекты, чтобы видеть задачи
  const [expandedProjects, setExpandedProjects] = useState(() => {
    const expanded = new Set();
    propsProjects.forEach(p => expanded.add(p.id));
    return expanded;
  });
  // Состояние для развернутых стадий (чтобы видеть задачи в стадиях)
  const [expandedStages, setExpandedStages] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const response = await fetch('/api/v1/projects', {
        credentials: 'include'
      });
      if (response.ok) {
        const projectsData = await response.json();
        setProjects(projectsData);
        // Разворачиваем все проекты по умолчанию
        const expanded = new Set();
        projectsData.forEach(p => expanded.add(p.id));
        setExpandedProjects(expanded);
        // Разворачиваем все стадии по умолчанию, чтобы видеть задачи
        const expandedStagesSet = new Set();
        projectsData.forEach(project => {
          if (project.stages) {
            project.stages.forEach(stage => {
              expandedStagesSet.add(`${project.id}-${stage.id}`);
            });
          }
        });
        setExpandedStages(expandedStagesSet);
      }
    } catch (error) {
      console.error('Ошибка загрузки проектов:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleProject = (projectId) => {
    const newExpanded = new Set(expandedProjects);
    if (newExpanded.has(projectId)) {
      newExpanded.delete(projectId);
    } else {
      newExpanded.add(projectId);
    }
    setExpandedProjects(newExpanded);
  };

  const handleCreateProject = () => {
    if (onCreateProject) {
      onCreateProject();
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Вы уверены, что хотите удалить проект?')) {
      return;
    }

    try {
      const response = await fetch(`/api/v1/projects/${projectId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        loadProjects();
      } else {
        const error = await response.json();
        alert(error.error || 'Ошибка удаления проекта');
      }
    } catch (error) {
      console.error('Ошибка удаления проекта:', error);
      alert('Ошибка удаления проекта');
    }
  };

  const [showMessagesModal, setShowMessagesModal] = useState(false);
  const [selectedProjectForMessages, setSelectedProjectForMessages] = useState(null);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [messagesCounts, setMessagesCounts] = useState({}); // {projectId: {total: number, unread: number}}

  const handleSendMessage = (project) => {
    setSelectedProjectForMessages(project);
    setShowMessagesModal(true);
  };

  const loadMessagesCounts = async () => {
    if (!user) return;
    
    const counts = {};
    for (const project of projects) {
      try {
        const response = await fetch(`/api/v1/messages/project/${project.id}/count`, {
          credentials: 'include'
        });
        if (response.ok) {
          const data = await response.json();
          counts[project.id] = data;
        }
      } catch (error) {
        console.error(`Ошибка загрузки количества сообщений для проекта ${project.id}:`, error);
      }
    }
    setMessagesCounts(counts);
  };

  useEffect(() => {
    if (projects.length > 0 && user) {
      loadMessagesCounts();
      // Обновляем счетчики каждые 30 секунд
      const interval = setInterval(loadMessagesCounts, 30000);
      return () => clearInterval(interval);
    }
  }, [projects, user]);

  const getStageLabel = (stageType) => {
    const labels = {
      'idea': 'Идея',
      'mvp': 'MVP',
      'specification': 'ТЗ',
      'implementation': 'Реализация',
      'testing': 'Тестирование',
      'production': 'Продакшен'
    };
    return labels[stageType] || stageType;
  };

  const getStageTasks = (projectId, stageId) => {
    return tasks.filter(task => {
      // Проверяем projectId (может быть как projectId, так и project_id)
      const taskProjectId = task.projectId !== undefined ? task.projectId : (task.project_id !== undefined ? task.project_id : null);
      // Проверяем stageId (может быть как stageId, так и stage_id)
      const taskStageId = task.stageId !== undefined ? task.stageId : (task.stage_id !== undefined ? task.stage_id : null);
      // Сравниваем с учетом возможных null значений
      return taskProjectId != null && taskStageId != null && 
             Number(taskProjectId) === Number(projectId) && 
             Number(taskStageId) === Number(stageId);
    });
  };

  const totalProjects = projects.length;
  const activeProjects = projects.filter(p => p.status === 'active').length;
  const totalTasks = tasks.length;
  const projectTasks = tasks.filter(t => t.projectId).length;

  if (loading) {
    return (
      <ProjectsContainer>
        <ProjectsContent>
          <EmptyState>
            <EmptyText>Загрузка проектов...</EmptyText>
          </EmptyState>
        </ProjectsContent>
      </ProjectsContainer>
    );
  }

  return (
    <ProjectsContainer>
      <ProjectsContent>
        <StatsContainer>
          <StatCard>
            <StatIcon color="#4a90e2">
              <FiFolder />
            </StatIcon>
            <StatContent>
              <StatValue>{totalProjects}</StatValue>
              <StatLabel>Проектов</StatLabel>
            </StatContent>
          </StatCard>

          <StatCard>
            <StatIcon color="#27ae60">
              <FiFlag />
            </StatIcon>
            <StatContent>
              <StatValue>{activeProjects}</StatValue>
              <StatLabel>Активных</StatLabel>
            </StatContent>
          </StatCard>

          <StatCard>
            <StatIcon color="#f39c12">
              <FiCalendar />
            </StatIcon>
            <StatContent>
              <StatValue>{projectTasks}</StatValue>
              <StatLabel>Задач в проектах</StatLabel>
            </StatContent>
          </StatCard>

          <StatCard>
            <StatIcon color="#95a5a6">
              <FiFolder />
            </StatIcon>
            <StatContent>
              <StatValue>{totalTasks}</StatValue>
              <StatLabel>Всего задач</StatLabel>
            </StatContent>
          </StatCard>
        </StatsContainer>

        <AddProjectButton onClick={handleCreateProject}>
          <FiPlus />
          Создать проект
        </AddProjectButton>

        <ProjectsList>
          {projects.length === 0 ? (
            <EmptyState>
              <EmptyIcon>📁</EmptyIcon>
              <EmptyText>
                Нет проектов. Создайте первый проект для начала работы.
              </EmptyText>
            </EmptyState>
          ) : (
            projects.map(project => (
              <ProjectCard key={project.id}>
                <ProjectHeader>
                  <ProjectHeaderLeft>
                    <div onClick={() => toggleProject(project.id)} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                      {expandedProjects.has(project.id) ? (
                        <FiChevronDown style={{ fontSize: '18px', color: '#666' }} />
                      ) : (
                        <FiChevronRight style={{ fontSize: '18px', color: '#666' }} />
                      )}
                    </div>
                    <ProjectIcon>
                      <FiFolder />
                    </ProjectIcon>
                    <ProjectInfo>
                      <ProjectName 
                        onClick={() => {
                          setSelectedProject(project);
                          setShowProjectModal(true);
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        {project.name}
                      </ProjectName>
                      <ProjectMeta>
                        <span>Стадия: <StageBadge stage={project.currentStage}>{project.currentStageLabel}</StageBadge></span>
                        <span>Задач: {project.tasksCount}</span>
                        {project.hasGitRepository && <span><FiGitBranch /> Git</span>}
                        {project.hasServerData && <span><FiServer /> Сервер</span>}
                        {project.hasApiTokens && <span><FiKey /> API</span>}
                      </ProjectMeta>
                    </ProjectInfo>
                  </ProjectHeaderLeft>
                  <ProjectActions onClick={(e) => e.stopPropagation()}>
                    <ActionButton onClick={() => handleSendMessage(project)}>
                      <FiMessageCircle />
                      Написать
                      {messagesCounts[project.id] && messagesCounts[project.id].total > 0 && (
                        <MessageBadge hasUnread={messagesCounts[project.id].unread > 0}>
                          {messagesCounts[project.id].unread > 0 
                            ? messagesCounts[project.id].unread 
                            : messagesCounts[project.id].total}
                        </MessageBadge>
                      )}
                    </ActionButton>
                    {user && (user.role === 'admin' || user.role === 'manager') && (
                      <ActionButton danger onClick={() => handleDeleteProject(project.id)}>
                        <FiTrash2 />
                        Удалить
                      </ActionButton>
                    )}
                  </ProjectActions>
                </ProjectHeader>

                <ProjectBody expanded={expandedProjects.has(project.id)}>
                  {project.description && (
                    <div style={{ marginBottom: '20px', color: '#666', fontSize: '14px' }}>
                      {project.description}
                    </div>
                  )}

                  <StagesContainer>
                    <h4 style={{ marginBottom: '12px', fontSize: '14px', fontWeight: '600', color: '#333' }}>
                      Стадии проекта:
                    </h4>
                    {project.stages && project.stages.map(stage => {
                      const stageTasks = getStageTasks(project.id, stage.id);
                      const stageKey = `${project.id}-${stage.id}`;
                      const isStageExpanded = expandedStages.has(stageKey);
                      
                      return (
                        <StageItem 
                          key={stage.id} 
                          status={stage.status} 
                          stageType={stage.stageType || stage.stage_type}
                          onClick={() => {
                            const newExpanded = new Set(expandedStages);
                            if (isStageExpanded) {
                              newExpanded.delete(stageKey);
                            } else {
                              newExpanded.add(stageKey);
                            }
                            setExpandedStages(newExpanded);
                          }}
                          style={{ cursor: 'pointer' }}
                        >
                          <StageInfo>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                              <StageName>
                                {stage.stageTypeLabel} {stage.status === 'completed' && '✓'}
                              </StageName>
                              {stageTasks.length > 0 && (
                                <span style={{ fontSize: '12px', color: '#4a90e2', fontWeight: '600' }}>
                                  ({stageTasks.length} {stageTasks.length === 1 ? 'задача' : 'задач'})
                                </span>
                              )}
                            </div>
                            <StageMeta>
                              {stage.startDate && `Начало: ${new Date(stage.startDate).toLocaleDateString('ru-RU')}`}
                              {stage.startDate && stage.endDate && ' | '}
                              {stage.endDate && `Окончание: ${new Date(stage.endDate).toLocaleDateString('ru-RU')}`}
                              {!stage.startDate && !stage.endDate && 'Стадия не начата'}
                            </StageMeta>
                            <div style={{ marginTop: '8px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <ActionButton
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (onCreateTask) {
                                    onCreateTask(null, project.id, stage.id);
                                  }
                                }}
                                style={{ fontSize: '11px', padding: '4px 8px' }}
                              >
                                <FiPlus style={{ fontSize: '12px' }} />
                                Добавить задачу
                              </ActionButton>
                              {stageTasks.length > 0 && (
                                <span style={{ fontSize: '11px', color: '#666', cursor: 'pointer' }}>
                                  {isStageExpanded ? 'Скрыть задачи' : 'Показать задачи'}
                                </span>
                              )}
                            </div>
                            {isStageExpanded && stageTasks.length > 0 && (
                              <TasksInStage>
                                {stageTasks.map(task => (
                                  <TaskItem
                                    key={task.id}
                                    task={task}
                                    isSelected={selectedTask?.id === task.id}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onTaskSelect(task);
                                    }}
                                    compact
                                  />
                                ))}
                              </TasksInStage>
                            )}
                            {isStageExpanded && stageTasks.length === 0 && (
                              <div style={{ marginTop: '12px', padding: '12px', background: '#f8f9fa', borderRadius: '6px', fontSize: '13px', color: '#666' }}>
                                В этой стадии пока нет задач
                              </div>
                            )}
                          </StageInfo>
                        </StageItem>
                      );
                    })}
                  </StagesContainer>
                </ProjectBody>
              </ProjectCard>
            ))
          )}
        </ProjectsList>

      </ProjectsContent>

      {showProjectModal && selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => {
            setShowProjectModal(false);
            setSelectedProject(null);
          }}
          onProjectUpdate={(updatedProject) => {
            setProjects(projects.map(p => p.id === updatedProject.id ? updatedProject : p));
            setSelectedProject(updatedProject);
            loadProjects(); // Перезагружаем проекты
          }}
          onProjectDelete={(projectId) => {
            setProjects(projects.filter(p => p.id !== projectId));
            setShowProjectModal(false);
            setSelectedProject(null);
            loadProjects(); // Перезагружаем проекты
          }}
          tasks={tasks}
        />
      )}

      {showMessagesModal && selectedProjectForMessages && (
        <MessagesModal
          projectId={selectedProjectForMessages.id}
          projectName={selectedProjectForMessages.name}
          onClose={() => {
            setShowMessagesModal(false);
            setSelectedProjectForMessages(null);
            // Обновляем счетчики после закрытия модального окна
            loadMessagesCounts();
          }}
          user={user}
        />
      )}
    </ProjectsContainer>
  );
};

export default Projects;
