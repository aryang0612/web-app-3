'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle, 
  Circle, 
  Clock, 
  Plus, 
  ArrowUp, 
  Minus, 
  ArrowDown,
  Calendar,
  Tag,
  MoreHorizontal,
  Edit3,
  Trash2
} from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  category?: string;
  expanded?: boolean;
}

interface TasksAndActionsProps {
  className?: string;
}

// Priority Badge Component
const PriorityBadge: React.FC<{ priority: string }> = ({ priority }) => {
  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case 'high':
        return {
          bg: 'bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20',
          text: 'text-red-700 dark:text-red-300',
          border: 'border-red-200 dark:border-red-700',
          icon: <ArrowUp className="w-3 h-3" />,
          shadow: 'shadow-red-100 dark:shadow-red-900/30'
        };
      case 'medium':
        return {
          bg: 'bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20',
          text: 'text-amber-700 dark:text-amber-300',
          border: 'border-amber-200 dark:border-amber-700',
          icon: <Minus className="w-3 h-3" />,
          shadow: 'shadow-amber-100 dark:shadow-amber-900/30'
        };
      case 'low':
        return {
          bg: 'bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20',
          text: 'text-emerald-700 dark:text-emerald-300',
          border: 'border-emerald-200 dark:border-emerald-700',
          icon: <ArrowDown className="w-3 h-3" />,
          shadow: 'shadow-emerald-100 dark:shadow-emerald-900/30'
        };
      default:
        return {
          bg: 'bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-800/20 dark:to-slate-800/20',
          text: 'text-gray-700 dark:text-gray-300',
          border: 'border-gray-200 dark:border-gray-700',
          icon: <Minus className="w-3 h-3" />,
          shadow: 'shadow-gray-100 dark:shadow-gray-900/30'
        };
    }
  };

  const config = getPriorityConfig(priority);

  return (
    <motion.div
      className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 border backdrop-blur-sm ${config.bg} ${config.text} ${config.border} ${config.shadow}`}
      whileHover={{
        scale: 1.01,
        transition: { duration: 0.1 }
      }}
      whileTap={{
        scale: 0.99,
        transition: { duration: 0.05 }
      }}
    >
      {config.icon}
      <span className="capitalize">{priority}</span>
    </motion.div>
  );
};

// Task Meta Component
const TaskMeta: React.FC<{ task: Task }> = ({ task }) => (
  <div className="flex items-center gap-3 mt-3 text-xs">
    <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-400">
      <Calendar className="w-3 h-3" />
      <span>{task.dueDate}</span>
    </div>
    
    {task.category && (
      <div className="flex items-center gap-1.5">
        <div className="w-1 h-1 bg-slate-600 dark:bg-slate-500 rounded-full" />
        <Tag className="w-3 h-3" />
        <span className="text-slate-700 dark:text-slate-400">
          {task.category}
        </span>
      </div>
    )}
  </div>
);

// Task Card Component
const TaskCard: React.FC<{ 
  task: Task; 
  onToggle: (id: string) => void;
  onExpand: (id: string) => void;
}> = ({ task, onToggle, onExpand }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`group relative bg-white/80 dark:bg-black/80 backdrop-blur-xl rounded-2xl p-4 border border-slate-200/60 dark:border-slate-700/60 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden ${
        task.completed ? 'opacity-75' : ''
      } hover:bg-white/90 dark:hover:bg-slate-900/90`}
      onClick={() => onExpand(task.id)}
    >
      {/* Checkbox */}
      <motion.div
        className="absolute top-4 right-4 z-10"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={(e) => {
          e.stopPropagation();
          onToggle(task.id);
        }}
      >
        <motion.div
          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
            task.completed 
              ? 'border-emerald-500 bg-emerald-500 dark:border-emerald-400 dark:bg-emerald-400' 
              : 'border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500'
          }`}
          whileHover={{
            boxShadow: task.completed 
              ? "0 0 0 4px rgba(34, 197, 94, 0.2)"
              : "0 0 0 4px rgba(148, 163, 184, 0.2)"
          }}
        >
          {task.completed ? (
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            >
              <CheckCircle className="w-3 h-3 text-white" />
            </motion.div>
          ) : (
            <Circle className="w-3 h-3 text-slate-400 dark:text-slate-500" />
          )}
        </motion.div>
      </motion.div>

      {/* Task Content */}
      <div className="pr-12">
        <motion.h3 
          className={`text-lg font-semibold transition-all duration-300 ${
            task.completed 
              ? 'text-slate-500 dark:text-slate-400 line-through' 
              : 'text-black dark:text-white'
          }`}
        >
          {task.title}
        </motion.h3>
        
        {task.description && (
          <motion.p 
            className={`text-sm mt-2 line-clamp-2 ${
              task.completed 
                ? 'text-slate-500 dark:text-slate-400' 
                : 'text-slate-800 dark:text-slate-300'
            }`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            {task.description}
          </motion.p>
        )}
        
        <TaskMeta task={task} />

        {/* Priority Badge */}
        <div className="mt-3">
          <PriorityBadge priority={task.priority} />
        </div>

        {/* Action Menu */}
        <motion.button
          className="absolute top-4 right-12 p-1.5 text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-300 transition-all duration-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={(e) => {
            e.stopPropagation();
            // Handle menu actions
          }}
        >
          <MoreHorizontal className="w-4 h-4" />
        </motion.button>
      </div>

      {/* Expanded Details */}
      <AnimatePresence>
        {task.expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <Edit3 className="w-3 h-3" />
                Edit
              </button>
              <button className="flex items-center gap-2 px-3 py-1.5 text-xs text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                <Trash2 className="w-3 h-3" />
                Delete
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const TasksAndActions: React.FC<TasksAndActionsProps> = ({ className = "" }) => {
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: '1',
      title: 'Reconcile December water meter readings',
      description: 'Match December meter readings with billing records for commercial clients',
      dueDate: 'Feb 2, 2026',
      priority: 'high',
      completed: false,
      category: 'Reconciliation',
      expanded: false
    },
    {
      id: '2',
      title: 'Categorize equipment purchases from Home Depot',
      description: 'Process and categorize all equipment purchases - pipes, fittings, tools (OVERDUE)',
      dueDate: 'Jan 28, 2026',
      priority: 'high',
      completed: false,
      category: 'Categorization',
      expanded: false
    },
    {
      id: '3',
      title: 'Review commercial client invoices for Q4',
      description: 'Review and approve all Q4 invoices for City contracts and large commercial jobs',
      dueDate: 'Feb 5, 2026',
      priority: 'medium',
      completed: false,
      category: 'Review',
      expanded: false
    },
    {
      id: '4',
      title: 'Prepare HST filing for January 31st',
      description: 'Compile all HST documentation and prepare quarterly filing (HIGH PRIORITY)',
      dueDate: 'Jan 31, 2026',
      priority: 'high',
      completed: false,
      category: 'Tax Filing',
      expanded: false
    },
    {
      id: '5',
      title: 'Match truck fuel receipts to expense accounts',
      description: 'Reconcile all fuel receipts from field trucks to proper expense categories',
      dueDate: 'Feb 7, 2026',
      priority: 'medium',
      completed: false,
      category: 'Reconciliation',
      expanded: false
    },
    {
      id: '6',
      title: 'Follow up on outstanding invoice - City of London contract',
      description: '$15,000 invoice for water main repair project - 45 days overdue (URGENT)',
      dueDate: 'Dec 15, 2025',
      priority: 'high',
      completed: false,
      category: 'Collections',
      expanded: false
    },
    {
      id: '7',
      title: 'Categorize winter equipment purchases - salt, plows',
      description: 'Process winter maintenance equipment purchases for proper tax categorization',
      dueDate: 'Feb 10, 2026',
      priority: 'low',
      completed: false,
      category: 'Categorization',
      expanded: false
    },
    {
      id: '8',
      title: 'Update depreciation schedule for new backhoe',
      description: 'Add new CAT backhoe to depreciation schedule and calculate CCA',
      dueDate: 'Feb 6, 2026',
      priority: 'medium',
      completed: false,
      category: 'Accounting',
      expanded: false
    },
    {
      id: '9',
      title: 'Reconcile petty cash for field crew expenses',
      description: 'Monthly reconciliation of petty cash used by field crews for small purchases',
      dueDate: 'Feb 28, 2026',
      priority: 'low',
      completed: false,
      category: 'Monthly Tasks',
      expanded: false
    }
  ]);

  const toggleTask = (taskId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId 
        ? { ...task, completed: !task.completed }
        : task
    ));
  };

  const expandTask = (taskId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId 
        ? { ...task, expanded: !task.expanded }
        : { ...task, expanded: false }
    ));
  };

  const addTask = () => {
    const newTask: Task = {
      id: Date.now().toString(),
      title: 'New Task',
      description: 'Task description',
      dueDate: 'Dec 31, 2024',
      priority: 'medium',
      completed: false,
      category: 'General',
      expanded: false
    };
    setTasks([newTask, ...tasks]);
  };

  return (
    <div className={`bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 rounded-3xl p-6 backdrop-blur-xl ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-black dark:text-white">
            Tasks & Actions
          </h2>
          <p className="text-slate-700 dark:text-slate-400 mt-1">
            Stay on top of your bookkeeping workflow
          </p>
        </div>
        
        <motion.button
          onClick={addTask}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 dark:from-purple-500 dark:to-purple-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300"
          whileHover={{ 
            scale: 1.05,
            boxShadow: "0 20px 25px -5px rgba(147, 51, 234, 0.3), 0 10px 10px -5px rgba(147, 51, 234, 0.2)"
          }}
          whileTap={{ scale: 0.95 }}
        >
          <Plus className="w-4 h-4" />
          Add Task
        </motion.button>
      </div>

      {/* Tasks List */}
      <div className="space-y-4">
        <AnimatePresence>
          {tasks.length > 0 ? (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onExpand={expandTask}
              />
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <div className="w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-slate-400 dark:text-slate-500" />
              </div>
              <h3 className="text-lg font-semibold text-black dark:text-white mb-2">
                No tasks yet
              </h3>
              <p className="text-slate-700 dark:text-slate-400 mb-6 max-w-sm mx-auto">
                Add your first task to stay organized and on top of your bookkeeping workflow
              </p>
              <motion.button
                onClick={addTask}
                className="px-6 py-2.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-medium hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Create First Task
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TasksAndActions;