import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { 
  FiUser, 
  FiMail, 
  FiLock, 
  FiSave, 
  FiCamera,
  FiEye,
  FiEyeOff,
  FiCheck,
  FiX
} from 'react-icons/fi';

const SettingsContainer = styled.div`
  padding: 30px;
  max-width: 800px;
  margin: 0 auto;
  height: 100vh;
  overflow-y: auto;
  background: #f5f5f5;
  
  /* Кастомный скроллбар */
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: #f1f1f1;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 4px;
    
    &:hover {
      background: #a8a8a8;
    }
  }
`;

const TabsContainer = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  overflow: hidden;
`;

const TabsHeader = styled.div`
  display: flex;
  border-bottom: 2px solid #e0e0e0;
`;

const Tab = styled.button`
  flex: 1;
  padding: 16px 20px;
  background: ${props => props.active ? 'white' : '#fafafa'};
  border: none;
  border-bottom: 3px solid ${props => props.active ? '#4a90e2' : 'transparent'};
  color: ${props => props.active ? '#4a90e2' : '#666'};
  font-size: 14px;
  font-weight: ${props => props.active ? '600' : '500'};
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  &:hover {
    background: ${props => props.active ? 'white' : '#f5f5f5'};
    color: ${props => props.active ? '#4a90e2' : '#333'};
  }
`;

const TabContent = styled.div`
  display: ${props => props.active ? 'block' : 'none'};
  padding: 30px;
`;

const SettingsSection = styled.div`
  background: white;
  border-radius: 12px;
  padding: 30px;
  margin-bottom: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
`;

const SectionTitle = styled.h2`
  color: #333;
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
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

const AvatarSection = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
`;

const AvatarContainer = styled.div`
  position: relative;
`;

const Avatar = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #4a90e2;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: bold;
  color: white;
  cursor: pointer;
  transition: background-color 0.3s ease, transform 0.3s ease;
  overflow: hidden;

  &:hover {
    background: #357abd;
    transform: scale(1.05);
  }

  img {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
  }
`;

const AvatarUpload = styled.input`
  display: none;
`;

const AvatarButton = styled.button`
  background: #4a90e2;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.3s ease;
  font-weight: 500;

  &:hover {
    background: #357abd;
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
  gap: 15px;
  margin-top: 30px;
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
      transform: translateY(-2px);
    }
  `}

  ${props => props.secondary && `
    background: #f8f9fa;
    color: #666;
    border: 1px solid #e0e0e0;

    &:hover {
      background: #e9ecef;
      color: #333;
    }
  `}
