import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FiX, FiSave, FiLock, FiUnlock, FiGitBranch, FiServer, FiKey, FiPlus } from 'react-icons/fi';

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
  max-width: 800px;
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

  &:focus {
    border-color: #4a90e2;
    outline: none;
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 12px 15px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 16px;
  resize: vertical;
  min-height: 100px;
  transition: border-color 0.3s ease;

  &:focus {
    border-color: #4a90e2;
    outline: none;
  }
`;

const Section = styled.div`
  margin-bottom: 30px;
  padding: 20px;
  background: #fafafa;
  border-radius: 8px;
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

const ToggleButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: ${props => props.active ? '#4a90e2' : 'white'};
  color: ${props => props.active ? 'white' : '#666'};
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  margin-bottom: 12px;
  transition: all 0.2s;

  &:hover {
    background: ${props => props.active ? '#357abd' : '#f5f5f5'};
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
`;

const Button = styled.button`
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  border: none;

  ${props => props.primary && `
    background: #4a90e2;
    color: white;

    &:hover {
      background: #357abd;
    }
  `}

  ${props => props.secondary && `
    background: #f8f9fa;
    color: #666;
    border: 1px solid #e0e0e0;

    &:hover {
      background: #e9ecef;
    }
  `}
`;

const ProjectForm = ({ project, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    currentStage: 'idea',
    showGit: false,
    showServer: false,
    showApiTokens: false,
    gitRepository: '',
    gitUsername: '',
    gitToken: '',
    serverIp: '',
    serverDomain: '',
    serverUsername: '',
    serverPassword: '',
    sshKey: '',
    apiTokens: {}
  });

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name || '',
        description: project.description || '',
        currentStage: project.currentStage || 'idea',
        showGit: !!project.gitRepository,
        showServer: !!project.serverIp,
        showApiTokens: !!project.apiTokens,
        gitRepository: project.gitRepository || '',
        gitUsername: project.gitUsername || '',
        gitToken: project.gitToken || '',
        serverIp: project.serverIp || '',
        serverDomain: project.serverDomain || '',
        serverUsername: project.serverUsername || '',
        serverPassword: project.serverPassword || '',
        sshKey: project.sshKey || '',
        apiTokens: project.apiTokens || {}
      });
    }
  }, [project]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleApiTokenChange = (apiName, value) => {
    setFormData(prev => ({
      ...prev,
      apiTokens: {
        ...prev.apiTokens,
        [apiName]: value
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const projectData = {
      name: formData.name,
      description: formData.description,
      currentStage: formData.currentStage,
      gitRepository: formData.showGit ? formData.gitRepository : null,
      gitUsername: formData.showGit ? formData.gitUsername : null,
      gitToken: formData.showGit ? formData.gitToken : null,
      serverIp: formData.showServer ? formData.serverIp : null,
      serverDomain: formData.showServer ? formData.serverDomain : null,
      serverUsername: formData.showServer ? formData.serverUsername : null,
      serverPassword: formData.showServer ? formData.serverPassword : null,
      sshKey: formData.showServer ? formData.sshKey : null,
      apiTokens: formData.showApiTokens ? formData.apiTokens : null
    };

    try {
      const url = project 
        ? `/api/v1/projects/${project.id}`
        : '/api/v1/projects';
      
      const method = project ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(projectData)
      });

      if (response.ok) {
        const savedProject = await response.json();
        onSave(savedProject);
      } else {
        // Проверяем, что ответ действительно JSON
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const error = await response.json();
          alert(error.error || 'Ошибка сохранения проекта');
        } else {
          // Если ответ не JSON, читаем как текст
          const text = await response.text();
          console.error('Ошибка сервера (не JSON):', text);
          alert(`Ошибка сохранения проекта: ${response.status} ${response.statusText}`);
        }
      }
    } catch (error) {
      console.error('Ошибка сохранения проекта:', error);
      alert('Ошибка соединения с сервером');
    }
  };

  return (
    <ModalOverlay onClick={onCancel}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>{project ? 'Редактировать проект' : 'Создать проект'}</ModalTitle>
          <CloseButton onClick={onCancel}>
            <FiX />
          </CloseButton>
        </ModalHeader>

        <Form onSubmit={handleSubmit}>
          <FormGroup>
            <Label htmlFor="name">Название проекта *</Label>
            <Input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="description">Описание</Label>
            <TextArea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
            />
          </FormGroup>

          <Section>
            <SectionTitle>
              <FiGitBranch />
              Git репозиторий
            </SectionTitle>
            <ToggleButton
              type="button"
              active={formData.showGit}
              onClick={() => setFormData(prev => ({ ...prev, showGit: !prev.showGit }))}
            >
              {formData.showGit ? <FiUnlock /> : <FiLock />}
              {formData.showGit ? 'Скрыть' : 'Добавить'} Git данные
            </ToggleButton>
            {formData.showGit && (
              <>
                <FormGroup>
                  <Label htmlFor="gitRepository">URL репозитория</Label>
                  <Input
                    type="text"
                    id="gitRepository"
                    name="gitRepository"
                    value={formData.gitRepository}
                    onChange={handleChange}
                    placeholder="https://github.com/user/repo.git"
                  />
                </FormGroup>
                <FormGroup>
                  <Label htmlFor="gitUsername">Имя пользователя</Label>
                  <Input
                    type="text"
                    id="gitUsername"
                    name="gitUsername"
                    value={formData.gitUsername}
                    onChange={handleChange}
                  />
                </FormGroup>
                <FormGroup>
                  <Label htmlFor="gitToken">Токен доступа</Label>
                  <Input
                    type="password"
                    id="gitToken"
                    name="gitToken"
                    value={formData.gitToken}
                    onChange={handleChange}
                    placeholder="Будет зашифрован"
                  />
                </FormGroup>
              </>
            )}
          </Section>

          <Section>
            <SectionTitle>
              <FiServer />
              Данные сервера
            </SectionTitle>
            <ToggleButton
              type="button"
              active={formData.showServer}
              onClick={() => setFormData(prev => ({ ...prev, showServer: !prev.showServer }))}
            >
              {formData.showServer ? <FiUnlock /> : <FiLock />}
              {formData.showServer ? 'Скрыть' : 'Добавить'} данные сервера
            </ToggleButton>
            {formData.showServer && (
              <>
                <FormGroup>
                  <Label htmlFor="serverIp">IP адрес</Label>
                  <Input
                    type="text"
                    id="serverIp"
                    name="serverIp"
                    value={formData.serverIp}
                    onChange={handleChange}
                  />
                </FormGroup>
                <FormGroup>
                  <Label htmlFor="serverDomain">Домен</Label>
                  <Input
                    type="text"
                    id="serverDomain"
                    name="serverDomain"
                    value={formData.serverDomain}
                    onChange={handleChange}
                  />
                </FormGroup>
                <FormGroup>
                  <Label htmlFor="serverUsername">Имя пользователя</Label>
                  <Input
                    type="text"
                    id="serverUsername"
                    name="serverUsername"
                    value={formData.serverUsername}
                    onChange={handleChange}
                  />
                </FormGroup>
                <FormGroup>
                  <Label htmlFor="serverPassword">Пароль</Label>
                  <Input
                    type="password"
                    id="serverPassword"
                    name="serverPassword"
                    value={formData.serverPassword}
                    onChange={handleChange}
                    placeholder="Будет зашифрован"
                  />
                </FormGroup>
                <FormGroup>
                  <Label htmlFor="sshKey">SSH ключ</Label>
                  <TextArea
                    id="sshKey"
                    name="sshKey"
                    value={formData.sshKey}
                    onChange={handleChange}
                    placeholder="Будет зашифрован"
                  />
                </FormGroup>
              </>
            )}
          </Section>

          <Section>
            <SectionTitle>
              <FiKey />
              API токены
            </SectionTitle>
            <ToggleButton
              type="button"
              active={formData.showApiTokens}
              onClick={() => setFormData(prev => ({ ...prev, showApiTokens: !prev.showApiTokens }))}
            >
              {formData.showApiTokens ? <FiUnlock /> : <FiLock />}
              {formData.showApiTokens ? 'Скрыть' : 'Добавить'} API токены
            </ToggleButton>
            {formData.showApiTokens && (
              <FormGroup>
                <Label>Токены (название API: токен)</Label>
                {Object.entries(formData.apiTokens).map(([apiName, token]) => (
                  <div key={apiName} style={{ marginBottom: '12px', display: 'flex', gap: '8px' }}>
                    <Input
                      type="text"
                      value={apiName}
                      onChange={(e) => {
                        const newTokens = { ...formData.apiTokens };
                        delete newTokens[apiName];
                        newTokens[e.target.value] = token;
                        setFormData(prev => ({ ...prev, apiTokens: newTokens }));
                      }}
                      placeholder="Название API"
                      style={{ flex: 1 }}
                    />
                    <Input
                      type="password"
                      value={token}
                      onChange={(e) => handleApiTokenChange(apiName, e.target.value)}
                      placeholder="Токен"
                      style={{ flex: 2 }}
                    />
                    <Button
                      type="button"
                      secondary
                      onClick={() => {
                        const newTokens = { ...formData.apiTokens };
                        delete newTokens[apiName];
                        setFormData(prev => ({ ...prev, apiTokens: newTokens }));
                      }}
                    >
                      <FiX />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  secondary
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const newApiName = prompt('Название API:');
                    if (newApiName && newApiName.trim()) {
                      handleApiTokenChange(newApiName.trim(), '');
                    }
                  }}
                >
                  <FiPlus />
                  Добавить токен
                </Button>
              </FormGroup>
            )}
          </Section>

          <ButtonGroup>
            <Button type="button" secondary onClick={onCancel}>
              Отмена
            </Button>
            <Button type="submit" primary>
              <FiSave />
              Сохранить
            </Button>
          </ButtonGroup>
        </Form>
      </ModalContent>
    </ModalOverlay>
  );
};

export default ProjectForm;

