import React, { useState, useEffect } from 'react';
import {
  format, startOfWeek, endOfWeek, startOfMonth, endOfMonth,
  eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths,
  isToday, addDays, subDays, addWeeks, subWeeks
} from 'date-fns';
import api from '../services/api';
import {
  FiChevronLeft, FiChevronRight, FiPlus, FiCalendar,
  FiRefreshCw, FiGrid, FiList
} from 'react-icons/fi';

const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('month'); // month, week, day
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showEventForm, setShowEventForm] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const tasksRes = await api.get('/tasks');
      if (tasksRes.data.success) {
        setTasks(tasksRes.data.data);
      }
      
      // Mock events
      setEvents([
        {
          id: '1',
          title: 'Team Meeting',
          date: new Date(),
          type: 'meeting',
          color: '#3B82F6'
        },
        {
          id: '2',
          title: 'Design Review',
          date: addDays(new Date(), 2),
          type: 'review',
          color: '#10B981'
        },
        {
          id: '3',
          title: 'Client Call',
          date: addDays(new Date(), 1),
          type: 'call',
          color: '#F59E0B'
        }
      ]);
    } catch (error) {
      console.error('Error loading calendar:', error);
    } finally {
      setLoading(false);
    }
  };

  // Convert tasks to calendar events
  const taskEvents = tasks
    .filter(task => task.dueDate)
    .map(task => ({
      id: `task-${task._id}`,
      title: task.title,
      date: new Date(task.dueDate),
      type: 'task',
      color: task.priority === 'high' ? '#EF4444' : 
             task.priority === 'medium' ? '#F59E0B' : '#10B981',
      status: task.status
    }));

  const allEvents = [...events, ...taskEvents];

  const goToToday = () => setCurrentDate(new Date());
  const goToNext = () => {
    if (view === 'month') setCurrentDate(addMonths(currentDate, 1));
    if (view === 'week') setCurrentDate(addWeeks(currentDate, 1));
    if (view === 'day') setCurrentDate(addDays(currentDate, 1));
  };
  const goToPrev = () => {
    if (view === 'month') setCurrentDate(subMonths(currentDate, 1));
    if (view === 'week') setCurrentDate(subWeeks(currentDate, 1));
    if (view === 'day') setCurrentDate(subDays(currentDate, 1));
  };

  const getDaysInView = () => {
    if (view === 'month') {
      const start = startOfMonth(currentDate);
      const end = endOfMonth(currentDate);
      return eachDayOfInterval({ start, end });
    }
    if (view === 'week') {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 });
      const end = endOfWeek(currentDate, { weekStartsOn: 1 });
      return eachDayOfInterval({ start, end });
    }
    return [currentDate];
  };

  const days = getDaysInView();

  const getEventsForDay = (day) => {
    return allEvents.filter(event => isSameDay(event.date, day));
  };

  const getEventTypeColor = (type) => {
    switch (type) {
      case 'meeting': return 'bg-blue-500';
      case 'review': return 'bg-green-500';
      case 'call': return 'bg-yellow-500';
      case 'task': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl">📅</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div className="animate-slide-down">
          <h1 className="page-title">Calendar</h1>
          <p className="page-subtitle">Schedule and track your tasks</p>
        </div>

        <div className="mt-4 md:mt-0 flex space-x-3 animate-slide-up">
          <button onClick={loadData} className="btn-secondary">
            <FiRefreshCw className="h-5 w-5" />
          </button>
          <button
            onClick={() => {
              setSelectedDate(new Date());
              setShowEventForm(true);
            }}
            className="btn-primary flex items-center space-x-2"
          >
            <FiPlus className="h-5 w-5" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* Calendar Controls */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 mb-6 border border-gray-100">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <button onClick={goToPrev} className="p-2 hover:bg-gray-100 rounded-lg">
              <FiChevronLeft className="h-5 w-5" />
            </button>
            <button onClick={goToToday} className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200">
              Today
            </button>
            <button onClick={goToNext} className="p-2 hover:bg-gray-100 rounded-lg">
              <FiChevronRight className="h-5 w-5" />
            </button>
            <h2 className="text-xl font-semibold text-gray-800 ml-2">
              {format(currentDate, view === 'month' ? 'MMMM yyyy' : 'MMMM d, yyyy')}
            </h2>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => setView('month')}
              className={`px-4 py-2 rounded-lg transition-all ${
                view === 'month' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setView('week')}
              className={`px-4 py-2 rounded-lg transition-all ${
                view === 'week' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setView('day')}
              className={`px-4 py-2 rounded-lg transition-all ${
                view === 'day' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              Day
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="card overflow-hidden">
        {/* Weekday Headers */}
        {view !== 'day' && (
          <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
              <div key={day} className="py-3 text-center font-medium text-gray-600">
                {day}
              </div>
            ))}
          </div>
        )}

        {/* Days Grid */}
        {view === 'month' && (
          <div className="grid grid-cols-7 divide-x divide-gray-200">
            {days.map((day, index) => {
              const dayEvents = getEventsForDay(day);
              const isCurrentMonth = isSameMonth(day, currentDate);
              const isTodayDate = isToday(day);

              return (
                <div
                  key={index}
                  className={`min-h-[120px] p-2 border-b border-gray-200 cursor-pointer transition-all
                    ${isCurrentMonth ? 'bg-white' : 'bg-gray-50 text-gray-400'}
                    ${isTodayDate ? 'bg-primary-50' : ''}
                    hover:bg-gray-50`}
                  onClick={() => {
                    setSelectedDate(day);
                    setShowEventForm(true);
                  }}
                >
                  <div className={`font-medium mb-1 ${isTodayDate ? 'text-primary-600' : ''}`}>
                    {format(day, 'd')}
                  </div>
                  <div className="space-y-1">
                    {dayEvents.slice(0, 2).map(event => (
                      <div
                        key={event.id}
                        className={`text-xs p-1 rounded ${getEventTypeColor(event.type)} text-white truncate`}
                      >
                        {event.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-xs text-gray-500">
                        +{dayEvents.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Week/Day View - Simplified */}
        {(view === 'week' || view === 'day') && (
          <div className="p-4">
            <p className="text-center text-gray-500">
              {view === 'week' ? 'Week view coming soon...' : 'Day view coming soon...'}
            </p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-4 p-4 bg-white/80 rounded-xl">
        <span className="text-sm font-medium text-gray-600">Event Types:</span>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
          <span className="text-sm text-gray-600">Meeting</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span className="text-sm text-gray-600">Review</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
          <span className="text-sm text-gray-600">Call</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
          <span className="text-sm text-gray-600">Task</span>
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;