import React, { useState, useEffect } from 'react';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { FiCalendar, FiUsers, FiClock } from 'react-icons/fi';

const WorkloadHeatmap = ({ tasks, teamMembers, dateRange }) => {
  const [heatmapData, setHeatmapData] = useState([]);
  const [selectedView, setSelectedView] = useState('week'); // week, month, quarter
  const [maxLoad, setMaxLoad] = useState(0);

  useEffect(() => {
    if (tasks?.length && teamMembers?.length) {
      generateHeatmapData();
    }
  }, [tasks, teamMembers, selectedView]);

  const generateHeatmapData = () => {
    const today = new Date();
    const startDate = startOfWeek(today);
    const daysToShow = selectedView === 'week' ? 7 : selectedView === 'month' ? 30 : 90;
    
    const data = [];
    let max = 0;

    // Create matrix of users x days
    for (let i = 0; i < daysToShow; i++) {
      const date = addDays(startDate, i);
      const dayData = {
        date,
        dayName: format(date, 'EEE'),
        dayNumber: format(date, 'd'),
        month: format(date, 'MMM'),
        assignments: {}
      };

      // Count tasks for each user on this day
      teamMembers.forEach(member => {
        const tasksOnDay = tasks.filter(task => {
          if (!task.assignee) return false;
          if (task.assignee._id !== member._id) return false;
          
          // Check if task is active on this date
          const taskDate = task.dueDate ? new Date(task.dueDate) : null;
          return taskDate && isSameDay(taskDate, date) && task.status !== 'completed';
        });

        const count = tasksOnDay.length;
        dayData.assignments[member._id] = count;
        if (count > max) max = count;
      });

      data.push(dayData);
    }

    setHeatmapData(data);
    setMaxLoad(max);
  };

  const getColorIntensity = (count) => {
    if (count === 0) return 'bg-gray-100';
    const intensity = Math.min(1, count / maxLoad);
    
    if (intensity < 0.2) return 'bg-green-200';
    if (intensity < 0.4) return 'bg-green-300';
    if (intensity < 0.6) return 'bg-yellow-300';
    if (intensity < 0.8) return 'bg-orange-300';
    return 'bg-red-400';
  };

  const getTotalWorkload = (memberId) => {
    return heatmapData.reduce((total, day) => {
      return total + (day.assignments[memberId] || 0);
    }, 0);
  };

  const getAverageWorkload = (memberId) => {
    const total = getTotalWorkload(memberId);
    return (total / heatmapData.length).toFixed(1);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <FiUsers className="h-5 w-5 text-orange-600" />
          <h2 className="text-lg font-semibold text-gray-800">Team Workload Heatmap</h2>
        </div>
        
        <div className="flex space-x-2">
          {['week', 'month', 'quarter'].map((view) => (
            <button
              key={view}
              onClick={() => setSelectedView(view)}
              className={`px-3 py-1 rounded-lg text-sm font-medium capitalize transition-colors ${
                selectedView === view
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {view}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end space-x-4 mb-4">
        <div className="flex items-center space-x-2">
          <span className="text-xs text-gray-500">Low</span>
          <div className="w-4 h-4 bg-green-200 rounded"></div>
          <div className="w-4 h-4 bg-green-300 rounded"></div>
          <div className="w-4 h-4 bg-yellow-300 rounded"></div>
          <div className="w-4 h-4 bg-orange-300 rounded"></div>
          <div className="w-4 h-4 bg-red-400 rounded"></div>
          <span className="text-xs text-gray-500">High</span>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Days Header */}
          <div className="flex mb-2">
            <div className="w-48 flex-shrink-0 px-4 py-2 text-sm font-medium text-gray-600">
              Team Member
            </div>
            <div className="flex-1 flex">
              {heatmapData.slice(0, selectedView === 'week' ? 7 : 14).map((day, idx) => (
                <div key={idx} className="flex-1 text-center">
                  <div className="text-xs font-medium text-gray-500">{day.dayName}</div>
                  <div className="text-sm font-semibold text-gray-700">{day.dayNumber}</div>
                  <div className="text-xs text-gray-400">{day.month}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Team Member Rows */}
          {teamMembers.map((member) => (
            <div key={member._id} className="flex mb-1">
              <div className="w-48 flex-shrink-0 px-4 py-3 bg-gray-50 rounded-l-lg">
                <div className="font-medium text-sm text-gray-800">{member.name}</div>
                <div className="flex items-center space-x-2 text-xs text-gray-500">
                  <FiClock className="h-3 w-3" />
                  <span>{getAverageWorkload(member._id)} tasks/day</span>
                </div>
              </div>
              
              <div className="flex-1 flex gap-1">
                {heatmapData.slice(0, selectedView === 'week' ? 7 : 14).map((day, idx) => {
                  const count = day.assignments[member._id] || 0;
                  return (
                    <div
                      key={idx}
                      className={`flex-1 ${getColorIntensity(count)} rounded-lg p-2 text-center group relative cursor-pointer transition-transform hover:scale-105`}
                    >
                      <span className="text-xs font-medium">
                        {count > 0 ? count : ''}
                      </span>
                      
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                        <div className="bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                          {format(day.date, 'MMM dd, yyyy')}<br />
                          {count} {count === 1 ? 'task' : 'tasks'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-1">Peak Workload Day</p>
          <p className="text-xl font-bold text-gray-800">
            {heatmapData.reduce((peak, day) => {
              const dayTotal = Object.values(day.assignments).reduce((a, b) => a + b, 0);
              return dayTotal > peak.total ? { date: day.date, total: dayTotal } : peak;
            }, { total: 0, date: null }).date 
              ? format(heatmapData.reduce((peak, day) => {
                  const dayTotal = Object.values(day.assignments).reduce((a, b) => a + b, 0);
                  return dayTotal > peak.total ? { date: day.date, total: dayTotal } : peak;
                }, { total: 0, date: null }).date, 'MMM dd')
              : 'N/A'}
          </p>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-1">Most Loaded Member</p>
          <p className="text-xl font-bold text-gray-800">
            {teamMembers.reduce((most, member) => {
              const total = getTotalWorkload(member._id);
              return total > most.total ? { name: member.name, total } : most;
            }, { total: 0, name: '' }).name || 'N/A'}
          </p>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-1">Team Total</p>
          <p className="text-xl font-bold text-gray-800">
            {teamMembers.reduce((total, member) => total + getTotalWorkload(member._id), 0)}
          </p>
          <p className="text-xs text-gray-500">tasks across period</p>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-1">Balance Score</p>
          <p className="text-xl font-bold text-green-600">85%</p>
          <p className="text-xs text-gray-500">workload distribution</p>
        </div>
      </div>
    </div>
  );
};

export default WorkloadHeatmap;