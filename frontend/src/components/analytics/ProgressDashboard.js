import React, { useState, useEffect } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, RadarChart,
  Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend
} from 'recharts';
import { 
  FiTrendingUp, FiTarget, FiClock, FiCheckCircle, 
  FiAlertCircle, FiAward, FiCalendar 
} from 'react-icons/fi';

const ProgressDashboard = ({ tasks, projects, sprints }) => {
  const [metrics, setMetrics] = useState({
    overall: {
      total: 0,
      completed: 0,
      inProgress: 0,
      pending: 0,
      completionRate: 0,
      onTrack: 0,
      atRisk: 0,
      behind: 0
    },
    byProject: [],
    timeline: [],
    performance: {}
  });

  useEffect(() => {
    if (tasks?.length) {
      calculateMetrics();
    }
  }, [tasks, projects, sprints]);

  const calculateMetrics = () => {
    // Overall metrics
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const inProgress = tasks.filter(t => t.status === 'in-progress').length;
    const pending = tasks.filter(t => t.status === 'pending').length;
    
    // Health metrics
    const onTrack = tasks.filter(t => {
      if (t.status === 'completed') return true;
      if (!t.dueDate) return true;
      return new Date(t.dueDate) > new Date();
    }).length;
    
    const atRisk = tasks.filter(t => {
      if (t.status === 'completed') return false;
      if (!t.dueDate) return false;
      const daysUntilDue = Math.ceil((new Date(t.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
      return daysUntilDue <= 3 && daysUntilDue > 0;
    }).length;
    
    const behind = tasks.filter(t => {
      if (t.status === 'completed') return false;
      if (!t.dueDate) return false;
      return new Date(t.dueDate) < new Date();
    }).length;

    // Project metrics
    const byProject = projects.map(project => {
      const projectTasks = tasks.filter(t => t.projectId === project._id);
      const completedTasks = projectTasks.filter(t => t.status === 'completed').length;
      return {
        name: project.name,
        total: projectTasks.length,
        completed: completedTasks,
        progress: projectTasks.length > 0 
          ? Math.round((completedTasks / projectTasks.length) * 100) 
          : 0,
        color: project.color || '#3B82F6'
      };
    });

    // Timeline data (last 7 days)
    const timeline = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('en-US', { weekday: 'short' });
      
      const completedOnDay = tasks.filter(t => {
        return t.completedAt && new Date(t.completedAt).toDateString() === date.toDateString();
      }).length;
      
      const createdOnDay = tasks.filter(t => {
        return new Date(t.createdAt).toDateString() === date.toDateString();
      }).length;
      
      timeline.push({
        date: dateStr,
        completed: completedOnDay,
        created: createdOnDay
      });
    }

    // Performance radar data
    const performance = [
      { metric: 'Velocity', value: 85 },
      { metric: 'Quality', value: 92 },
      { metric: 'Predictability', value: 78 },
      { metric: 'Efficiency', value: 88 },
      { metric: 'Collaboration', value: 95 },
      { metric: 'Timeliness', value: 82 }
    ];

    setMetrics({
      overall: { total, completed, inProgress, pending, completionRate: Math.round((completed/total)*100) || 0, onTrack, atRisk, behind },
      byProject,
      timeline,
      performance
    });
  };

  const COLORS = ['#3B82F6', '#F59E0B', '#EF4444', '#10B981', '#8B5CF6', '#EC4899'];
  const STATUS_COLORS = {
    completed: '#10B981',
    inProgress: '#3B82F6',
    pending: '#F59E0B'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Project Progress Dashboard</h1>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <FiCalendar className="h-4 w-4" />
          <span>Last updated: {new Date().toLocaleDateString()}</span>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <FiTarget className="h-6 w-6 opacity-80" />
            <span className="text-3xl font-bold">{metrics.overall.completionRate}%</span>
          </div>
          <p className="text-sm opacity-90">Overall Progress</p>
          <p className="text-xs opacity-75 mt-1">{metrics.overall.completed}/{metrics.overall.total} tasks</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <FiCheckCircle className="h-6 w-6 opacity-80" />
            <span className="text-3xl font-bold">{metrics.overall.onTrack}</span>
          </div>
          <p className="text-sm opacity-90">On Track</p>
          <p className="text-xs opacity-75 mt-1">Tasks on schedule</p>
        </div>

        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <FiClock className="h-6 w-6 opacity-80" />
            <span className="text-3xl font-bold">{metrics.overall.atRisk}</span>
          </div>
          <p className="text-sm opacity-90">At Risk</p>
          <p className="text-xs opacity-75 mt-1">Due in 3 days</p>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <FiAlertCircle className="h-6 w-6 opacity-80" />
            <span className="text-3xl font-bold">{metrics.overall.behind}</span>
          </div>
          <p className="text-sm opacity-90">Behind</p>
          <p className="text-xs opacity-75 mt-1">Overdue tasks</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Progress */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Project Progress</h3>
          <div className="space-y-4">
            {metrics.byProject.map((project, idx) => (
              <div key={idx}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">{project.name}</span>
                  <span className="text-sm text-gray-600">{project.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all duration-500"
                    style={{ 
                      width: `${project.progress}%`,
                      backgroundColor: project.color 
                    }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {project.completed}/{project.total} tasks completed
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Status Distribution */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Task Status Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Completed', value: metrics.overall.completed },
                  { name: 'In Progress', value: metrics.overall.inProgress },
                  { name: 'Pending', value: metrics.overall.pending }
                ]}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {Object.values(STATUS_COLORS).map((color, index) => (
                  <Cell key={`cell-${index}`} fill={color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Activity Timeline */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Activity Timeline</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={metrics.timeline}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="completed" 
                stackId="1"
                stroke="#10B981" 
                fill="#10B981" 
                fillOpacity={0.6}
                name="Completed"
              />
              <Area 
                type="monotone" 
                dataKey="created" 
                stackId="2"
                stroke="#3B82F6" 
                fill="#3B82F6" 
                fillOpacity={0.6}
                name="Created"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Performance Radar */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Team Performance</h3>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={metrics.performance}>
              <PolarGrid />
              <PolarAngleAxis dataKey="metric" />
              <PolarRadiusAxis angle={30} domain={[0, 100]} />
              <Radar
                name="Performance"
                dataKey="value"
                stroke="#3B82F6"
                fill="#3B82F6"
                fillOpacity={0.6}
              />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Insights */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-6 border border-purple-100">
        <div className="flex items-start space-x-3">
          <FiAward className="h-6 w-6 text-purple-600" />
          <div>
            <h3 className="font-semibold text-purple-800 mb-2">Project Insights</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-purple-700">🎯 Projected Completion</p>
                <p className="text-lg font-bold text-purple-900">
                  {new Date(Date.now() + (metrics.overall.pending * 2 * 24 * 60 * 60 * 1000)).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-purple-700">⚡ Current Velocity</p>
                <p className="text-lg font-bold text-purple-900">
                  {Math.round(metrics.overall.completed / 7)} tasks/day
                </p>
              </div>
              <div>
                <p className="text-sm text-purple-700">🎉 Team Health</p>
                <p className="text-lg font-bold text-purple-900">
                  {metrics.overall.onTrack}/{metrics.overall.total} on track
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressDashboard;