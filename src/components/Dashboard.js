import React, { useState } from 'react';
import styled from 'styled-components';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import 'moment/locale/ru';
import { FiCalendar, FiChevronLeft, FiChevronRight, FiPlus, FiList } from 'react-icons/fi';
import TaskItem from './TaskItem';

// Устанавливаем русскую локаль для moment
moment.locale('ru');

const localizer = momentLocalizer(moment);

const DashboardContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
`;

const DashboardHeader = styled.div`
  padding: 20px;
  background: white;
  border-bottom: 1px solid #e0e0e0;
`;

const DashboardTitle = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
`;

const DashboardSubtitle = styled.p`
  font-size: 14px;
  color: #666;
  margin: 0;
`;

const DashboardContent = styled.div`
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 250px;
  gap: 20px;
  padding: 20px;
  overflow: hidden;
  
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
    gap: 15px;
    padding: 15px;
  }
  
  @media (max-width: 768px) {
    padding: 10px;
    gap: 10px;
  }
`;

const CalendarSection = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const CalendarHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const CalendarTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
`;

const CalendarContainer = styled.div`
  flex: 1;
  padding: 20px;
`;

const CustomCalendar = styled(Calendar)`
  height: 100%;
  
  .rbc-calendar {
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  }

  .rbc-header {
    background: #4a90e2;
    color: white;
    font-weight: 600;
    padding: 12px 8px;
    border: none;
  }

  /* Выделение выходных дней (суббота и воскресенье) */
  .rbc-day-bg.rbc-weekend-day {
    background-color: #fff3e0 !important;
  }

  .rbc-date-cell.rbc-weekend-day .rbc-button-link {
    color: #f57c00;
    font-weight: 600;
  }

  .rbc-day-slot.rbc-weekend-day {
    background-color: #fff3e0;
  }

  .rbc-today {
    background-color: #e3f2fd;
  }

  .rbc-event {
    background: #4a90e2;
    border: none;
    border-radius: 4px;
    color: white;
    font-size: 12px;
    padding: 2px 6px;
    cursor: pointer;
  }

  .rbc-event:hover {
    background: #357abd;
  }

  .rbc-event-content {
    font-weight: 500;
  }

  .rbc-toolbar {
    margin-bottom: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
  }

  .rbc-toolbar-label {
    font-size: 18px;
    font-weight: 600;
    color: #333;
  }

  .rbc-btn-group {
    display: flex;
    gap: 4px;
  }

  .rbc-btn-group button {
    padding: 8px 12px;
    border: 1px solid #ddd;
    background: white;
    color: #666;
    cursor: pointer;
    transition: all 0.2s;
    font-size: 12px;
  }

  .rbc-btn-group button:hover {
    background: #f5f5f5;
  }

  .rbc-btn-group button.rbc-active {
    background: #4a90e2;
    color: white;
    border-color: #4a90e2;
  }

  .rbc-btn-group button:first-child {
    border-radius: 6px 0 0 6px;
  }

  .rbc-btn-group button:last-child {
    border-radius: 0 6px 6px 0;
  }

  .rbc-btn-group button:not(:first-child):not(:last-child) {
    border-radius: 0;
  }
`;

const TasksSection = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const TasksHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const TasksTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
`;

const AddTaskButton = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background: #357abd;
  }
`;

const TasksList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #666;
`;

const EmptyIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
`;

const EmptyText = styled.p`
  font-size: 14px;
  line-height: 1.5;
