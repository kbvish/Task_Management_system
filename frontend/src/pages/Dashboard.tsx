import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { projectService, taskService } from "../services/api";
import type { Project, Task } from "../services/api";
import { 
  FolderKanban, 
  CheckCircle2, 
  Clock, 
  ListTodo, 
  PlusCircle, 
  ArrowUpRight,
  TrendingUp,
  FileText,
  Trash2,
  Edit2
} from "lucide-react";

export const Dashboard: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // States for creating a project
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");

  // States for editing a project
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError("");
      const projectsData = await projectService.getAll();
      setProjects(projectsData);

      // Fetch tasks for each project in parallel
      const tasksPromises = projectsData.map(async (project) => {
        try {
          return await taskService.getByProject(project.id);
        } catch (err) {
          console.error(`Failed to fetch tasks for project ${project.id}:`, err);
          return [];
        }
      });

      const results = await Promise.all(tasksPromises);
      const allTasks = results.flat();
      // Sort tasks by created_at descending if timestamps exist
      allTasks.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setTasks(allTasks);
    } catch (err: any) {
      setError("Failed to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      await projectService.create(name, desc);
      setName("");
      setDesc("");
      setShowCreateModal(false);
      loadDashboardData();
    } catch (err) {
      alert("Failed to create project.");
    }
  };

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editName.trim()) return;

    try {
      await projectService.update(editingProject.id, editName, editDesc);
      setEditingProject(null);
      loadDashboardData();
    } catch (err) {
      alert("Failed to update project.");
    }
  };

  const handleDeleteProject = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this project? All associated tasks will be permanently removed.")) {
      return;
    }

    try {
      await projectService.delete(id);
      loadDashboardData();
    } catch (err) {
      alert("Failed to delete project.");
    }
  };

  // Metrics
  const totalProjects = projects.length;
  const totalTasks = tasks.length;
  const todoTasks = tasks.filter((t) => t.status === "todo").length;
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress").length;
  const doneTasks = tasks.filter((t) => t.status === "done").length;

  return (
    <div className="p-6 space-y-8 animate-fade-in max-w-7xl mx-auto">
      {/* Header Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-heading font-extrabold text-slate-100 flex items-center gap-2">
            Workspace Overview <TrendingUp className="text-brand-500" size={24} />
          </h2>
          <p className="text-slate-400 mt-1">Real-time status updates and metrics across all your active projects.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold px-5 py-2.5 rounded-xl transition-all duration-200 shadow-lg shadow-brand-600/10 hover:shadow-brand-600/20 self-start"
        >
          <PlusCircle size={18} />
          Create Project
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-4 text-center">
          {error}
        </div>
      )}

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {/* Total Projects Card */}
        <div className="bg-[#0f172a] border border-slate-800/60 p-5 rounded-2xl flex items-center justify-between shadow-xl">
          <div>
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Projects</span>
            <span className="block text-3xl font-heading font-bold text-slate-200 mt-2">{loading ? "..." : totalProjects}</span>
          </div>
          <div className="p-3 bg-brand-500/10 rounded-xl text-brand-400">
            <FolderKanban size={22} />
          </div>
        </div>

        {/* Total Tasks Card */}
        <div className="bg-[#0f172a] border border-slate-800/60 p-5 rounded-2xl flex items-center justify-between shadow-xl">
          <div>
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Tasks</span>
            <span className="block text-3xl font-heading font-bold text-slate-200 mt-2">{loading ? "..." : totalTasks}</span>
          </div>
          <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
            <FileText size={22} />
          </div>
        </div>

        {/* Todo Tasks Card */}
        <div className="bg-[#0f172a] border border-slate-800/60 p-5 rounded-2xl flex items-center justify-between shadow-xl">
          <div>
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">To Do</span>
            <span className="block text-3xl font-heading font-bold text-blue-400 mt-2">{loading ? "..." : todoTasks}</span>
          </div>
          <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
            <ListTodo size={22} />
          </div>
        </div>

        {/* In Progress Tasks Card */}
        <div className="bg-[#0f172a] border border-slate-800/60 p-5 rounded-2xl flex items-center justify-between shadow-xl">
          <div>
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">In Progress</span>
            <span className="block text-3xl font-heading font-bold text-amber-400 mt-2">{loading ? "..." : inProgressTasks}</span>
          </div>
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
            <Clock size={22} />
          </div>
        </div>

        {/* Completed Tasks Card */}
        <div className="bg-[#0f172a] border border-slate-800/60 p-5 rounded-2xl flex items-center justify-between shadow-xl">
          <div>
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Done</span>
            <span className="block text-3xl font-heading font-bold text-emerald-400 mt-2">{loading ? "..." : doneTasks}</span>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <CheckCircle2 size={22} />
          </div>
        </div>
      </div>

      {/* Main Section Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Projects Cards List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xl font-heading font-bold text-slate-200">Active Projects</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((project) => {
              const projectTaskCount = tasks.filter((t) => t.project_id === project.id).length;
              return (
                <div 
                  key={project.id} 
                  className="bg-[#0f172a] border border-slate-800/60 hover:border-slate-700/60 rounded-2xl p-5 shadow-lg flex flex-col justify-between group transition-all duration-200"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Link 
                        to={`/project/${project.id}`} 
                        className="font-heading font-semibold text-lg text-slate-200 hover:text-brand-400 flex items-center gap-1.5 transition-colors"
                      >
                        {project.name}
                        <ArrowUpRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setEditingProject(project);
                            setEditName(project.name);
                            setEditDesc(project.description || "");
                          }}
                          className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-brand-400 transition-colors"
                          title="Edit Project"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDeleteProject(project.id)}
                          className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-red-400 transition-colors"
                          title="Delete Project"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-slate-400 line-clamp-2 min-h-[40px]">
                      {project.description || "No description provided."}
                    </p>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500">
                    <span>{projectTaskCount} tasks registered</span>
                    <Link 
                      to={`/project/${project.id}`}
                      className="text-brand-400 font-semibold group-hover:underline"
                    >
                      View Board
                    </Link>
                  </div>
                </div>
              );
            })}
            {projects.length === 0 && !loading && (
              <div className="col-span-2 bg-[#0f172a] border border-slate-800/60 rounded-2xl p-8 text-center text-slate-500">
                <FolderKanban className="mx-auto text-slate-600 mb-3" size={36} />
                <p className="font-semibold text-slate-400">No active projects found</p>
                <p className="text-xs text-slate-500 mt-1">Create your first project to start tracking tasks.</p>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="mt-4 inline-flex items-center gap-2 bg-brand-600/10 hover:bg-brand-600 text-brand-400 hover:text-white px-4 py-2 rounded-lg text-sm transition-all"
                >
                  <PlusCircle size={14} /> Create a Project
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity / Tasks Overview */}
        <div className="space-y-4">
          <h3 className="text-xl font-heading font-bold text-slate-200">Recent Tasks</h3>
          <div className="bg-[#0f172a] border border-slate-800/60 rounded-2xl p-5 shadow-lg max-h-[420px] overflow-y-auto space-y-3.5">
            {tasks.slice(0, 10).map((task) => {
              const taskProject = projects.find((p) => p.id === task.project_id);
              return (
                <div key={task.id} className="group border-b border-slate-800/40 last:border-0 pb-3 last:pb-0">
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-semibold text-sm text-slate-200 truncate group-hover:text-brand-400 transition-colors">
                      {task.title}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize shrink-0 ${
                      task.status === "done" 
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                        : task.status === "in_progress" 
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                    }`}>
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                    {task.description || "No description."}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2">
                    <span className="font-medium truncate bg-slate-800/60 px-1.5 py-0.5 rounded">
                      📁 {taskProject ? taskProject.name : "Unknown Project"}
                    </span>
                    <span>{new Date(task.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
            {tasks.length === 0 && !loading && (
              <div className="text-center py-8 text-slate-500 italic text-sm">
                No active tasks in any projects.
              </div>
            )}
            {loading && (
              <div className="text-center py-8 text-slate-500 italic text-sm">
                Loading workspace statistics...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal: Create Project */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-[#0f172a] border border-slate-800 rounded-xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
              <h3 className="font-heading font-bold text-lg text-slate-100">Create New Project</h3>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
            </div>
            <form onSubmit={handleCreateProject} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Project Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mobile Application"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#070b13] border border-slate-800 focus:border-brand-500 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-600 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description (Optional)</label>
                <textarea
                  placeholder="Goals or requirements for the project..."
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  rows={3}
                  className="w-full bg-[#070b13] border border-slate-800 focus:border-brand-500 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-600 focus:outline-none transition-colors resize-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-sm bg-brand-600 hover:bg-brand-500 font-semibold text-white transition-all shadow-lg"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Project */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-[#0f172a] border border-slate-800 rounded-xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
              <h3 className="font-heading font-bold text-lg text-slate-100">Edit Project</h3>
              <button 
                onClick={() => setEditingProject(null)}
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
            </div>
            <form onSubmit={handleUpdateProject} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Project Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-[#070b13] border border-slate-800 focus:border-brand-500 rounded-lg px-4 py-2 text-slate-100 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description</label>
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  rows={3}
                  className="w-full bg-[#070b13] border border-slate-800 focus:border-brand-500 rounded-lg px-4 py-2 text-slate-100 focus:outline-none transition-colors resize-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-sm bg-brand-600 hover:bg-brand-500 font-semibold text-white transition-all shadow-lg"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
