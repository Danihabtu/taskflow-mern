import React, { useState, useMemo } from 'react';
import { FiEdit2, FiTrash2, FiCheckCircle, FiClock, FiAlertCircle, FiFilter, FiSearch } from 'react-icons/fi';
import { format, isAfter, isBefore, parseISO } from 'date-fns';

const TaskList = ({ tasks, onEdit, onDelete, onStatusChange }) => {
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-100 border-red-200';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low':
        return 'text-green-600 bg-green-100 border-green-200';
      default:
        return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high':
        return '🔴';
      case 'medium':
        return '🟡';
      case 'low':
        return '🟢';
      default:
        return '⚪';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <FiCheckCircle className="text-green-500" />;
      case 'in-progress':
        return <FiClock className="text-yellow-500" />;
      default:
        return <FiAlertCircle className="text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    return isBefore(parseISO(dueDate), new Date());
  };

  const filteredAndSortedTasks = useMemo(() => {
    let filtered = [...tasks];

    // Apply status filter
    if (filter !== 'all') {
      filtered = filtered.filter(task => task.status === filter);
    }

    // Apply search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(term) || 
        (task.description && task.description.toLowerCase().includes(term))
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'dueDate':
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        case 'priority': {
          const priorityWeight = { high: 3, medium: 2, low: 1 };
          return priorityWeight[b.priority] - priorityWeight[a.priority];
        }
        case 'title':
          return a.title.localeCompare(b.title);
        case 'status': {
          const statusWeight = { pending: 1, 'in-progress': 2, completed: 3 };
          return statusWeight[a.status] - statusWeight[b.status];
        }
        default: // createdAt
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    return filtered;
  }, [tasks, filter, sortBy, searchTerm]);

  const getTaskCount = () => {
    return {
      all: tasks.length,
      pending: tasks.filter(t => t.status === 'pending').length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
    };
  };

  const counts = getTaskCount();

  return (
    <div className="space-y-6">
      {/* Search and Filter Bar */}
      <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative flex-1 w-full">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors md:w-auto w-full justify-center"
          >
            <FiFilter className="h-4 w-4" />
            <span>Filters & Sort</span>
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100 animate-slide-up">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-medium text-gray-700 mb-1">Status Filter</label>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="all">All Tasks ({counts.all})</option>
                  <option value="pending">Pending ({counts.pending})</option>
                  <option value="in-progress">In Progress ({counts.inProgress})</option>
                  <option value="completed">Completed ({counts.completed})</option>
                </select>
              </div>
              
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="createdAt">Created Date (Newest)</option>
                  <option value="dueDate">Due Date (Earliest)</option>
                  <option value="priority">Priority (High to Low)</option>
                  <option value="title">Title (A-Z)</option>
                  <option value="status">Status</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Task Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredAndSortedTasks.map((task) => (
          <div
            key={task._id}
            className="card hover:shadow-xl transition-all duration-300 animate-fade-in group"
          >
            <div className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2 flex-1">
                  {getStatusIcon(task.status)}
                  <h3 className="font-semibold text-gray-800 line-clamp-1">{task.title}</h3>
                </div>
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onEdit(task)}
                    className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all"
                    title="Edit task"
                  >
                    <FiEdit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDelete(task._id)}
                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    title="Delete task"
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              {task.description && (
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{task.description}</p>
              )}
              
              <div className="flex flex-wrap gap-2 mb-4">
                <span className={`badge ${getPriorityColor(task.priority)} flex items-center space-x-1`}>
                  <span>{getPriorityIcon(task.priority)}</span>
                  <span className="capitalize">{task.priority} Priority</span>
                </span>
                <span className={`badge ${getStatusColor(task.status)} flex items-center space-x-1`}>
                  <span>{task.status === 'completed' ? '✅' : task.status === 'in-progress' ? '🔄' : '⏳'}</span>
                  <span className="capitalize">
                    {task.status === 'in-progress' ? 'In Progress' : task.status}
                  </span>
                </span>
              </div>
              
              {task.dueDate && (
                <div className={`text-sm mb-4 p-2 rounded-lg ${
                  isOverdue(task.dueDate) && task.status !== 'completed'
                    ? 'bg-red-50 text-red-600'
                    : 'bg-gray-50 text-gray-600'
                }`}>
                  <div className="flex items-center justify-between">
                    <span>Due:</span>
                    <span className="font-medium">
                      {format(new Date(task.dueDate), 'MMM dd, yyyy')}
                      {isOverdue(task.dueDate) && task.status !== 'completed' && ' ⚠️ Overdue'}
                    </span>
                  </div>
                </div>
              )}
              
              <div className="mt-4 pt-3 border-t border-gray-100">
                <select
                  value={task.status}
                  onChange={(e) => onStatusChange(task._id, e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-gray-50 hover:bg-white transition-colors"
                >
                  <option value="pending">⏳ Mark as Pending</option>
                  <option value="in-progress">🔄 Mark as In Progress</option>
                  <option value="completed">✅ Mark as Completed</option>
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredAndSortedTasks.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="text-6xl mb-4">📋</div>
          <p className="text-gray-500 text-lg mb-2">No tasks found</p>
          <p className="text-gray-400 text-sm">
            {searchTerm ? 'Try adjusting your search' : 'Create your first task to get started!'}
          </p>
        </div>
      )}
    </div>
  );
};

export default TaskList;