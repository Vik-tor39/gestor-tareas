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

  if (error) return <p style={{ color: 'red', padding: '24px' }}>{error}</p>;
  if (!initialized) return <p style={{ padding: '24px' }}>Cargando...</p>;

  return (
    <div style={{ maxWidth: '600px', margin: '40px auto', padding: '0 16px', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ margin: 0 }}>{showAdminView ? 'Todas las tareas (Admin)' : 'Mis Tareas'}</h1>
        <div>
          <span style={{ marginRight: '12px', fontSize: '14px' }}>{keycloak.tokenParsed?.preferred_username}</span>
          <button onClick={() => keycloak.logout()}>Salir</button>
        </div>
      </div>

      {isAdmin && (
        <div style={{ marginBottom: '16px' }}>
          {showAdminView ? (
            <button onClick={() => setShowAdminView(false)}>Volver a mis tareas</button>
          ) : (
            <button onClick={handleShowAdminView}>Ver todas las tareas (Admin)</button>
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
    </div>
  );
}
