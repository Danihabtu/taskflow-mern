import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine
} from 'recharts';
import { FiCalendar, FiTrendingDown, FiInfo } from 'react-icons/fi';
import { format, addDays, differenceInDays } from 'date-fns';

const BurndownChart = ({ tasks, startDate, endDate }) => {
  const [chartData, setChartData] = useState([]);
  const [metrics, setMetrics] = useState({
    totalTasks: 0,
    completedTasks: 0,
    remainingTasks: 0,
    idealBurnRate: 0,
    actualBurnRate: 0,
    projectedCompletion: null
  });

  useEffect(() => {
    if (tasks?.length && startDate && endDate) {
      generateBurndownData();
    }
  }, [tasks, startDate, endDate]);

  const generateBurndownData = () => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const totalDays = differenceInDays(end, start) + 1;
    
    // Count total tasks
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    
    // Generate daily data
    const data = [];
    let remainingPoints = total;
    const idealPerDay = total / totalDays;
    
    for (let i = 0; i <= totalDays; i++) {
      const currentDate = addDays(start, i);
      const dateStr = format(currentDate, 'MMM dd');
      
      // Calculate actual remaining tasks on this date
      const tasksCompletedByDate = tasks.filter(t => {
        return t.status === 'completed' && 
               t.completedAt && 
               new Date(t.completedAt) <= currentDate;
      }).length;
      
      const actualRemaining = total - tasksCompletedByDate;
      const idealRemaining = total - (idealPerDay * i);
      
      data.push({
        date: dateStr,
        actual: Math.max(0, actualRemaining),
        ideal: Math.max(0, Math.round(idealRemaining * 10) / 10),
        completed: tasksCompletedByDate
      });
      
      remainingPoints = actualRemaining;
    }
    
    setChartData(data);
    
    // Calculate metrics
    const completedCount = tasks.filter(t => t.status === 'completed').length;
    const remainingCount = total - completedCount;
    const avgCompletionRate = completedCount / totalDays;
    const daysRemaining = remainingCount / avgCompletionRate;
    
    setMetrics({
      totalTasks: total,
      completedTasks: completedCount,
      remainingTasks: remainingCount,
      idealBurnRate: idealPerDay.toFixed(1),
      actualBurnRate: avgCompletionRate.toFixed(1),
      projectedCompletion: isFinite(daysRemaining) ? 
        format(addDays(new Date(), daysRemaining), 'MMM dd, yyyy') : 'N/A'
    });
  };

  const getBurnDownStatus = () => {
    const lastActual = chartData[chartData.length - 1]?.actual || 0;
    const lastIdeal = chartData[chartData.length - 1]?.ideal || 0;
    
    if (lastActual < lastIdeal) return { text: 'Ahead of Schedule', color: 'text-green-600' };
    if (lastActual > lastIdeal) return { text: 'Behind Schedule', color: 'text-red-600' };
    return { text: 'On Track', color: 'text-blue-600' };
  };

  const status = getBurnDownStatus();

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <FiTrendingDown className="h-5 w-5 text-primary-600" />
          <h2 className="text-lg font-semibold text-gray-800">Sprint Burndown</h2>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <FiCalendar className="h-4 w-4" />
          <span>{format(new Date(startDate), 'MMM dd')} - {format(new Date(endDate), 'MMM dd')}</span>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-500 mb-1">Total Tasks</p>
          <p className="text-2xl font-bold text-gray-800">{metrics.totalTasks}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-500 mb-1">Completed</p>
          <p className="text-2xl font-bold text-green-600">{metrics.completedTasks}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-500 mb-1">Remaining</p>
          <p className="text-2xl font-bold text-yellow-600">{metrics.remainingTasks}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-500 mb-1">Status</p>
          <p className={`text-sm font-bold ${status.color}`}>{status.text}</p>
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 12 }}
            interval={Math.floor(chartData.length / 10)}
          />
          <YAxis 
            tick={{ fontSize: 12 }}
            domain={[0, metrics.totalTasks + 2]}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'white', 
              borderRadius: '8px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}
          />
          <Legend />
          <ReferenceLine 
            y={0} 
            stroke="#666" 
            strokeDasharray="3 3" 
          />
          <Line
            type="monotone"
            dataKey="ideal"
            stroke="#9CA3AF"
            strokeWidth={2}
            strokeDasharray="5 5"
            name="Ideal Burndown"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="actual"
            stroke="#3B82F6"
            strokeWidth={3}
            name="Actual Burndown"
            dot={{ r: 4, fill: "#3B82F6" }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Insights */}
      <div className="mt-6 bg-blue-50 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <FiInfo className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-blue-800 mb-1">Burndown Insights</h3>
            <p className="text-sm text-blue-700">
              {metrics.remainingTasks === 0 ? 
                "✅ Sprint completed! All tasks are finished." :
                `📊 Current burn rate: ${metrics.actualBurnRate} tasks/day. ` +
                `At this rate, remaining tasks will be completed by ${metrics.projectedCompletion}.`
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BurndownChart;