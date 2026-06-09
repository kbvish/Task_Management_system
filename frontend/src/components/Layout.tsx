import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { projectService } from "../services/api";
import type { Project } from "../services/api";
import { 
  LayoutDashboard, 
  FolderKanban, 
  LogOut, 
  Plus, 
  User, 
  Menu, 
  X, 
  FolderPlus,
  ChevronRight,
  ClipboardList
} from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");
  const [loadingProjects, setLoadingProjects] = useState(false);

  const fetchProjects = async () => {
    try {
      setLoadingProjects(true);
      const data = await projectService.getAll();
      setProjects(data);
    } catch (err) {
      console.error("Failed to fetch projects in layout:", err);
    } finally {
      setLoadingProjects(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [location.pathname]); // refetch when navigating

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    try {
      const created = await projectService.create(newProjectName, newProjectDesc);
      setNewProjectName("");
      setNewProjectDesc("");
      setShowAddProjectModal(false);
      setProjects([...projects, created]);
      navigate(`/project/${created.id}`);
    } catch (err) {
      alert("Failed to create project. Please try again.");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-[#070b13] overflow-hidden text-slate-100 font-sans">
      {/* Sidebar for Desktop */}
      <aside 
        className={`bg-[#0f172a] border-r border-slate-800/60 flex flex-col transition-all duration-300 z-30 ${
          isSidebarOpen ? "w-64" : "w-0 md:w-16"
        } overflow-hidden`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-4 border-b border-slate-800/60 gap-3">
          <div className="bg-brand-600 p-2 rounded-lg text-white">
            <ClipboardList size={20} />
          </div>
          {isSidebarOpen && (
            <span className="font-heading font-extrabold text-lg tracking-wider bg-gradient-to-r from-brand-400 to-indigo-400 bg-clip-text text-transparent">
              TASKFLOW
            </span>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {/* Dashboard Link */}
          <Link
            to="/dashboard"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              location.pathname === "/dashboard"
                ? "bg-brand-600/20 text-brand-400 border border-brand-500/20"
                : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
            }`}
          >
            <LayoutDashboard size={18} />
            {isSidebarOpen && <span>Dashboard</span>}
          </Link>

          {/* Section: Projects */}
          <div className="pt-6">
            <div className="flex items-center justify-between px-3 mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              {isSidebarOpen ? <span>My Projects</span> : <FolderKanban size={16} />}
              {isSidebarOpen && (
                <button 
                  onClick={() => setShowAddProjectModal(true)}
                  className="p-1 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-brand-400"
                  title="Create New Project"
                >
                  <Plus size={14} />
                </button>
              )}
            </div>

            {isSidebarOpen ? (
              <div className="space-y-0.5 max-h-[calc(100vh-270px)] overflow-y-auto pr-1">
                {projects.map((project) => {
                  const isActive = location.pathname === `/project/${project.id}`;
                  return (
                    <Link
                      key={project.id}
                      to={`/project/${project.id}`}
                      className={`group flex items-center justify-between px-3 py-2 rounded-md text-sm transition-all duration-200 ${
                        isActive
                          ? "bg-slate-800 text-slate-100 font-medium"
                          : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <div className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-brand-500" : "bg-slate-600 group-hover:bg-slate-400"}`} />
                        <span className="truncate">{project.name}</span>
                      </div>
                      <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-500" />
                    </Link>
                  );
                })}
                {projects.length === 0 && !loadingProjects && (
                  <p className="text-xs text-slate-500 px-3 py-2 italic">No projects yet</p>
                )}
                {loadingProjects && (
                  <p className="text-xs text-slate-500 px-3 py-2 italic">Loading...</p>
                )}
              </div>
            ) : (
              isSidebarOpen === false && (
                <div className="flex flex-col items-center gap-2 pt-2">
                  <button 
                    onClick={() => setShowAddProjectModal(true)}
                    className="p-1.5 bg-slate-800 hover:bg-brand-600 text-brand-400 hover:text-white rounded-lg transition-colors"
                  >
                    <FolderPlus size={16} />
                  </button>
                </div>
              )
            )}
          </div>
        </nav>

        {/* User profile details bottom footer */}
        <div className="p-3 border-t border-slate-800/60 bg-[#0c1222]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-brand-400 border border-slate-700">
              <User size={18} />
            </div>
            {isSidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-500 truncate">Logged in as</p>
                <p className="text-xs font-semibold text-slate-300 truncate" title={user?.email}>
                  {user?.email}
                </p>
              </div>
            )}
            {isSidebarOpen && (
              <button 
                onClick={handleLogout}
                className="p-1.5 hover:bg-red-500/10 hover:text-red-400 rounded-lg text-slate-400 transition-colors"
                title="Sign Out"
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
          {!isSidebarOpen && (
            <button 
              onClick={handleLogout}
              className="mt-2 w-full flex justify-center p-2 hover:bg-red-500/10 hover:text-red-400 rounded-lg text-slate-400 transition-colors"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </aside>

      {/* Main content wrapper */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Navbar */}
        <header className="h-16 border-b border-slate-800/60 bg-[#0f172a]/40 backdrop-blur-md flex items-center justify-between px-6 z-20">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-100 transition-colors"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-lg font-heading font-semibold text-slate-200">
              Workspace
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              API Connected
            </span>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto bg-[#070b13] relative">
          {children}
        </main>
      </div>

      {/* Modal: Add Project */}
      {showAddProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0f172a] border border-slate-800 rounded-xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
              <h3 className="font-heading font-bold text-lg text-slate-100">Create New Project</h3>
              <button 
                onClick={() => setShowAddProjectModal(false)}
                className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateProject} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Project Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Website Redesign"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full bg-[#070b13] border border-slate-800 focus:border-brand-500 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-600 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description (Optional)</label>
                <textarea
                  placeholder="Describe your project goals..."
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  rows={3}
                  className="w-full bg-[#070b13] border border-slate-800 focus:border-brand-500 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-600 focus:outline-none transition-colors resize-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddProjectModal(false)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-sm bg-brand-600 hover:bg-brand-500 font-semibold text-white transition-all shadow-lg shadow-brand-600/20"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