`;

const SuccessMessage = styled.div`
  background: #d4edda;
  color: #155724;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ErrorMessage = styled.div`
  background: #f8d7da;
  color: #721c24;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Settings = ({ user, onUserUpdate }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    username: user?.username || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        email: user.email || '',
        username: user.username || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      // Загружаем аватар если есть
      if (user.avatarPath) {
        // Формируем правильный URL для аватара
        let avatarUrl = user.avatarPath;
        if (!avatarUrl.startsWith('/') && !avatarUrl.startsWith('http')) {
          avatarUrl = `/${avatarUrl}`;
        }
        setAvatarPreview(avatarUrl);
      }
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      // Создаем превью
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('fullName', formData.fullName);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('username', formData.username);
      
      if (formData.currentPassword) {
        formDataToSend.append('currentPassword', formData.currentPassword);
        formDataToSend.append('newPassword', formData.newPassword);
      }

      if (avatar) {
        formDataToSend.append('avatar', avatar);
      }

      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        credentials: 'include',
        body: formDataToSend
      });

      if (response.ok) {
        const updatedUser = await response.json();
        onUserUpdate(updatedUser.user);
        setMessage('Настройки успешно сохранены!');
        setFormData(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }));
        setAvatar(null);
        // Обновляем превью если аватар был загружен
        if (updatedUser.user.avatarPath) {
          let avatarUrl = updatedUser.user.avatarPath;
          if (!avatarUrl.startsWith('/') && !avatarUrl.startsWith('http')) {
            avatarUrl = `/${avatarUrl}`;
          }
          setAvatarPreview(avatarUrl);
        }
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Ошибка сохранения настроек');
      }
    } catch (err) {
      setError('Ошибка соединения с сервером');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (fullName) => {
    if (!fullName) return '👤';
    return fullName.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getAvatarUrl = () => {
    if (avatarPreview) {
      // Если это base64 (data:image), возвращаем как есть
      if (avatarPreview.startsWith('data:')) {
        return avatarPreview;
      }
      // Если это URL, возвращаем как есть
      if (avatarPreview.startsWith('http') || avatarPreview.startsWith('/')) {
        return avatarPreview;
      }
      // Иначе добавляем префикс /
      return `/${avatarPreview}`;
    }
    // Если есть аватар у пользователя, но нет превью
    if (user && user.avatarPath) {
      let avatarUrl = user.avatarPath;
      // Если путь начинается с http, это полный URL
      if (avatarUrl.startsWith('http')) {
        return avatarUrl;
      }
      // Если путь начинается с /, это уже полный путь
      if (avatarUrl.startsWith('/')) {
        return avatarUrl;
      }
      // Если путь начинается с uploads/, убираем uploads/ (так как endpoint уже /uploads/)
      if (avatarUrl.startsWith('uploads/')) {
        return `/${avatarUrl}`;
      }
      // Если путь начинается с avatars/ или tasks/, добавляем префикс /uploads/
      if (avatarUrl.startsWith('avatars/') || avatarUrl.startsWith('tasks/')) {
        return `/uploads/${avatarUrl}`;
      }
      // Иначе предполагаем, что это имя файла в avatars/
      return `/uploads/avatars/${avatarUrl}`;
    }
    return null;
  };

  return (
    <SettingsContainer>
      {message && (
        <SuccessMessage>
          <FiCheck />
          {message}
        </SuccessMessage>
      )}

      {error && (
        <ErrorMessage>
          <FiX />
          {error}
        </ErrorMessage>
      )}

      <TabsContainer>
        <TabsHeader>
          <Tab 
            active={activeTab === 'profile'} 
            onClick={() => setActiveTab('profile')}
          >
            <FiUser />
            Личная информация
          </Tab>
          <Tab 
            active={activeTab === 'security'} 
            onClick={() => setActiveTab('security')}
          >
            <FiLock />
            Безопасность
          </Tab>
        </TabsHeader>

        <form onSubmit={handleSubmit}>
          <TabContent active={activeTab === 'profile'}>
            <SectionTitle>
              <FiUser />
              Личная информация
            </SectionTitle>

            <AvatarSection>
              <AvatarContainer>
                <Avatar>
                  {(() => {
                    const avatarUrl = getAvatarUrl();
                    if (avatarUrl) {
                      return <img src={avatarUrl} alt="Avatar" onError={(e) => { e.target.style.display = 'none'; e.target.parentElement.textContent = getInitials(formData.fullName); }} />;
                    }
                    return getInitials(formData.fullName);
                  })()}
                </Avatar>
                <AvatarUpload
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  id="avatar-upload"
                />
              </AvatarContainer>
              <div>
                <AvatarButton
                  type="button"
                  onClick={() => document.getElementById('avatar-upload').click()}
                >
                  <FiCamera />
                  Изменить аватар
                </AvatarButton>
              </div>
            </AvatarSection>

            <FormGroup>
              <Label htmlFor="fullName">Полное имя</Label>
              <Input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </FormGroup>

            <FormGroup>
              <Label htmlFor="email">Email</Label>
              <Input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </FormGroup>

            <FormGroup>
              <Label htmlFor="username">Имя пользователя</Label>
              <Input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </FormGroup>

            <ButtonGroup>
              <Button type="submit" primary disabled={loading}>
                <FiSave />
                {loading ? 'Сохранение...' : 'Сохранить изменения'}
              </Button>
            </ButtonGroup>
          </TabContent>

          <TabContent active={activeTab === 'security'}>
            <SectionTitle>
              <FiLock />
              Безопасность
            </SectionTitle>

            <FormGroup>
              <Label htmlFor="currentPassword">Текущий пароль</Label>
              <PasswordSection>
                <Input
                  type={showCurrentPassword ? 'text' : 'password'}
                  id="currentPassword"
                  name="currentPassword"
                  value={formData.currentPassword}
                  onChange={handleChange}
                  placeholder="Введите текущий пароль для изменения"
                />
                <PasswordToggle
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? <FiEyeOff /> : <FiEye />}
                </PasswordToggle>
              </PasswordSection>
            </FormGroup>

            <FormGroup>
              <Label htmlFor="newPassword">Новый пароль</Label>
              <PasswordSection>
                <Input
                  type={showNewPassword ? 'text' : 'password'}
                  id="newPassword"
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                  placeholder="Введите новый пароль"
                />
                <PasswordToggle
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? <FiEyeOff /> : <FiEye />}
                </PasswordToggle>
              </PasswordSection>
            </FormGroup>

            <FormGroup>
              <Label htmlFor="confirmPassword">Подтвердите новый пароль</Label>
              <PasswordSection>
                <Input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Подтвердите новый пароль"
                />
                <PasswordToggle
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                </PasswordToggle>
              </PasswordSection>
            </FormGroup>

            <ButtonGroup>
              <Button type="submit" primary disabled={loading}>
                <FiSave />
                {loading ? 'Сохранение...' : 'Сохранить изменения'}
              </Button>
            </ButtonGroup>
          </TabContent>

        </form>
      </TabsContainer>
    </SettingsContainer>
  );
};

export default Settings;