`;

const CustomToolbar = ({ label, onNavigate, onView }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
    <div style={{ display: 'flex', gap: '8px' }}>
      <button onClick={() => onNavigate('PREV')} style={{ padding: '8px', border: '1px solid #ddd', background: 'white', borderRadius: '4px', cursor: 'pointer' }}>
        <FiChevronLeft />
      </button>
      <button onClick={() => onNavigate('TODAY')} style={{ padding: '8px 16px', border: '1px solid #ddd', background: 'white', borderRadius: '4px', cursor: 'pointer' }}>
        Сегодня
      </button>
      <button onClick={() => onNavigate('NEXT')} style={{ padding: '8px', border: '1px solid #ddd', background: 'white', borderRadius: '4px', cursor: 'pointer' }}>
        <FiChevronRight />
      </button>
    </div>
    
    <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: '#333' }}>
      {label}
    </h2>
    
    <div style={{ display: 'flex', gap: '4px' }}>
      <button 
        onClick={() => onView('month')} 
        style={{ 
          padding: '8px 12px', 
          border: '1px solid #ddd', 
          background: 'white', 
          color: '#666',
          borderRadius: '4px 0 0 4px',
          cursor: 'pointer'
        }}
      >
        Месяц
      </button>
      <button 
        onClick={() => onView('week')} 
        style={{ 
          padding: '8px 12px', 
          border: '1px solid #ddd', 
          background: 'white', 
          color: '#666',
          borderRadius: '0',
          cursor: 'pointer'
        }}
      >
        Неделя
      </button>
      <button 
        onClick={() => onView('day')} 
        style={{ 
          padding: '8px 12px', 
          border: '1px solid #ddd', 
          background: 'white', 
          color: '#666',
          borderRadius: '0 4px 4px 0',
          cursor: 'pointer'
        }}
      >
        День
      </button>
    </div>
  </div>
);

// Функция для получения цвета стадии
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

const Dashboard = ({ tasks, onTaskSelect, selectedTask, onCreateTask, user, projects = [] }) => {
  const [view, setView] = useState('month');
  const [date, setDate] = useState(new Date());

  // Преобразуем задачи в события для календаря
  const events = tasks
    .filter(task => task && task.id) // Фильтруем валидные задачи
    .map(task => {
      // Обрабатываем дату начала
      let startDate;
      if (task.startDate) {
        startDate = task.startDate instanceof Date ? task.startDate : new Date(task.startDate);
      } else if (task.dueDate) {
        startDate = task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate);
      } else if (task.createdAt) {
        startDate = task.createdAt instanceof Date ? task.createdAt : new Date(task.createdAt);
      } else {
        startDate = new Date(); // Если нет дат, используем сегодня
      }
      
      // Обрабатываем дату окончания
      let dueDate;
      if (task.dueDate) {
        dueDate = task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate);
      } else if (task.startDate) {
        const start = task.startDate instanceof Date ? task.startDate : new Date(task.startDate);
        dueDate = new Date(start.getTime() + 24 * 60 * 60 * 1000); // +1 день
      } else {
        dueDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000); // +1 день от startDate
      }
      
      // Проверяем валидность дат
      if (isNaN(startDate.getTime()) || isNaN(dueDate.getTime())) {
        return null; // Пропускаем задачи с невалидными датами
      }
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const dueDateOnly = new Date(dueDate);
      dueDateOnly.setHours(0, 0, 0, 0);
      const isOverdue = dueDateOnly < today && task.status === 'active';
      const isDueToday = dueDateOnly.getTime() === today.getTime();
      
      return {
        id: task.id,
        title: `${task.title || 'Без названия'}${isOverdue ? ' (ПРОСРОЧЕНО)' : isDueToday ? ' (СЕГОДНЯ)' : ''}`,
        start: startDate,
        end: dueDate,
        resource: task,
        allDay: true
      };
    })
    .filter(event => event !== null); // Убираем null значения

  const handleSelectEvent = (event) => {
    onTaskSelect(event.resource);
  };

  const handleSelectSlot = (slotInfo) => {
    const selectedDate = slotInfo.start;
    const tasksOnDate = tasks.filter(task => {
      const taskStartDate = task.startDate ? new Date(task.startDate) : new Date(task.createdAt);
      const taskDueDate = task.dueDate ? new Date(task.dueDate) : new Date(task.createdAt);
      
      // Проверяем, попадает ли выбранная дата в диапазон задачи
      return selectedDate >= taskStartDate && selectedDate <= taskDueDate;
    });

    if (tasksOnDate.length > 0) {
      // Если есть задачи на эту дату, показываем первую
      onTaskSelect(tasksOnDate[0]);
    } else {
      // Если нет задач, создаем новую с выбранной датой
      onCreateTask(selectedDate);
    }
  };

  // Функция для выделения выходных дней
  const dayPropGetter = (date) => {
    const day = date.getDay(); // 0 = воскресенье, 6 = суббота
    const isWeekend = day === 0 || day === 6;
    
    return {
      className: isWeekend ? 'rbc-weekend-day' : '',
      style: isWeekend ? {
        backgroundColor: '#fff3e0',
        color: '#f57c00'
      } : {}
    };
  };

  const eventStyleGetter = (event) => {
    const task = event.resource;
    const startDate = task.startDate ? new Date(task.startDate) : new Date();
    const dueDate = task.dueDate ? new Date(task.dueDate) : new Date();
    const today = new Date();
    const isOverdue = dueDate < today && task.status === 'active';
    const isDueToday = dueDate.toDateString() === today.toDateString();
    
    let backgroundColor = '#4a90e2';
    let borderColor = '#4a90e2';
    let fontWeight = '500';
    
    // Если задача привязана к стадии проекта, используем цвет стадии
    if (task.stageId && projects.length > 0) {
      // Ищем проект и стадию
      for (const project of projects) {
        if (project.stages && project.stages.length > 0) {
          const stage = project.stages.find(s => s.id === task.stageId);
          if (stage) {
            const stageType = stage.stageType || stage.stage_type;
            const stageStatus = stage.status || 'not_started';
            backgroundColor = getStageColor(stageType, stageStatus);
            borderColor = backgroundColor;
            break;
          }
        }
      }
    } else if (task.stageType || task.stage_type) {
      // Если stageType указан напрямую в задаче
      const stageType = task.stageType || task.stage_type;
      const stageStatus = task.stageStatus || 'not_started';
      backgroundColor = getStageColor(stageType, stageStatus);
      borderColor = backgroundColor;
    } else {
      // Если нет стадии, используем цвета по приоритету
      switch (task.priority) {
        case 'high':
          backgroundColor = '#e74c3c';
          borderColor = '#c0392b';
          break;
        case 'medium':
          backgroundColor = '#f39c12';
          borderColor = '#e67e22';
          break;
        case 'low':
          backgroundColor = '#27ae60';
          borderColor = '#229954';
          break;
        default:
          backgroundColor = '#4a90e2';
          borderColor = '#357abd';
      }
    }
    
    // Специальные стили для просроченных задач (приоритет над цветом стадии)
    if (isOverdue) {
      backgroundColor = '#e74c3c';
      borderColor = '#c0392b';
      fontWeight = 'bold';
    } else if (isDueToday) {
      // Для сегодняшних задач делаем более яркий цвет
      fontWeight = 'bold';
    }

    return {
      style: {
        backgroundColor,
        borderColor,
        borderWidth: '2px',
        borderRadius: '6px',
        opacity: task.status === 'completed' ? 0.6 : 1,
        color: 'white',
        border: 'none',
        display: 'block',
        fontWeight,
        fontSize: '12px',
        padding: '4px 8px',
        boxShadow: isOverdue ? '0 2px 4px rgba(231, 76, 60, 0.3)' : 
                   isDueToday ? '0 2px 4px rgba(243, 156, 18, 0.3)' : 
                   '0 1px 3px rgba(0, 0, 0, 0.2)'
      }
    };
  };

  // Фильтруем только текущие (активные) задачи, включая просроченные
  const currentTasks = tasks.filter(task => {
    // Показываем только активные задачи (не завершенные)
    if (task.status === 'completed' || task.progress === 'completed') {
      return false;
    }
    // Показываем все активные задачи, включая просроченные
    return true;
  }).sort((a, b) => {
    // Сначала просроченные задачи
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const aDueDate = a.dueDate ? new Date(a.dueDate) : null;
    const bDueDate = b.dueDate ? new Date(b.dueDate) : null;
    
    const aDueDateOnly = aDueDate ? new Date(aDueDate) : null;
    const bDueDateOnly = bDueDate ? new Date(bDueDate) : null;
    
    if (aDueDateOnly) aDueDateOnly.setHours(0, 0, 0, 0);
    if (bDueDateOnly) bDueDateOnly.setHours(0, 0, 0, 0);
    
    const aIsOverdue = aDueDateOnly && aDueDateOnly < today;
    const bIsOverdue = bDueDateOnly && bDueDateOnly < today;
    
    if (aIsOverdue && !bIsOverdue) return -1;
    if (!aIsOverdue && bIsOverdue) return 1;
    
    // Сортируем по приоритету
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    const priorityDiff = (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
    if (priorityDiff !== 0) return priorityDiff;
    
    // Затем по дате
    if (aDueDate && bDueDate) {
      return new Date(aDueDate) - new Date(bDueDate);
    }
    if (aDueDate) return -1;
    if (bDueDate) return 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const recentTasks = currentTasks
    .filter(task => task.status === 'active')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <DashboardContainer>
      <DashboardContent>
        <CalendarSection>
          <CalendarContainer>
            <CustomCalendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              style={{ height: '100%' }}
              view={view}
              views={['month', 'week', 'day']}
              date={date}
              onNavigate={setDate}
              onView={setView}
              onSelectEvent={handleSelectEvent}
              onSelectSlot={handleSelectSlot}
              selectable
              eventPropGetter={eventStyleGetter}
              dayPropGetter={dayPropGetter}
              components={{
                toolbar: CustomToolbar
              }}
              messages={{
                next: 'Следующий',
                previous: 'Предыдущий',
                today: 'Сегодня',
                month: 'Месяц',
                week: 'Неделя',
                day: 'День',
                agenda: 'Повестка',
                date: 'Дата',
                time: 'Время',
                event: 'Событие',
                noEventsInRange: 'Нет событий в выбранном диапазоне',
                showMore: total => `+${total} еще`,
                allDay: 'Весь день',
                work_week: 'Рабочая неделя',
                yesterday: 'Вчера',
                tomorrow: 'Завтра',
                am: '',
                pm: '',
                AM: '',
                PM: '',
                dateFormat: 'DD.MM.YYYY',
                dayFormat: 'DD',
                dayRangeHeaderFormat: 'MMMM YYYY',
                dayHeaderFormat: 'dddd, DD MMMM',
                monthHeaderFormat: 'MMMM YYYY',
                weekdayFormat: 'dd',
                timeFormat: 'HH:mm',
                timeGutterFormat: 'HH:mm',
                eventTimeRangeFormat: 'HH:mm',
                agendaDateFormat: 'DD.MM.YYYY',
                agendaTimeFormat: 'HH:mm',
                agendaTimeRangeFormat: 'HH:mm - HH:mm',
                selectRangePrompt: 'Выберите диапазон дат',
                eventRangeStartFormat: 'DD.MM.YYYY HH:mm',
                eventRangeEndFormat: 'DD.MM.YYYY HH:mm'
              }}
            />
          </CalendarContainer>
        </CalendarSection>

        <TasksSection>
          <TasksList>
            {recentTasks.length === 0 ? (
              <EmptyState>
                <EmptyIcon>📋</EmptyIcon>
                <EmptyText>Нет активных задач</EmptyText>
              </EmptyState>
            ) : (
              recentTasks.map(task => (
                <TaskItem
                  key={task.id}
                  task={task}
                  isSelected={selectedTask?.id === task.id}
                  onClick={() => onTaskSelect(task)}
                />
              ))
            )}
          </TasksList>
        </TasksSection>
      </DashboardContent>
    </DashboardContainer>
  );
};

export default Dashboard;
