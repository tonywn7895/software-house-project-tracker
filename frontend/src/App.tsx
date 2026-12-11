import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { Columns3, FolderPlus, Loader2, LogOut, Trash2 } from "lucide-react";
import { api, tokenStorage } from "./api";
import { AuthScreen } from "./components/AuthScreen";
import { KanbanBoard } from "./components/KanbanBoard";
import { ProjectModal } from "./components/ProjectModal";
import { TaskModal } from "./components/TaskModal";
import type {
  Project,
  ProjectWithTasks,
  Task,
  TaskPriority,
  TaskStatus,
  User,
} from "./types";
import "./index.css";

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<ProjectWithTasks | null>(null);
  const [loadingBoard, setLoadingBoard] = useState(false);

  const [showProjectModal, setShowProjectModal] = useState(false);
  const [taskModal, setTaskModal] = useState<{
    open: boolean;
    defaultStatus: TaskStatus;
    editingTask: Task | null;
  }>({ open: false, defaultStatus: "TODO", editingTask: null });

  useEffect(() => {
    const token = tokenStorage.get();
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    api.auth
      .me()
      .then((res) => setUser(res.user))
      .catch(() => tokenStorage.clear())
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    loadProjects();
  }, [user]);

  async function loadProjects(selectProjectId?: number) {
    const list = await api.projects.list();
    setProjects(list);

    const targetId = selectProjectId ?? activeProject?.id ?? list[0]?.id;
    if (targetId) {
      await selectProject(targetId);
    } else {
      setActiveProject(null);
    }
  }

  async function selectProject(id: number) {
    setLoadingBoard(true);
    try {
      const detail = await api.projects.get(id);
      setActiveProject(detail);
    } finally {
      setLoadingBoard(false);
    }
  }

  async function handleCreateProject(payload: {
    name: string;
    description: string;
    color: string;
  }) {
    const created = await api.projects.create(payload);
    await loadProjects(created.id);
  }

  async function handleSaveTask(payload: {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    tag: string;
  }) {
    if (!activeProject) return;

    if (taskModal.editingTask) {
      const updated = await api.tasks.update(taskModal.editingTask.id, payload);
      setActiveProject({
        ...activeProject,
        tasks: activeProject.tasks.map((t) => (t.id === updated.id ? updated : t)),
      });
    } else {
      const created = await api.tasks.create({
        ...payload,
        projectId: activeProject.id,
      });
      setActiveProject({
        ...activeProject,
        tasks: [...activeProject.tasks, created],
      });
    }

    const list = await api.projects.list();
    setProjects(list);
  }

  async function handleMoveTask(taskId: number, newStatus: TaskStatus) {
    if (!activeProject) return;

    const targetTask = activeProject.tasks.find((t) => t.id === taskId);
    if (!targetTask || targetTask.status === newStatus) return;

    const previousTasks = activeProject.tasks;

    const updatedTasks = activeProject.tasks.map((t) =>
      t.id === taskId ? { ...t, status: newStatus } : t
    );
    setActiveProject({ ...activeProject, tasks: updatedTasks });

    if (newStatus === "DONE") {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
    }

    try {
      await api.tasks.update(taskId, { status: newStatus });
      const list = await api.projects.list();
      setProjects(list);
    } catch {
      setActiveProject({ ...activeProject, tasks: previousTasks });
      alert("Failed to move task. Please try again.");
    }
  }

  async function handleDeleteTask(taskId: number) {
    if (!activeProject || !confirm("Delete this task?")) return;
    await api.tasks.delete(taskId);
    setActiveProject({
      ...activeProject,
      tasks: activeProject.tasks.filter((t) => t.id !== taskId),
    });
    const list = await api.projects.list();
    setProjects(list);
  }

  async function handleDeleteProject(projectId: number) {
    if (!confirm("Delete this project and all its tasks?")) return;
    await api.projects.delete(projectId);
    await loadProjects();
  }

  function handleLogout() {
    tokenStorage.clear();
    setUser(null);
    setProjects([]);
    setActiveProject(null);
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
        Loading workspace...
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthSuccess={setUser} />;
  }

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      <aside className="w-64 shrink-0 border-r border-slate-800 bg-slate-900/80 flex flex-col">
        <div className="p-5 border-b border-slate-800 flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
            <Columns3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-sm text-white">Project Tracker</h1>
            <p className="text-[11px] text-slate-400">Bun + Elysia + React</p>
          </div>
        </div>

        <div className="flex-1 p-3 overflow-y-auto">
          <div className="flex items-center justify-between px-2 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Projects
            </span>
            <button
              type="button"
              onClick={() => setShowProjectModal(true)}
              title="New Project"
              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1">
            {projects.map((p) => {
              const isActive = activeProject?.id === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => selectProject(p.id)}
                  className={`group flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition ${
                    isActive
                      ? "bg-indigo-500/20 text-white border border-indigo-500/30"
                      : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: p.color }}
                    />
                    <div className="truncate">
                      <p className="text-sm font-medium truncate">{p.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {p.stats?.progress ?? 0}% complete
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteProject(p.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-800 text-slate-500 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-4 border-t border-slate-800 flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{user.name}</p>
            <p className="text-xs text-slate-500 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className="p-2 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {loadingBoard && !activeProject ? (
        <div className="flex-1 flex items-center justify-center text-slate-400 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
          Loading board...
        </div>
      ) : activeProject ? (
        <KanbanBoard
          project={activeProject}
          onMoveTask={handleMoveTask}
          onAddTask={(defaultStatus) =>
            setTaskModal({ open: true, defaultStatus, editingTask: null })
          }
          onEditTask={(task) =>
            setTaskModal({ open: true, defaultStatus: task.status, editingTask: task })
          }
          onDeleteTask={handleDeleteTask}
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-slate-400">
          <p>No projects yet.</p>
          <button
            type="button"
            onClick={() => setShowProjectModal(true)}
            className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold cursor-pointer"
          >
            + Create your first project
          </button>
        </div>
      )}

      {showProjectModal && (
        <ProjectModal
          onClose={() => setShowProjectModal(false)}
          onCreate={handleCreateProject}
        />
      )}

      {taskModal.open && (
        <TaskModal
          defaultStatus={taskModal.defaultStatus}
          editingTask={taskModal.editingTask}
          onClose={() => setTaskModal({ ...taskModal, open: false })}
          onSave={handleSaveTask}
        />
      )}
    </div>
  );
}

export default App;