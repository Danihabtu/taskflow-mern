import React from 'react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

const TaskChart = ({ stats }) => {
  const COLORS = {
    pending: '#FCD34D',
    'in-progress': '#60A5FA',
    completed: '#34D399',
    high: '#EF4444',
    medium: '#F59E0B',
    low: '#10B981'
  };

  const statusData = [
    { name: 'Pending', value: stats.pending, color: COLORS.pending },
    { name: 'In Progress', value: stats.inProgress, color: COLORS['in-progress'] },
    { name: 'Completed', value: stats.completed, color: COLORS.completed },
  ].filter(item => item.value > 0);

  const priorityData = [
    { name: 'High', value: stats.highPriority, color: COLORS.high },
    { name: 'Medium', value: stats.mediumPriority, color: COLORS.medium },
    { name: 'Low', value: stats.lowPriority, color: COLORS.low },
  ].filter(item => item.value > 0);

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

  return (
    <div className="space-y-6">
      {/* Status Distribution */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">📊 Task Status Distribution</h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={statusData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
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
        </ResponsiveContainer>
      </div>

      {/* Priority Distribution */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">🎯 Priority Distribution</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={priorityData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
              {priorityData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TaskChart;