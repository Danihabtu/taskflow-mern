import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import TaskForm from '../components/TaskForm';
import TaskChart from '../components/TaskChart';
import { 
  FiPlus, FiRefreshCw, FiBarChart2, FiCalendar, 
  FiCheckCircle, FiClock, FiAlertCircle, FiAward 
} from 'react-icons/fi';

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0, pending: 0, inProgress: 0, completed: 0,
    highPriority: 0, mediumPriority: 0, lowPriority: 0,
    overdue: 0, completionRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tasksRes, statsRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/tasks/stats')
      ]);
      if (tasksRes.data.success) setTasks(tasksRes.data.data);
      if (statsRes.data.success) setStats(statsRes.data.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleCreateTask = async (taskData) => {
    try {
      const response = await api.post('/tasks', taskData);
      if (response.data.success) {
        setShowTaskForm(false);
        loadData();
      }
    } catch (error) {}
  };

  const handleUpdateTask = async (taskData) => {
    try {
      const response = await api.put(`/tasks/${editingTask._id}`, taskData);
      if (response.data.success) {
        setShowTaskForm(false);
        setEditingTask(null);
        loadData();
      }
    } catch (error) {}
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      loadData();
    } catch (error) {}
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Delete this task?')) {
      try {
        await api.delete(`/tasks/${taskId}`);
        loadData();
      } catch (error) {}
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <FiCheckCircle className="text-green-500" />;
      case 'in-progress': return <FiClock className="text-yellow-500" />;
      default: return <FiAlertCircle className="text-gray-500" />;
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl">✨</span>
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
          <h1 className="page-title">{getGreeting()}, {user?.name}!</h1>
          <p className="page-subtitle">Here's your luxury task overview ✨</p>
        </div>
        
        <div className="mt-4 md:mt-0 flex space-x-3 animate-slide-up">
          <button onClick={handleRefresh} disabled={refreshing} className="btn-secondary">
            <FiRefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <Link to="/analytics" className="btn-outline flex items-center space-x-2">
            <FiBarChart2 className="h-5 w-5" />
            <span>Analytics</span>
          </Link>
          <button onClick={() => setShowTaskForm(true)} className="btn-primary flex items-center space-x-2">
            <FiPlus className="h-5 w-5" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="stat-card animate-fade-in">
          <p className="text-gray-500 text-sm">Total Tasks</p>
          <p className="text-3xl font-bold text-primary-600">{stats.total}</p>
          <div className="mt-2 h-1 bg-primary-100 rounded-full overflow-hidden">
            <div className="h-full bg-primary-600 rounded-full" style={{ width: '100%' }}></div>
          </div>
        </div>

        <div className="stat-card animate-fade-in animation-delay-200">
          <p className="text-gray-500 text-sm">Completed</p>
          <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
          <div className="mt-2 h-1 bg-green-100 rounded-full overflow-hidden">
            <div className="h-full bg-green-600 rounded-full" style={{ width: `${stats.completionRate}%` }}></div>
          </div>
        </div>

        <div className="stat-card animate-fade-in animation-delay-500">
          <p className="text-gray-500 text-sm">In Progress</p>
          <p className="text-3xl font-bold text-blue-600">{stats.inProgress}</p>
          <div className="mt-2 h-1 bg-blue-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${(stats.inProgress/stats.total)*100}%` }}></div>
          </div>
        </div>

        <div className="stat-card animate-fade-in animation-delay-700">
          <p className="text-gray-500 text-sm">Pending</p>
          <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
          <div className="mt-2 h-1 bg-yellow-100 rounded-full overflow-hidden">
            <div className="h-full bg-yellow-600 rounded-full" style={{ width: `${(stats.pending/stats.total)*100}%` }}></div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Charts */}
        <div className="lg:col-span-1 space-y-6">
          <TaskChart stats={stats} />
          
          {/* Quick Actions */}
          <div className="card p-6 bg-gradient-to-br from-primary-600 to-primary-800 text-white">
            <FiAward className="h-10 w-10 mb-4 opacity-80" />
            <h3 className="text-xl font-semibold mb-2">Deep Analytics</h3>
            <p className="text-white/80 mb-4">Get detailed insights about your productivity</p>
            <Link to="/analytics" className="inline-block bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-xl hover:bg-white/30 transition-all">
              Explore Analytics ✨
            </Link>
          </div>
        </div>

        {/* Tasks List */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {tasks.map((task, index) => (
              <div
                key={task._id}
                className="card p-6 animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    {getStatusIcon(task.status)}
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 text-lg">{task.title}</h3>
                      {task.description && (
                        <p className="text-gray-500 text-sm mt-1">{task.description}</p>
                      )}
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className={`badge ${getPriorityColor(task.priority)}`}>
                          {task.priority} priority
                        </span>
                        {task.dueDate && (
                          <span className="badge bg-gray-100 text-gray-600">
                            Due: {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task._id, e.target.value)}
                      className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                    
                    <button
                      onClick={() => {
                        setEditingTask(task);
                        setShowTaskForm(true);
                      }}
                      className="p-2 text-gray-400 hover:text-primary-600 hover:bg-gray-100 rounded-lg"
                    >
                      ✏️
                    </button>
                    
                    <button
                      onClick={() => handleDeleteTask(task._id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {task.status !== 'completed' && task.dueDate && new Date(task.dueDate) < new Date() && (
                  <div className="mt-3 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                    ⚠️ This task is overdue
                  </div>
                )}
              </div>
            ))}

            {tasks.length === 0 && (
              <div className="text-center py-16 card">
                <div className="text-6xl mb-4 animate-float">✨</div>
                <p className="text-gray-500 text-lg">No tasks yet</p>
                <p className="text-gray-400">Create your first task to get started</p>
                <button
                  onClick={() => setShowTaskForm(true)}
                  className="btn-primary mt-4"
                >
                  Create Task
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task Form Modal */}
      {showTaskForm && (
        <TaskForm
          task={editingTask}
          onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
          onClose={() => {
            setShowTaskForm(false);
            setEditingTask(null);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;