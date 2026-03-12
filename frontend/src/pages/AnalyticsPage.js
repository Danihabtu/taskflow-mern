import React, { useState, useEffect } from 'react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, AreaChart, Area
} from 'recharts';
import api from '../services/api';
import { FiDownload, FiRefreshCw, FiBarChart2, FiPieChart, FiTrendingUp } from 'react-icons/fi';

const AnalyticsPage = () => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState('pie');
  const [dateRange, setDateRange] = useState('week');

  useEffect(() => {
    loadData();
  }, []);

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
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = {
    pending: '#FCD34D',
    'in-progress': '#60A5FA',
    completed: '#34D399',
    high: '#EF4444',
    medium: '#F59E0B',
    low: '#10B981'
  };

  const statusData = [
    { name: 'Pending', value: stats.pending || 0, color: COLORS.pending },
    { name: 'In Progress', value: stats.inProgress || 0, color: COLORS['in-progress'] },
    { name: 'Completed', value: stats.completed || 0, color: COLORS.completed },
  ].filter(item => item.value > 0);

  const priorityData = [
    { name: 'High', value: stats.highPriority || 0, color: COLORS.high },
    { name: 'Medium', value: stats.mediumPriority || 0, color: COLORS.medium },
    { name: 'Low', value: stats.lowPriority || 0, color: COLORS.low },
  ].filter(item => item.value > 0);

  // Generate mock timeline data
  const timelineData = [
    { day: 'Mon', created: 3, completed: 2 },
    { day: 'Tue', created: 5, completed: 3 },
    { day: 'Wed', created: 2, completed: 4 },
    { day: 'Thu', created: 4, completed: 3 },
    { day: 'Fri', created: 6, completed: 5 },
    { day: 'Sat', created: 2, completed: 1 },
    { day: 'Sun', created: 1, completed: 2 },
  ];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-luxury border border-gray-100">
          <p className="font-medium text-gray-900">{payload[0].name}</p>
          <p className="text-primary-600">Count: {payload[0].value}</p>
        </div>
      );
    }
    return null;
  };

  const exportData = () => {
    const csvData = tasks.map(task => ({
      Title: task.title,
      Status: task.status,
      Priority: task.priority,
      'Due Date': task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A',
      'Created': new Date(task.createdAt).toLocaleDateString()
    }));
    
    const headers = Object.keys(csvData[0] || {}).join(',');
    const rows = csvData.map(obj => Object.values(obj).join(',')).join('\n');
    const csv = `${headers}\n${rows}`;
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskflow-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl">📊</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div className="animate-slide-down">
          <h1 className="page-title">Deep Analytics</h1>
          <p className="page-subtitle">Comprehensive insights into your productivity</p>
        </div>
        
        <div className="flex space-x-3 animate-slide-up">
          <button onClick={loadData} className="btn-secondary">
            <FiRefreshCw className="h-5 w-5" />
          </button>
          <button onClick={exportData} className="btn-primary flex items-center space-x-2">
            <FiDownload className="h-5 w-5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="stat-card">
          <p className="text-gray-500 text-sm">Total Tasks</p>
          <p className="text-3xl font-bold text-primary-600">{stats.total || 0}</p>
        </div>
        <div className="stat-card">
          <p className="text-gray-500 text-sm">Completed</p>
          <p className="text-3xl font-bold text-green-600">{stats.completed || 0}</p>
        </div>
        <div className="stat-card">
          <p className="text-gray-500 text-sm">Completion Rate</p>
          <p className="text-3xl font-bold text-blue-600">{stats.completionRate || 0}%</p>
        </div>
        <div className="stat-card">
          <p className="text-gray-500 text-sm">Overdue</p>
          <p className="text-3xl font-bold text-red-600">{stats.overdue || 0}</p>
        </div>
        <div className="stat-card">
          <p className="text-gray-500 text-sm">High Priority</p>
          <p className="text-3xl font-bold text-orange-600">{stats.highPriority || 0}</p>
        </div>
      </div>

      {/* Chart Controls */}
      <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 mb-6 border border-gray-100">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex space-x-2">
            <button
              onClick={() => setChartType('pie')}
              className={`p-2 rounded-lg transition-all ${chartType === 'pie' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              <FiPieChart className="h-5 w-5" />
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`p-2 rounded-lg transition-all ${chartType === 'bar' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              <FiBarChart2 className="h-5 w-5" />
            </button>
            <button
              onClick={() => setChartType('line')}
              className={`p-2 rounded-lg transition-all ${chartType === 'line' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              <FiTrendingUp className="h-5 w-5" />
            </button>
          </div>

          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="quarter">Last 90 Days</option>
            <option value="year">Last Year</option>
          </select>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Status Distribution */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Task Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            {chartType === 'pie' ? (
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            ) : chartType === 'bar' ? (
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            ) : (
              <LineChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Priority Distribution */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Priority Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            {chartType === 'pie' ? (
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            ) : chartType === 'bar' ? (
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            ) : (
              <LineChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="value" stroke="#F59E0B" strokeWidth={2} />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Timeline Chart */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Activity Timeline</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={timelineData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="created" stackId="1" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
            <Area type="monotone" dataKey="completed" stackId="2" stroke="#10B981" fill="#10B981" fillOpacity={0.6} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Export Section */}
      <div className="mt-8 bg-gradient-to-r from-primary-50 to-blue-50 rounded-2xl p-6 border border-primary-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-primary-600 rounded-xl text-white">
              <FiDownload className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Export Analytics Report</h3>
              <p className="text-sm text-gray-600">Download your data as CSV for further analysis</p>
            </div>
          </div>
          <button onClick={exportData} className="btn-primary">
            Export Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;