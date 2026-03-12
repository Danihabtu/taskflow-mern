import React, { useState, useEffect } from 'react';
import ReactFlow, {
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';
import { FiGitBranch, FiAlertCircle, FiCheckCircle, FiClock } from 'react-icons/fi';

const DependencyGraph = ({ tasks, dependencies }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);

  useEffect(() => {
    if (tasks?.length) {
      buildGraph();
    }
  }, [tasks, dependencies]);

  const getNodeColor = (task) => {
    switch (task.status) {
      case 'completed': return '#10B981';
      case 'in-progress': return '#3B82F6';
      case 'blocked': return '#EF4444';
      default: return '#F59E0B';
    }
  };

  const buildGraph = () => {
    // Create nodes
    const taskNodes = tasks.map((task, index) => ({
      id: task._id,
      type: 'default',
      position: { 
        x: 250 * Math.sin(index * 1.5) + 400, 
        y: 150 * Math.cos(index * 1.5) + 300 
      },
      data: { 
        label: (
          <div className="p-3 min-w-[180px]">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-gray-800">{task.title}</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                task.priority === 'high' ? 'bg-red-100 text-red-600' :
                task.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                'bg-green-100 text-green-600'
              }`}>
                {task.priority}
              </span>
            </div>
            {task.assignee && (
              <div className="text-xs text-gray-500 mb-1">
                👤 {task.assignee.name}
              </div>
            )}
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full`} style={{ backgroundColor: getNodeColor(task) }} />
              <span className="text-xs text-gray-600 capitalize">{task.status}</span>
            </div>
          </div>
        )
      },
      style: {
        border: `2px solid ${getNodeColor(task)}`,
        borderRadius: '8px',
        background: 'white',
        width: 'auto',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }
    }));

    // Create edges from dependencies
    const taskEdges = (dependencies || []).map((dep, index) => ({
      id: `e-${index}`,
      source: dep.from,
      target: dep.to,
      type: 'smoothstep',
      animated: true,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#888888',
      },
      style: { 
        stroke: '#888888', 
        strokeWidth: 2,
      }
    }));

    setNodes(taskNodes);
    setEdges(taskEdges);
  };

  const onNodeClick = (event, node) => {
    setSelectedNode(node);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <FiGitBranch className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-semibold text-gray-800">Task Dependencies</h2>
        </div>
        
        {/* Legend */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-xs text-gray-600">Completed</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-xs text-gray-600">In Progress</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span className="text-xs text-gray-600">Pending</span>
          </div>
        </div>
      </div>

      {/* Graph Container */}
      <div style={{ height: '500px' }} className="border border-gray-200 rounded-lg">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          fitView
        >
          <Controls />
          <MiniMap />
          <Background color="#aaa" gap={16} />
        </ReactFlow>
      </div>
    </div>
  );
};

export default DependencyGraph;