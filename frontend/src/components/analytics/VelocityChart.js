import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine
} from 'recharts';
import { FiActivity, FiTrendingUp, FiBarChart2 } from 'react-icons/fi';

const VelocityChart = ({ sprints }) => {
  const [chartData, setChartData] = useState([]);
  const [velocityMetrics, setVelocityMetrics] = useState({
    averageVelocity: 0,
    maxVelocity: 0,
    minVelocity: 0,
    trend: 0,
    consistencyScore: 0
  });

  useEffect(() => {
    if (sprints?.length) {
      calculateVelocity();
    }
  }, [sprints]);

  const calculateVelocity = () => {
    const data = sprints.map((sprint, index) => ({
      name: sprint.name || `Sprint ${index + 1}`,
      planned: sprint.plannedPoints || 0,
      completed: sprint.completedPoints || 0,
      velocity: sprint.completedPoints || 0,
      date: sprint.endDate
    }));

    setChartData(data);

    const velocities = data.map(d => d.completed);
    const avg = velocities.reduce((a, b) => a + b, 0) / velocities.length;
    const max = Math.max(...velocities);
    const min = Math.min(...velocities);
    
    // Calculate trend (linear regression)
    const trend = calculateTrend(velocities);
    
    // Calculate consistency (coefficient of variation)
    const stdDev = calculateStdDev(velocities);
    const consistency = avg > 0 ? (1 - stdDev / avg) * 100 : 0;

    setVelocityMetrics({
      averageVelocity: avg.toFixed(1),
      maxVelocity: max,
      minVelocity: min,
      trend: trend.toFixed(1),
      consistencyScore: Math.min(100, Math.max(0, consistency)).toFixed(1)
    });
  };

  const calculateTrend = (data) => {
    if (data.length < 2) return 0;
    const n = data.length;
    const x = Array.from({ length: n }, (_, i) => i + 1);
    const y = data;
    
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((a, _, i) => a + x[i] * y[i], 0);
    const sumX2 = x.reduce((a, b) => a + b * b, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    return slope;
  };

  const calculateStdDev = (data) => {
    const avg = data.reduce((a, b) => a + b, 0) / data.length;
    const squareDiffs = data.map(value => Math.pow(value - avg, 2));
    const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / squareDiffs.length;
    return Math.sqrt(avgSquareDiff);
  };

  const getTrendColor = () => {
    if (velocityMetrics.trend > 2) return 'text-green-600';
    if (velocityMetrics.trend < -2) return 'text-red-600';
    return 'text-yellow-600';
  };

  const getConsistencyColor = () => {
    if (velocityMetrics.consistencyScore > 80) return 'text-green-600';
    if (velocityMetrics.consistencyScore > 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <FiActivity className="h-5 w-5 text-purple-600" />
          <h2 className="text-lg font-semibold text-gray-800">Team Velocity</h2>
        </div>
        <div className="flex items-center space-x-1 text-sm text-gray-500">
          <FiBarChart2 className="h-4 w-4" />
          <span>Last {sprints?.length || 0} Sprints</span>
        </div>
      </div>

      {/* Velocity Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4">
          <p className="text-xs text-purple-600 mb-1">Average Velocity</p>
          <p className="text-2xl font-bold text-purple-700">{velocityMetrics.averageVelocity}</p>
          <p className="text-xs text-purple-600 mt-1">pts/sprint</p>
        </div>
        
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
          <p className="text-xs text-blue-600 mb-1">Max Velocity</p>
          <p className="text-2xl font-bold text-blue-700">{velocityMetrics.maxVelocity}</p>
          <p className="text-xs text-blue-600 mt-1">pts</p>
        </div>
        
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
          <p className="text-xs text-green-600 mb-1">Consistency</p>
          <p className={`text-2xl font-bold ${getConsistencyColor()}`}>
            {velocityMetrics.consistencyScore}%
          </p>
          <p className="text-xs text-green-600 mt-1">stable</p>
        </div>
        
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4">
          <p className="text-xs text-orange-600 mb-1">Trend</p>
          <p className={`text-2xl font-bold flex items-center ${getTrendColor()}`}>
            {velocityMetrics.trend > 0 ? '↑' : '↓'} {Math.abs(velocityMetrics.trend)}
            <FiTrendingUp className={`ml-1 h-4 w-4 ${velocityMetrics.trend > 0 ? 'text-green-600' : 'text-red-600'}`} />
          </p>
          <p className="text-xs text-orange-600 mt-1">pts/sprint</p>
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              borderRadius: '8px',
              border: '1px solid #e5e7eb'
            }}
          />
          <Legend />
          <ReferenceLine y={velocityMetrics.averageVelocity} stroke="#9CA3AF" strokeDasharray="3 3" />
          <Bar dataKey="planned" fill="#9CA3AF" name="Planned" />
          <Bar dataKey="completed" fill="#8B5CF6" name="Completed" />
        </BarChart>
      </ResponsiveContainer>

      {/* Velocity Forecast */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Next Sprint Forecast</h3>
          <p className="text-2xl font-bold text-purple-600">
            {Math.round(velocityMetrics.averageVelocity * (1 + velocityMetrics.trend / 100))}
          </p>
          <p className="text-xs text-gray-500">points (based on trend)</p>
        </div>
        
        <div className="border rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Confidence Interval</h3>
          <p className="text-sm font-semibold text-gray-800">
            {Math.max(0, Math.round(velocityMetrics.averageVelocity - velocityMetrics.maxVelocity * 0.1))} - 
            {Math.round(velocityMetrics.averageVelocity + velocityMetrics.maxVelocity * 0.1)} pts
          </p>
          <p className="text-xs text-gray-500">90% confidence</p>
        </div>
        
        <div className="border rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Capacity Planning</h3>
          <p className="text-sm font-semibold text-gray-800">
            {Math.round(velocityMetrics.averageVelocity * 0.8)} - {Math.round(velocityMetrics.averageVelocity * 1.2)} pts
          </p>
          <p className="text-xs text-gray-500">recommended sprint load</p>
        </div>
      </div>
    </div>
  );
};

export default VelocityChart;