import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { projectService, taskService } from "../services/api";
import type { Project, Task, TaskStatus } from "../services/api";
import { 
  Plus, 
  Trash2, 
  ChevronRight, 
  ChevronLeft, 
  Calendar,
  Edit2, 
  Clock, 
  CheckCircle2, 
  HelpCircle,
  X,
  FileText,
  AlertCircle
} from "lucide-react";

export const ProjectBoard: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // States for creating a task
  const [activeAddTaskColumn, setActiveAddTaskColumn] = useState<TaskStatus | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");

  // States for editing a task
  const [activeEditTask, setActiveEditTask] = useState<Task | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState("");
  const [editTaskDesc, setEditTaskDesc] = useState("");
  const [editTaskStatus, setEditTaskStatus] = useState<TaskStatus>("todo");

  const id = Number(projectId);

  const loadBoard = useCallback(async () => {
    if (isNaN(id)) return;
    try {
      setLoading(true);
      setError("");
      // Fetch project details
      const projectData = await projectService.getById(id);
      setProject(projectData);

      // Fetch project tasks
      const tasksData = await taskService.getByProject(id);
      setTasks(tasksData);
    } catch (err: any) {
      setError("Failed to load project board. Project might not exist or you don't have access.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  const handleCreateTask = async (status: TaskStatus) => {
    if (!newTaskTitle.trim()) return;

    try {
      const created = await taskService.create({
        title: newTaskTitle,
        description: newTaskDesc,
        status,
        project_id: id,
      });
      setTasks((prev) => [...prev, created]);
      setNewTaskTitle("");
      setNewTaskDesc("");
      setActiveAddTaskColumn(null);
    } catch (err) {
      alert("Failed to create task.");
    }
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEditTask) return;

    try {
      const updated = await taskService.update(activeEditTask.id, {
        title: editTaskTitle,
        description: editTaskDesc,
        status: editTaskStatus,
      });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setActiveEditTask(null);
    } catch (err) {
      alert("Failed to update task.");
    }
  };

  const handleShiftStatus = async (task: Task, direction: "next" | "prev") => {
    const statusOrder: TaskStatus[] = ["todo", "in_progress", "done"];
    const currentIndex = statusOrder.indexOf(task.status);
    let nextIndex = currentIndex;

    if (direction === "next" && currentIndex < statusOrder.length - 1) {
      nextIndex += 1;
    } else if (direction === "prev" && currentIndex > 0) {
      nextIndex -= 1;
    }

    if (nextIndex === currentIndex) return;

    const nextStatus = statusOrder[nextIndex];
    try {
      // Optimistic Update
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
      );
      await taskService.update(task.id, { status: nextStatus });
    } catch (err) {
      // Rollback
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: task.status } : t))
      );
      alert("Failed to shift task status.");
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      // Optimistic update
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      await taskService.delete(taskId);
      if (activeEditTask?.id === taskId) {
        setActiveEditTask(null);
      }
    } catch (err) {
      loadBoard(); // rollback
      alert("Failed to delete task.");
    }
  };

  const handleDeleteProject = async () => {
    if (
      !window.confirm(
        "Are you sure you want to delete this project? All tasks inside will be permanently deleted."
      )
    ) {
      return;
    }

    try {
      await projectService.delete(id);
      navigate("/dashboard");
    } catch (err) {
      alert("Failed to delete project.");
    }
  };

  const openEditModal = (task: Task) => {
    setActiveEditTask(task);
    setEditTaskTitle(task.title);
    setEditTaskDesc(task.description || "");
    setEditTaskStatus(task.status);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-slate-400">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm">Loading project board...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="p-8 max-w-lg mx-auto text-center space-y-4">
        <AlertCircle size={48} className="text-red-400 mx-auto" />
        <h3 className="text-xl font-bold font-heading text-slate-200">Error Loading Board</h3>
        <p className="text-slate-400 text-sm">{error || "Project board could not be loaded."}</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="bg-brand-600 hover:bg-brand-500 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-all"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const columns: { title: string; status: TaskStatus; icon: React.ReactNode; colorClass: string; bgClass: string; borderClass: string }[] = [
    {
      title: "To Do",
      status: "todo",
      icon: <HelpCircle size={16} />,
      colorClass: "text-blue-400",
      bgClass: "bg-blue-500/10",
      borderClass: "border-blue-500/20",
    },
    {
      title: "In Progress",
      status: "in_progress",
      icon: <Clock size={16} />,
      colorClass: "text-amber-400",
      bgClass: "bg-amber-500/10",
      borderClass: "border-amber-500/20",
    },
    {
      title: "Done",
      status: "done",
      icon: <CheckCircle2 size={16} />,
      colorClass: "text-emerald-400",
      bgClass: "bg-emerald-500/10",
      borderClass: "border-emerald-500/20",
    },
  ];

  return (
    <div className="p-6 h-[calc(100vh-64px)] flex flex-col space-y-6 overflow-hidden">
      {/* Board Header details */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-heading font-extrabold text-slate-200">{project.name}</span>
            <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono border border-slate-700">
              ID: {project.id}
            </span>
          </div>
          <p className="text-sm text-slate-400 max-w-2xl">{project.description || "No project description provided."}</p>
        </div>

        {/* Project Options */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleDeleteProject}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-red-500/20 text-red-400 bg-red-500/5 hover:bg-red-500 hover:text-white rounded-lg text-xs font-semibold transition-all duration-200"
          >
            <Trash2 size={14} /> Delete Project
          </button>
        </div>
      </div>

      {/* Columns Container */}
      <div className="flex-1 flex gap-5 overflow-x-auto overflow-y-hidden pb-4">
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.status);
          const isAdding = activeAddTaskColumn === col.status;

          return (
            <div
              key={col.status}
              className="flex-1 min-w-[280px] bg-[#0f172a]/40 border border-slate-800/40 rounded-2xl flex flex-col max-h-full overflow-hidden"
            >
              {/* Column Header */}
              <div className="p-4 border-b border-slate-800/40 flex items-center justify-between shrink-0 bg-[#0f172a]/20">
                <div className="flex items-center gap-2">
                  <span className={col.colorClass}>{col.icon}</span>
                  <span className="font-heading font-bold text-slate-300 text-sm">{col.title}</span>
                  <span className="text-xs font-bold text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded-full">
                    {colTasks.length}
                  </span>
                </div>
                <button
                  onClick={() => setActiveAddTaskColumn(isAdding ? null : col.status)}
                  className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-brand-400 transition-colors"
                  title="Add task to column"
                >
                  <Plus size={16} />
                </button>
              </div>

              {/* Task Adding Form Box */}
              {isAdding && (
                <div className="p-3 border-b border-slate-800/60 bg-[#0c1222] space-y-3 shrink-0 animate-fade-in">
                  <input
                    type="text"
                    required
                    placeholder="Task title..."
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    className="w-full bg-[#070b13] border border-slate-800 focus:border-brand-500 rounded-lg px-3 py-1.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none"
                  />
                  <textarea
                    placeholder="Task details (optional)..."
                    value={newTaskDesc}
                    onChange={(e) => setNewTaskDesc(e.target.value)}
                    rows={2}
                    className="w-full bg-[#070b13] border border-slate-800 focus:border-brand-500 rounded-lg px-3 py-1.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none resize-none"
                  />
                  <div className="flex items-center justify-end gap-2 text-xs">
                    <button
                      onClick={() => {
                        setActiveAddTaskColumn(null);
                        setNewTaskTitle("");
                        setNewTaskDesc("");
                      }}
                      className="px-2.5 py-1.5 rounded text-slate-400 hover:bg-slate-800 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleCreateTask(col.status)}
                      className="px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-lg transition-colors"
                    >
                      Add Task
                    </button>
                  </div>
                </div>
              )}

              {/* Task Cards List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {colTasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-[#0f172a] border border-slate-800/60 hover:border-slate-700/60 rounded-xl p-3.5 shadow-md group flex flex-col gap-2 relative transition-all duration-200"
                  >
                    {/* Task Card Header */}
                    <div className="flex justify-between items-start gap-3">
                      <span
                        onClick={() => openEditModal(task)}
                        className="font-semibold text-sm text-slate-200 group-hover:text-brand-400 cursor-pointer transition-colors break-words font-heading leading-tight"
                      >
                        {task.title}
                      </span>
                    </div>

                    {/* Task Card Description */}
                    {task.description && (
                      <p className="text-xs text-slate-400 line-clamp-2 break-words leading-relaxed">
                        {task.description}
                      </p>
                    )}

                    {/* Task Card Actions Row */}
                    <div className="mt-2 pt-2 border-t border-slate-800/40 flex items-center justify-between text-[10px] text-slate-500">
                      <div className="flex items-center gap-1">
                        <Calendar size={10} />
                        <span>{new Date(task.created_at).toLocaleDateString()}</span>
                      </div>
                      
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleShiftStatus(task, "prev")}
                          disabled={col.status === "todo"}
                          className={`p-1 hover:bg-slate-800 rounded transition-colors ${
                            col.status === "todo" ? "text-slate-700 cursor-not-allowed" : "text-slate-400 hover:text-brand-400"
                          }`}
                          title="Move Left"
                        >
                          <ChevronLeft size={12} />
                        </button>
                        <button
                          onClick={() => openEditModal(task)}
                          className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-indigo-400 transition-colors"
                          title="Edit Details"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-red-400 transition-colors"
                          title="Delete Task"
                        >
                          <Trash2 size={12} />
                        </button>
                        <button
                          onClick={() => handleShiftStatus(task, "next")}
                          disabled={col.status === "done"}
                          className={`p-1 hover:bg-slate-800 rounded transition-colors ${
                            col.status === "done" ? "text-slate-700 cursor-not-allowed" : "text-slate-400 hover:text-brand-400"
                          }`}
                          title="Move Right"
                        >
                          <ChevronRight size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {colTasks.length === 0 && (
                  <div className="text-center py-8 text-slate-600 text-xs italic border border-dashed border-slate-800/60 rounded-xl">
                    No tasks in this list
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Edit Task Details */}
      {activeEditTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-[#0f172a] border border-slate-800 rounded-xl max-w-md w-full shadow-2xl overflow-hidden animate-fade-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileText size={18} className="text-brand-400" />
                <h3 className="font-heading font-bold text-lg text-slate-100">Task Details</h3>
              </div>
              <button 
                onClick={() => setActiveEditTask(null)}
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleUpdateTask} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Title</label>
                <input
                  type="text"
                  required
                  value={editTaskTitle}
                  onChange={(e) => setEditTaskTitle(e.target.value)}
                  className="w-full bg-[#070b13] border border-slate-800 focus:border-brand-500 rounded-lg px-4 py-2 text-slate-100 focus:outline-none transition-colors text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description</label>
                <textarea
                  value={editTaskDesc}
                  onChange={(e) => setEditTaskDesc(e.target.value)}
                  rows={4}
                  className="w-full bg-[#070b13] border border-slate-800 focus:border-brand-500 rounded-lg px-4 py-2 text-slate-100 focus:outline-none transition-colors resize-none text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Column Status</label>
                <select
                  value={editTaskStatus}
                  onChange={(e) => setEditTaskStatus(e.target.value as TaskStatus)}
                  className="w-full bg-[#070b13] border border-slate-800 focus:border-brand-500 rounded-lg px-4 py-2 text-slate-100 focus:outline-none transition-colors text-sm capitalize"
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-slate-800/60">
                <button
                  type="button"
                  onClick={() => handleDeleteTask(activeEditTask.id)}
                  className="flex items-center gap-1.5 px-3 py-2 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-lg text-xs font-semibold transition-all"
                >
                  <Trash2 size={13} /> Delete Task
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveEditTask(null)}
                    className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg text-sm bg-brand-600 hover:bg-brand-500 font-semibold text-white transition-all shadow-lg shadow-brand-600/10"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
