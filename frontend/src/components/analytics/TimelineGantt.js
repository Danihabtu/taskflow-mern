import React, { useState, useEffect, useRef } from 'react';
import { format, differenceInDays, addDays, isWithinInterval } from 'date-fns';
import { FiCalendar, FiMove, FiZoomIn, FiZoomOut } from 'react-icons/fi';

const TimelineGantt = ({ tasks, projects, startDate, endDate }) => {
  const [zoom, setZoom] = useState(1); // 1 = day width 20px
  const [scrollPosition, setScrollPosition] = useState(0);
  const [groupedTasks, setGroupedTasks] = useState([]);
  const containerRef = useRef(null);
  
  const DAY_WIDTH = 20 * zoom;
  const TIMELINE_HEIGHT = 40;
  const ROW_HEIGHT = 40;

  useEffect(() => {
    if (tasks?.length) {
      organizeTasks();
    }
  }, [tasks, projects]);

  const organizeTasks = () => {
    // Group tasks by project
    const grouped = projects.map(project => ({
      ...project,
      tasks: tasks.filter(t => t.projectId === project._id)
    }));
    
    // Add unassigned tasks
    grouped.push({
      _id: 'unassigned',
      name: 'Unassigned',
      color: '#9CA3AF',
      tasks: tasks.filter(t => !t.projectId)
    });
    
    setGroupedTasks(grouped);
  };

  const calculatePosition = (date) => {
    const start = new Date(startDate);
    const diff = differenceInDays(new Date(date), start);
    return diff * DAY_WIDTH;
  };

  const calculateWidth = (task) => {
    const taskStart = new Date(task.startDate || task.createdAt);
    const taskEnd = new Date(task.endDate || task.dueDate || taskStart);
    const diff = differenceInDays(taskEnd, taskStart) + 1;
    return diff * DAY_WIDTH;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#10B981';
      case 'in-progress': return '#3B82F6';
      case 'pending': return '#F59E0B';
      default: return '#9CA3AF';
    }
  };

  const handleZoomIn = () => {
    setZoom(Math.min(zoom + 0.5, 3));
  };

  const handleZoomOut = () => {
    setZoom(Math.max(zoom - 0.5, 0.5));
  };

  const totalDays = differenceInDays(new Date(endDate), new Date(startDate)) + 1;
  const totalWidth = totalDays * DAY_WIDTH;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <FiCalendar className="h-5 w-5 text-primary-600" />
          <h2 className="text-lg font-semibold text-gray-800">Project Timeline (Gantt)</h2>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={handleZoomOut}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <FiZoomOut className="h-4 w-4" />
          </button>
          <span className="text-sm text-gray-600">{zoom.toFixed(1)}x</span>
          <button
            onClick={handleZoomIn}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <FiZoomIn className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Gantt Chart Container */}
      <div 
        ref={containerRef}
        className="overflow-auto border border-gray-200 rounded-lg"
        style={{ maxHeight: '600px' }}
        onScroll={(e) => setScrollPosition(e.target.scrollLeft)}
      >
        <div style={{ width: totalWidth + 300, position: 'relative' }}>
          
          {/* Timeline Header */}
          <div 
            className="flex sticky top-0 bg-white z-10 border-b border-gray-200"
            style={{ height: TIMELINE_HEIGHT }}
          >
            <div className="w-64 flex-shrink-0 p-2 font-medium text-gray-600 border-r border-gray-200">
              Tasks
            </div>
            <div className="flex flex-1">
              {Array.from({ length: totalDays }).map((_, idx) => {
                const date = addDays(new Date(startDate), idx);
                const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                return (
                  <div
                    key={idx}
                    className={`flex-shrink-0 text-center border-r border-gray-200 ${
                      isWeekend ? 'bg-gray-50' : ''
                    }`}
                    style={{ width: DAY_WIDTH }}
                  >
                    <div className="text-xs font-medium text-gray-500">
                      {format(date, 'd')}
                    </div>
                    <div className="text-xs text-gray-400">
                      {format(date, 'MMM')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Task Rows */}
          {groupedTasks.map((project) => (
            <div key={project._id}>
              {/* Project Header */}
              <div 
                className="flex bg-gray-50 border-b border-gray-200"
                style={{ height: ROW_HEIGHT }}
              >
                <div className="w-64 flex-shrink-0 p-2 font-medium text-gray-700 border-r border-gray-200">
                  {project.name}
                </div>
                <div className="flex-1"></div>
              </div>

              {/* Project Tasks */}
              {project.tasks.map((task, index) => (
                <div
                  key={task._id}
                  className="flex border-b border-gray-200 hover:bg-blue-50 transition-colors"
                  style={{ height: ROW_HEIGHT }}
                >
                  {/* Task Info */}
                  <div className="w-64 flex-shrink-0 p-2 border-r border-gray-200">
                    <div className="flex items-center">
                      <FiMove className="h-4 w-4 text-gray-400 mr-2 cursor-move" />
                      <span className="text-sm text-gray-700 truncate">{task.title}</span>
                    </div>
                    {task.assignee && (
                      <div className="text-xs text-gray-500 ml-6">
                        {task.assignee.name}
                      </div>
                    )}
                  </div>

                  {/* Task Bar */}
                  <div className="flex-1 relative">
                    {task.startDate && task.dueDate && (
                      <div
                        className="absolute top-1/2 transform -translate-y-1/2 rounded-full shadow-sm cursor-move hover:shadow-md transition-shadow"
                        style={{
                          left: calculatePosition(task.startDate),
                          width: calculateWidth(task),
                          height: ROW_HEIGHT - 8,
                          backgroundColor: getStatusColor(task.status),
                          opacity: 0.8
                        }}
                      >
                        <div className="px-2 text-xs text-white truncate">
                          {task.title}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center space-x-6">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="text-sm text-gray-600">Completed</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-blue-500"></div>
          <span className="text-sm text-gray-600">In Progress</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <span className="text-sm text-gray-600">Pending</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-gray-500"></div>
          <span className="text-sm text-gray-600">Not Started</span>
        </div>
      </div>
    </div>
  );
};

export default TimelineGantt;