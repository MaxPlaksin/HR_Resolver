import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FiMenu, FiX } from 'react-icons/fi';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Projects from './components/Projects';
import Settings from './components/Settings';
import UserManagement from './components/UserManagement';
import TaskModal from './components/TaskModal';
import TaskForm from './components/TaskForm';
import ProjectForm from './components/ProjectForm';
import Login from './components/Login';
import AIChat from './components/AIChat';
import { TaskProvider } from './contexts/TaskContext';

const AppContainer = styled.div`
  display: flex;
  height: 100vh;
  background-color: #f5f5f5;
  
  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  margin-left: 250px;
  
  @media (max-width: 768px) {
    margin-left: 0;
    width: 100%;
  }
`;

const ContentArea = styled.div`
  flex: 1;
  overflow: hidden;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f5f5f5;
`;

const LoadingText = styled.div`
  font-size: 18px;
  color: #666;
`;

const MobileMenuButton = styled.button`
  display: none;
  position: fixed;
  top: 15px;
  left: 15px;
  z-index: 101;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 10px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  
  @media (max-width: 768px) {
    display: block;
  }
`;

const MobileOverlay = styled.div`
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 99;
  
  @media (max-width: 768px) {
    display: ${props => props.isOpen ? 'block' : 'none'};
  }
`;

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedStageId, setSelectedStageId] = useState(null);
  const [taskFormProjectId, setTaskFormProjectId] = useState(null);
  const [taskFormStageId, setTaskFormStageId] = useState(null);
  const [taskFormDepartmentId, setTaskFormDepartmentId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Проверка авторизации при загрузке
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        loadTasks();
        loadProjects();
        loadDepartments();
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Ошибка проверки авторизации:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const loadTasks = async () => {
    try {
      const response = await fetch('/api/v1/tasks', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const tasksData = await response.json();
        
        
        setTasks(tasksData.map(task => ({
          ...task,
          startDate: task.startDate ? new Date(task.startDate) : null,
          dueDate: task.dueDate ? new Date(task.dueDate) : null,
          createdAt: new Date(task.createdAt),
          updatedAt: new Date(task.updatedAt)
        })));
      } else {
        console.error('Ошибка загрузки задач');
        const errorData = await response.json().catch(() => ({ error: 'Неизвестная ошибка' }));
        console.error('Детали ошибки:', errorData);
      }
    } catch (error) {
      console.error('Ошибка загрузки задач:', error);
    }
  };

  const loadProjects = async () => {
    try {
      const response = await fetch('/api/v1/projects', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const projectsData = await response.json();
        setProjects(projectsData);
      } else {
        console.error('Ошибка загрузки проектов');
        const errorData = await response.json().catch(() => ({ error: 'Неизвестная ошибка' }));
        console.error('Детали ошибки:', errorData);
      }
    } catch (error) {
      console.error('Ошибка загрузки проектов:', error);
    }
  };

  const loadDepartments = async () => {
    try {
      const response = await fetch('/api/v1/departments', {
        credentials: 'include'
      });
      if (response.ok) {
        const departmentsData = await response.json();
        setDepartments(departmentsData);
      } else {
        console.error('Ошибка загрузки отделов');
      }
    } catch (error) {
      console.error('Ошибка загрузки отделов:', error);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
    loadTasks();
    loadProjects();
    loadDepartments();
  };

  // Перезагружаем отделы при изменении пользователя
  useEffect(() => {
    if (user) {
      loadDepartments();
    }
  }, [user]);

  const handleUserUpdate = (updatedUser) => {
    setUser(updatedUser);
  };

  const handleLogout = () => {
    setUser(null);
    setTasks([]);
  };

  const handleTaskSelect = (task) => {
    setSelectedTask(task);
    setShowTaskModal(true);
  };

  const handleTaskUpdate = async (updatedTask) => {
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
        const taskData = await response.json();
        
        // Загружаем новые файлы, если они есть
        if (attachments && attachments.length > 0) {
          for (const attachment of attachments) {
            // Проверяем, что это новый файл (не из БД)
            if (attachment.file && !attachment.id) {
              await uploadFileToTask(updatedTask.id, attachment.file);
            }
          }
        }
        
        const taskWithDates = {
          ...taskData,
          startDate: taskData.startDate ? new Date(taskData.startDate) : null,
          dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
          createdAt: new Date(taskData.createdAt),
          updatedAt: new Date(taskData.updatedAt)
        };
        setTasks(tasks.map(task => 
          task.id === updatedTask.id ? taskWithDates : task
        ));
        if (selectedTask && selectedTask.id === updatedTask.id) {
          setSelectedTask(taskWithDates);
        }
        // Перезагружаем задачи для получения актуального списка
        loadTasks();
      } else {
        const errorText = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText || 'Неизвестная ошибка' };
        }
        console.error('Ошибка обновления задачи:', errorData);
        alert(errorData.error || `Ошибка обновления задачи (${response.status})`);
      }
    } catch (error) {
      console.error('Ошибка обновления задачи:', error);
      alert(`Ошибка соединения с сервером: ${error.message}`);
    }
  };

  const handleTaskCreate = async (newTask) => {
    try {
      // Очищаем лишние поля, которые не нужны бэкенду
      const { links, attachments, ...taskPayload } = newTask;
      
      // Валидация обязательных полей
      if (!taskPayload.title || taskPayload.title.trim() === '') {
        alert('Название задачи обязательно для заполнения');
        return;
      }

      const response = await fetch('/api/v1/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(taskPayload)
      });

      if (response.ok) {
        const taskData = await response.json();
        const taskId = taskData.id;
        
        // Загружаем файлы, если они есть
        if (attachments && attachments.length > 0) {
          for (const attachment of attachments) {
            if (attachment.file) {
              await uploadFileToTask(taskId, attachment.file);
            }
          }
        }
        
        const taskWithDates = {
          ...taskData,
          startDate: taskData.startDate ? new Date(taskData.startDate) : null,
          dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
          createdAt: new Date(taskData.createdAt),
          updatedAt: new Date(taskData.updatedAt)
        };
        setTasks([...tasks, taskWithDates]);
        setShowTaskForm(false);
        setTaskFormProjectId(null);
        setTaskFormStageId(null);
        setSelectedProject(null);
        setSelectedStageId(null);
        setSelectedDate(null);
        
        // Перезагружаем задачи для получения актуального списка
        loadTasks();
        loadProjects();
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Неизвестная ошибка' }));
        alert(errorData.error || 'Ошибка создания задачи');
        console.error('Ошибка создания задачи:', errorData);
      }
    } catch (error) {
      console.error('Ошибка создания задачи:', error);
      alert('Ошибка соединения с сервером. Проверьте подключение к интернету.');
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
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Неизвестная ошибка' }));
        console.error('Ошибка загрузки файла:', errorData);
      }
    } catch (error) {
      console.error('Ошибка загрузки файла:', error);
    }
  };

  const handleTaskDelete = async (taskId) => {
    try {
      const response = await fetch(`/api/v1/tasks/${taskId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        setTasks(tasks.filter(task => task.id !== taskId));
        if (selectedTask && selectedTask.id === taskId) {
          setSelectedTask(null);
          setShowTaskModal(false);
        }
        // Перезагружаем задачи для получения актуального списка
        loadTasks();
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Неизвестная ошибка' }));
        alert(errorData.error || 'Ошибка удаления задачи');
        console.error('Ошибка удаления задачи:', errorData);
      }
    } catch (error) {
      console.error('Ошибка удаления задачи:', error);
      alert('Ошибка соединения с сервером. Проверьте подключение к интернету.');
    }
  };

  const handleCreateTask = (selectedDate = null, projectId = null, stageId = null, departmentId = null) => {
    // Все авторизованные пользователи могут создавать задачи
    if (!user) {
      alert('Необходимо войти в систему');
      return;
    }
    
    // Сначала закрываем форму, если она открыта
    setShowTaskForm(false);
    
    // Устанавливаем projectId, stageId и departmentId для формы напрямую
    setTaskFormProjectId(projectId);
    setTaskFormStageId(stageId);
    setTaskFormDepartmentId(departmentId);
    
    // Также устанавливаем selectedProject для совместимости
    if (projectId) {
      const project = projects.find(p => p.id === projectId);
      setSelectedProject(project);
      setSelectedStageId(stageId);
    } else {
      setSelectedProject(null);
      setSelectedStageId(null);
    }
    
    setSelectedDate(selectedDate);
    
    // Открываем форму после обновления state
    setShowTaskForm(true);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            tasks={tasks}
            onTaskSelect={handleTaskSelect}
            selectedTask={selectedTask}
            onCreateTask={handleCreateTask}
            user={user}
            projects={projects}
          />
        );
      case 'projects':
        return (
          <Projects
            tasks={tasks}
            onTaskSelect={handleTaskSelect}
            selectedTask={selectedTask}
            onCreateTask={handleCreateTask}
            onCreateProject={() => {
              setSelectedProject(null);
              setShowProjectForm(true);
            }}
            user={user}
            projects={projects}
          />
        );
      case 'settings':
        return (
          <Settings
            user={user}
            onUserUpdate={handleUserUpdate}
          />
        );
      case 'users':
        return user && user.role === 'admin' ? (
          <UserManagement currentUser={user} />
        ) : (
          <Dashboard
            tasks={tasks}
            onTaskSelect={handleTaskSelect}
            selectedTask={selectedTask}
            onCreateTask={handleCreateTask}
            user={user}
          />
        );
      default:
        return (
          <Dashboard
            tasks={tasks}
            onTaskSelect={handleTaskSelect}
            selectedTask={selectedTask}
            onCreateTask={handleCreateTask}
            user={user}
          />
        );
    }
  };

  // Показываем загрузку
  if (loading) {
    return (
      <LoadingContainer>
        <LoadingText>Загрузка...</LoadingText>
      </LoadingContainer>
    );
  }

  // Показываем форму входа если пользователь не авторизован
  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <TaskProvider value={{ tasks, handleTaskUpdate, handleTaskCreate, handleTaskDelete }}>
      <AppContainer>
        <MobileMenuButton onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <FiX /> : <FiMenu />}
        </MobileMenuButton>
        <MobileOverlay isOpen={sidebarOpen} onClick={() => setSidebarOpen(false)} />
        <Sidebar 
          activeTab={activeTab} 
          onTabChange={(tab) => {
            setActiveTab(tab);
            setSidebarOpen(false);
          }} 
          user={user} 
          onLogout={handleLogout} 
          tasks={tasks}
          isOpen={sidebarOpen}
        />
        <MainContent>
          <ContentArea>
            {renderContent()}
          </ContentArea>
        </MainContent>
        
        {showTaskModal && (
          <TaskModal
            task={selectedTask}
            onClose={() => setShowTaskModal(false)}
            onTaskUpdate={handleTaskUpdate}
            onTaskDelete={handleTaskDelete}
            onNavigateToProject={(projectId) => {
              setActiveTab('projects');
              // Можно добавить автоматическое раскрытие проекта
            }}
            user={user}
            projects={projects}
            departments={departments}
          />
        )}
        
        {showTaskForm && (
          <TaskForm
            key={`task-form-${taskFormProjectId || 'new'}-${taskFormStageId || 'new'}-${taskFormDepartmentId || 'new'}-${Date.now()}`}
            onSave={handleTaskCreate}
            onCancel={() => {
              setShowTaskForm(false);
              setSelectedDate(null);
              setSelectedProject(null);
              setSelectedStageId(null);
              setTaskFormProjectId(null);
              setTaskFormStageId(null);
              setTaskFormDepartmentId(null);
            }}
            user={user}
            selectedDate={selectedDate}
            projectId={taskFormProjectId}
            stageId={taskFormStageId}
            departmentId={taskFormDepartmentId}
            projects={projects}
            departments={departments}
            task={null}
          />
        )}
        
        {showProjectForm && (
          <ProjectForm
            project={selectedProject}
            onSave={(project) => {
              setShowProjectForm(false);
              setSelectedProject(null);
              // Перезагружаем страницу для обновления списка проектов
              window.location.reload();
            }}
            onCancel={() => {
              setShowProjectForm(false);
              setSelectedProject(null);
            }}
          />
        )}
      </AppContainer>
      
      {/* AI Chat - доступен для менеджеров и админов */}
      {(user && (user.role === 'manager' || user.role === 'admin')) && (
        <AIChat onTaskCreate={handleCreateTask} user={user} projects={projects} departments={departments} />
      )}
    </TaskProvider>
  );
}

export default App;