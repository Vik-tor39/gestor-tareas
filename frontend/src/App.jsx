import { useEffect, useRef, useState } from 'react';
import keycloak from './keycloak';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import AdminTaskList from './components/AdminTaskList';
import * as api from './api/tasks';

export default function App() {
  const [initialized, setInitialized] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState(null);
  const [showAdminView, setShowAdminView] = useState(false);
  const [allTasks, setAllTasks] = useState([]);
  const didInit = useRef(false);
  const isAdmin = keycloak.tokenParsed?.realm_access?.roles?.includes('admin') ?? false;

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;

    keycloak
      .init({ onLoad: 'login-required', pkceMethod: 'S256' })
      .then((authenticated) => {
        if (authenticated) {
          setInitialized(true);
          loadTasks();
        }
      })
      .catch(() => setError('No se pudo conectar con Keycloak'));
  }, []);

  async function loadTasks() {
    try {
      await keycloak.updateToken(30);
      const { tasks } = await api.fetchTasks(keycloak.token);
      setTasks(tasks);
    } catch {
      setError('Error al cargar tareas');
    }
  }

  async function handleAdd(title) {
    await keycloak.updateToken(30);
    const { task } = await api.createTask(keycloak.token, title);
    setTasks((prev) => [task, ...prev]);
  }

  async function handleComplete(id) {
    await keycloak.updateToken(30);
    const { task } = await api.completeTask(keycloak.token, id);
    setTasks((prev) => prev.map((t) => (t.id === id ? task : t)));
  }

  async function handleDelete(id) {
    await keycloak.updateToken(30);
    await api.deleteTask(keycloak.token, id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  async function handleShowAdminView() {
    try {
      await keycloak.updateToken(30);
      const { tasks } = await api.fetchAllTasks(keycloak.token);
      setAllTasks(tasks);
      setShowAdminView(true);
    } catch {
      setError('Error al cargar todas las tareas');
    }
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <p className="rounded-lg border border-red-200 bg-red-50 px-5 py-4 font-body text-red-700">{error}</p>
      </div>
    );
  }
  if (!initialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-body text-navy/70">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-navy">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-5 sm:px-6">
          <h1 className="font-heading text-xl font-semibold text-white sm:text-2xl">
            {showAdminView ? 'Todas las tareas' : 'Mis Tareas'}
            {showAdminView && (
              <span className="ml-2 rounded-full bg-accent/20 px-2.5 py-0.5 font-body text-xs font-medium text-accent-100 align-middle">
                Admin
              </span>
            )}
          </h1>
          <div className="flex items-center gap-3">
            <span className="hidden font-body text-sm text-white/70 sm:inline">
              {keycloak.tokenParsed?.preferred_username}
            </span>
            <button
              onClick={() => keycloak.logout()}
              className="rounded-md border border-white/20 px-3 py-1.5 font-body text-sm text-white/90 transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        {isAdmin && (
          <div className="mb-6">
            {showAdminView ? (
              <button
                onClick={() => setShowAdminView(false)}
                className="rounded-md border border-navy/15 bg-white px-4 py-2 font-body text-sm font-medium text-navy shadow-sm transition hover:bg-navy-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                ← Volver a mis tareas
              </button>
            ) : (
              <button
                onClick={handleShowAdminView}
                className="rounded-md bg-accent px-4 py-2 font-body text-sm font-medium text-white shadow-sm transition hover:bg-accent-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-700"
              >
                Ver todas las tareas (Admin)
              </button>
            )}
          </div>
        )}

        {showAdminView ? (
          <AdminTaskList tasks={allTasks} />
        ) : (
          <>
            <TaskForm onAdd={handleAdd} />
            <TaskList tasks={tasks} onComplete={handleComplete} onDelete={handleDelete} />
          </>
        )}
      </main>
    </div>
  );
}
