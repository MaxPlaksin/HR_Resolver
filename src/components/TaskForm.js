import React, { useState, useEffect, useMemo, useLayoutEffect } from 'react';
import styled from 'styled-components';
import { FiX, FiSave, FiCalendar, FiFlag, FiGitBranch, FiServer, FiKey, FiFileText, FiLink, FiFile, FiPlus, FiTrash2 } from 'react-icons/fi';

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
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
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

const Form = styled.form`
  padding: 24px;
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;

  &:focus {
    border-color: #4a90e2;
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
  resize: vertical;
  min-height: 80px;

  &:focus {
    border-color: #4a90e2;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
  background: white;

  &:focus {
    border-color: #4a90e2;
  }
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  ${props => props.variant === 'primary' ? `
    background: #4a90e2;
    color: white;
    
    &:hover {
      background: #357abd;
    }
  ` : `
    background: #f5f5f5;
    color: #666;
    
    &:hover {
      background: #e0e0e0;
    }
  `}
`;

const TaskForm = ({ onSave, onCancel, task = null, selectedDate = null, projectId = null, stageId = null, departmentId = null, projects = [], departments = [] }) => {
  
  // Функция для безопасного преобразования даты
  const formatDate = (date) => {
    if (!date) return '';
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) return '';
    return dateObj.toISOString().split('T')[0];
  };

  // Вычисляем начальные значения projectId и stageId с помощью useMemo
  const initialProjectId = useMemo(() => {
    // Сначала проверяем task (для редактирования)
    if (task && task.id) {
      const pid = task.projectId;
      if (pid !== null && pid !== undefined && pid !== '' && pid !== 0) {
        return String(pid);
      }
    }
    // Затем проверяем props (для создания новой задачи)
    if (projectId !== null && projectId !== undefined && projectId !== '' && projectId !== 0) {
      return String(projectId);
    }
    return '';
  }, [task?.id, task?.projectId, projectId]);
  
  const initialStageId = useMemo(() => {
    // Сначала проверяем task (для редактирования)
    if (task && task.id) {
      const sid = task.stageId;
      if (sid !== null && sid !== undefined && sid !== '' && sid !== 0) {
        return String(sid);
      }
    }
    // Затем проверяем props (для создания новой задачи)
    if (stageId !== null && stageId !== undefined && stageId !== '' && stageId !== 0) {
      return String(stageId);
    }
    return '';
  }, [task?.id, task?.stageId, stageId]);

  // Вычисляем начальные значения projectId и stageId
  const getInitialProjectId = () => {
    if (task && task.id) {
      const pid = task.projectId !== undefined ? task.projectId : (task.project_id !== undefined ? task.project_id : null);
      if (pid != null && pid !== '' && pid !== 0 && pid !== '0' && !isNaN(Number(pid))) {
        return String(pid);
      }
    }
    if (projectId != null && projectId !== '' && projectId !== 0 && projectId !== '0') {
      return String(projectId);
    }
    return '';
  };
  
  const getInitialStageId = () => {
    if (task && task.id) {
      const sid = task.stageId !== undefined ? task.stageId : (task.stage_id !== undefined ? task.stage_id : null);
      if (sid != null && sid !== '' && sid !== 0 && sid !== '0' && !isNaN(Number(sid))) {
        return String(sid);
      }
    }
    if (stageId != null && stageId !== '' && stageId !== 0 && stageId !== '0') {
      return String(stageId);
    }
    return '';
  };

  // Инициализация formData - используем пустые значения, заполним через useEffect
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    progress: 'not_started',
    startDate: '',
    dueDate: '',
    gitRepository: '',
    serverIp: '',
    serverPassword: '',
    sshKey: '',
    technicalSpec: '',
    estimatedHours: '',
    actualHours: 0,
    projectId: '',
    stageId: '',
    departmentId: '',
    links: [],
    attachments: []
  });

  const [selectedProject, setSelectedProject] = useState(null);
  const [newLink, setNewLink] = useState({ name: '', url: '' });
  const [newAttachment, setNewAttachment] = useState(null);


  // Полная инициализация formData при изменении task или props
  // Это гарантирует, что все значения правильно установлены
  useEffect(() => {
    // Для редактирования: полностью переинициализируем formData из task
    if (task && task.id) {
      // Проверяем все возможные варианты названий полей
      const pid = task.projectId !== undefined ? task.projectId : (task.project_id !== undefined ? task.project_id : null);
      const sid = task.stageId !== undefined ? task.stageId : (task.stage_id !== undefined ? task.stage_id : null);
      const did = task.departmentId !== undefined ? task.departmentId : (task.department_id !== undefined ? task.department_id : null);
      
      // Преобразуем projectId, stageId и departmentId в строки для select
      let projectIdStr = '';
      let stageIdStr = '';
      let departmentIdStr = '';
      
      // Упрощенная проверка - проверяем что это валидное число (не null, не undefined, не пустая строка)
      // Преобразуем в число и проверяем, что это положительное число
      const pidNum = pid != null && pid !== '' ? Number(pid) : null;
      const sidNum = sid != null && sid !== '' ? Number(sid) : null;
      const didNum = did != null && did !== '' ? Number(did) : null;
      
      if (pidNum != null && !isNaN(pidNum) && pidNum > 0) {
        projectIdStr = String(pidNum);
      }
      if (sidNum != null && !isNaN(sidNum) && sidNum > 0) {
        stageIdStr = String(sidNum);
      }
      if (didNum != null && !isNaN(didNum) && didNum > 0) {
        departmentIdStr = String(didNum);
      }
      
      // Принудительно обновляем formData
      const newData = {
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        progress: task.progress || 'not_started',
        startDate: formatDate(task.startDate) || '',
        dueDate: formatDate(task.dueDate) || '',
        gitRepository: task.gitRepository || '',
        serverIp: task.serverIp || '',
        serverPassword: task.serverPassword || '',
        sshKey: task.sshKey || '',
        technicalSpec: task.technicalSpec || '',
        estimatedHours: task.estimatedHours || '',
        actualHours: task.actualHours || 0,
        projectId: projectIdStr,
        stageId: stageIdStr,
        departmentId: departmentIdStr,
        links: task.links || [],
        attachments: task.attachments || []
      };
      
      // Всегда устанавливаем новые данные - принудительно
      // Используем функциональное обновление для гарантии правильного обновления
      setFormData(prev => {
        return newData;
      });
      
      // Принудительно обновляем selectedProject СРАЗУ после установки formData
      if (projectIdStr && projectIdStr !== '' && projects.length > 0) {
        const projectIdNum = parseInt(projectIdStr);
        if (!isNaN(projectIdNum) && projectIdNum > 0) {
          const project = projects.find(p => p.id === projectIdNum);
          if (project) {
            setSelectedProject(project);
          } else {
            // Пробуем через setTimeout на случай если projects еще не загружены
            setTimeout(() => {
              const projectDelayed = projects.find(p => p.id === projectIdNum);
              if (projectDelayed) {
                setSelectedProject(projectDelayed);
              }
            }, 100);
          }
        }
      }
    } else {
      // Для новой задачи: инициализируем из props и selectedDate
      const pid = projectId;
      const sid = stageId;
      const did = departmentId;
      
      const projectIdStr = (pid != null && pid !== '' && pid !== 0 && pid !== '0' && !isNaN(Number(pid)) && Number(pid) > 0) ? String(pid) : '';
      const stageIdStr = (sid != null && sid !== '' && sid !== 0 && sid !== '0' && !isNaN(Number(sid)) && Number(sid) > 0) ? String(sid) : '';
      const departmentIdStr = (did != null && did !== '' && did !== 0 && did !== '0' && !isNaN(Number(did)) && Number(did) > 0) ? String(did) : '';
      
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        progress: 'not_started',
        startDate: formatDate(selectedDate) || '',
        dueDate: formatDate(selectedDate) || '',
        gitRepository: '',
        serverIp: '',
        serverPassword: '',
        sshKey: '',
        technicalSpec: '',
        estimatedHours: '',
        actualHours: 0,
        projectId: projectIdStr,
        stageId: stageIdStr,
        departmentId: departmentIdStr,
        links: [],
        attachments: []
      });
    }
  }, [task?.id, task?.projectId, task?.project_id, task?.stageId, task?.stage_id, task?.departmentId, task?.department_id, projectId, stageId, departmentId, selectedDate, projects]);

  // Инициализация selectedProject при изменении projectId/projects
  // Этот useEffect должен срабатывать после установки formData
  useEffect(() => {
    if (formData.projectId && formData.projectId !== '' && projects.length > 0) {
      const projectIdNum = parseInt(formData.projectId);
      
      if (!isNaN(projectIdNum) && projectIdNum > 0) {
        const project = projects.find(p => p.id === projectIdNum);
        
        if (project) {
          setSelectedProject(project);
          
          // Загружаем полные данные проекта (с зашифрованными полями) для новой задачи
          if (!task || !task.id) {
            loadProjectFullData(projectIdNum);
          }
        } else {
          setSelectedProject(null);
        }
      } else {
        setSelectedProject(null);
      }
    } else {
      if (formData.projectId === '') {
        setSelectedProject(null);
      }
    }
  }, [formData.projectId, projects]);

  // Загрузка полных данных проекта (с зашифрованными полями)
  const loadProjectFullData = async (projectId) => {
    try {
      const response = await fetch(`/api/v1/projects/${projectId}`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const fullProject = await response.json();
        
        // Обновляем selectedProject с полными данными
        setSelectedProject(fullProject);
        
        // Подтягиваем данные из проекта в форму (только для новой задачи)
        if (!task || !task.id) {
          setFormData(prev => ({
            ...prev,
            gitRepository: fullProject.gitRepository || prev.gitRepository,
            serverIp: fullProject.serverIp || prev.serverIp,
            serverPassword: fullProject.serverPassword || prev.serverPassword,
            sshKey: fullProject.sshKey || prev.sshKey
          }));
        }
      }
    } catch (error) {
      console.error('Ошибка загрузки данных проекта:', error);
    }
  };


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddLink = (e) => {
    e.preventDefault();
    if (newLink.name && newLink.url) {
      setFormData(prev => ({
        ...prev,
        links: [...prev.links, { ...newLink, id: Date.now() }]
      }));
      setNewLink({ name: '', url: '' });
    }
  };

  const handleRemoveLink = (linkId) => {
    setFormData(prev => ({
      ...prev,
      links: prev.links.filter(link => link.id !== linkId)
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewAttachment(file);
    }
  };

  const handleAddAttachment = () => {
    if (newAttachment) {
      setFormData(prev => ({
        ...prev,
        attachments: [...prev.attachments, {
          id: Date.now(),
          name: newAttachment.name,
          file: newAttachment
        }]
      }));
      setNewAttachment(null);
    }
  };

  const handleRemoveAttachment = (attachmentId) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter(att => att.id !== attachmentId)
    }));
  };

  const handleProjectChange = async (e) => {
    const projectId = e.target.value;
    setFormData(prev => ({
      ...prev,
      projectId: projectId || null,
      stageId: '' // Сбрасываем стадию при смене проекта
    }));
    
    // Загружаем полные данные проекта при выборе
    if (projectId && projectId !== '') {
      const projectIdNum = parseInt(projectId);
      if (!isNaN(projectIdNum) && projectIdNum > 0) {
        await loadProjectFullData(projectIdNum);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Валидация обязательных полей
    if (!formData.title || formData.title.trim() === '') {
      alert('Название задачи обязательно для заполнения');
      return;
    }
    
    // Подготовка данных для отправки
    const taskData = {
      title: formData.title.trim(),
      description: formData.description || null,
      priority: formData.priority || 'medium',
      progress: formData.progress || 'not_started',
      startDate: formData.startDate ? new Date(formData.startDate).toISOString() : null,
      dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
      status: task?.status || 'active',
      gitRepository: formData.gitRepository || null,
      serverIp: formData.serverIp || null,
      serverPassword: formData.serverPassword || null,
      sshKey: formData.sshKey || null,
      technicalSpec: formData.technicalSpec || null,
      estimatedHours: formData.estimatedHours ? parseFloat(formData.estimatedHours) : null,
      actualHours: formData.actualHours ? parseFloat(formData.actualHours) : 0,
      projectId: formData.projectId && formData.projectId !== '' ? parseInt(formData.projectId) : null,
      stageId: formData.stageId && formData.stageId !== '' ? parseInt(formData.stageId) : null,
      departmentId: formData.departmentId && formData.departmentId !== '' ? parseInt(formData.departmentId) : null
    };
    
    // Если это новая задача (task = null), используем POST
    // Если это редактирование (task.id существует), используем PUT
    if (task && task.id) {
      onSave({ ...taskData, id: task.id });
    } else {
      onSave(taskData);
    }
  };

  return (
    <ModalOverlay>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>
            {task ? 'Редактировать задачу' : 'Новая задача'}
          </ModalTitle>
          <CloseButton onClick={onCancel}>
            <FiX />
          </CloseButton>
        </ModalHeader>

        <Form onSubmit={handleSubmit}>
          <FormGroup>
            <Label>Проект (необязательно)</Label>
            {(() => {
              console.log('TaskForm - Rendering project select:', {
                formDataProjectId: formData.projectId,
                formDataProjectIdType: typeof formData.projectId,
                selectedProject: selectedProject?.name,
                projectsCount: projects.length,
                taskProjectId: task?.projectId
              });
              return null;
            })()}
            <Select
              key={`project-select-${task?.id || 'new'}-${formData.projectId || 'empty'}`}
              name="projectId"
              value={formData.projectId || ''}
              onChange={handleProjectChange}
            >
              <option value="">Без проекта</option>
              {projects.map(project => (
                <option key={project.id} value={String(project.id)}>
                  {project.name}
                </option>
              ))}
            </Select>
          </FormGroup>

          {formData.projectId && formData.projectId !== '' && selectedProject && selectedProject.stages && selectedProject.stages.length > 0 && (
            <FormGroup>
              <Label>Стадия проекта</Label>
              <Select
                name="stageId"
                value={formData.stageId || ''}
                onChange={handleChange}
              >
                <option value="">Без стадии</option>
                {selectedProject.stages.map(stage => (
                  <option key={stage.id} value={String(stage.id)}>
                    {stage.stageTypeLabel || stage.name || stage.stageType}
                  </option>
                ))}
              </Select>
            </FormGroup>
          )}

          <FormGroup>
            <Label>Название задачи *</Label>
            <Input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Введите название задачи"
              required
            />
          </FormGroup>

          <FormGroup>
            <Label>Отдел (необязательно)</Label>
            <Select
              name="departmentId"
              value={formData.departmentId || ''}
              onChange={handleChange}
            >
              <option value="">Без отдела</option>
              {departments && departments.length > 0 ? (
                departments.map(dept => (
                  <option key={dept.id} value={String(dept.id)}>
                    {dept.name}
                  </option>
                ))
              ) : (
                <option value="" disabled>Загрузка отделов...</option>
              )}
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>Описание</Label>
            <TextArea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Описание задачи"
            />
          </FormGroup>

          <FormRow>
            <FormGroup>
              <Label>Приоритет</Label>
              <Select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="low">Низкий</option>
                <option value="medium">Средний</option>
                <option value="high">Высокий</option>
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>Степень готовности</Label>
              <Select
                name="progress"
                value={formData.progress}
                onChange={handleChange}
              >
                <option value="not_started">Не начато</option>
                <option value="in_progress">В работе</option>
                <option value="testing">Тестирование</option>
                <option value="completed">Завершено</option>
              </Select>
            </FormGroup>

            <FormGroup>
              <Label>Дата начала</Label>
              <Input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
              />
            </FormGroup>

            <FormGroup>
              <Label>Срок выполнения</Label>
              <Input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
              />
            </FormGroup>
          </FormRow>

          <FormGroup>
            <Label>Git репозиторий</Label>
            <Input
              type="url"
              name="gitRepository"
              value={formData.gitRepository}
              onChange={handleChange}
              placeholder="https://github.com/user/repository"
            />
          </FormGroup>

          <FormGroup>
            <Label>IP адрес сервера</Label>
            <Input
              type="text"
              name="serverIp"
              value={formData.serverIp}
              onChange={handleChange}
              placeholder="192.168.1.100"
            />
          </FormGroup>

          <FormGroup>
            <Label>Пароль SSH</Label>
            <Input
              type="password"
              name="serverPassword"
              value={formData.serverPassword}
              onChange={handleChange}
              placeholder="Пароль для SSH подключения"
            />
          </FormGroup>

          <FormGroup>
            <Label>SSH ключ</Label>
            <TextArea
              name="sshKey"
              value={formData.sshKey}
              onChange={handleChange}
              placeholder="ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABgQC..."
              rows={3}
            />
          </FormGroup>

          <FormGroup>
            <Label>Техническое задание</Label>
            <TextArea
              name="technicalSpec"
              value={formData.technicalSpec}
              onChange={handleChange}
              placeholder="Подробное техническое задание..."
              rows={4}
            />
          </FormGroup>

          <FormRow>
            <FormGroup>
              <Label>Оценка времени (часы)</Label>
              <Input
                type="number"
                name="estimatedHours"
                value={formData.estimatedHours}
                onChange={handleChange}
                placeholder="8"
                min="0"
                step="0.5"
              />
            </FormGroup>

            <FormGroup>
              <Label>Фактическое время (часы)</Label>
              <Input
                type="number"
                name="actualHours"
                value={formData.actualHours}
                onChange={handleChange}
                placeholder="0"
                min="0"
                step="0.5"
              />
            </FormGroup>
          </FormRow>

          <FormGroup>
            <Label>Ссылки</Label>
            {formData.links && formData.links.length > 0 && (
              <div style={{ marginBottom: '12px' }}>
                {formData.links.map(link => (
                  <div key={link.id} style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                    <Input
                      type="text"
                      value={link.name}
                      placeholder="Название ссылки"
                      style={{ flex: 1 }}
                      readOnly
                    />
                    <Input
                      type="url"
                      value={link.url}
                      placeholder="URL"
                      style={{ flex: 2 }}
                      readOnly
                    />
                    <Button
                      type="button"
                      onClick={() => handleRemoveLink(link.id)}
                      style={{ padding: '8px 12px' }}
                    >
                      <FiTrash2 />
                    </Button>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', gap: '8px' }}>
              <Input
                type="text"
                placeholder="Название ссылки"
                value={newLink.name}
                onChange={(e) => setNewLink(prev => ({ ...prev, name: e.target.value }))}
                style={{ flex: 1 }}
              />
              <Input
                type="url"
                placeholder="URL"
                value={newLink.url}
                onChange={(e) => setNewLink(prev => ({ ...prev, url: e.target.value }))}
                style={{ flex: 2 }}
              />
              <Button
                type="button"
                onClick={handleAddLink}
                variant="primary"
                style={{ padding: '8px 12px' }}
              >
                <FiPlus />
              </Button>
            </div>
          </FormGroup>

          <FormGroup>
            <Label>Файлы</Label>
            {formData.attachments && formData.attachments.length > 0 && (
              <div style={{ marginBottom: '12px' }}>
                {formData.attachments.map(att => (
                  <div key={att.id} style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                    <Input
                      type="text"
                      value={att.name}
                      readOnly
                      style={{ flex: 1 }}
                    />
                    <Button
                      type="button"
                      onClick={() => handleRemoveAttachment(att.id)}
                      style={{ padding: '8px 12px' }}
                    >
                      <FiTrash2 />
                    </Button>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', gap: '8px' }}>
              <Input
                type="file"
                onChange={handleFileChange}
                style={{ flex: 1 }}
              />
              {newAttachment && (
                <Button
                  type="button"
                  onClick={handleAddAttachment}
                  variant="primary"
                  style={{ padding: '8px 12px' }}
                >
                  <FiPlus /> Добавить
                </Button>
              )}
            </div>
          </FormGroup>

          <ButtonGroup>
            <Button type="button" onClick={onCancel}>
              <FiX />
              Отмена
            </Button>
            <Button type="submit" variant="primary">
              <FiSave />
              {task ? 'Сохранить' : 'Создать'}
            </Button>
          </ButtonGroup>
        </Form>
      </ModalContent>
    </ModalOverlay>
  );
};

export default TaskForm;