const API = import.meta.env.VITE_API_URL;

function headers(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchTasks(token) {
  const res = await fetch(`${API}/api/tasks`, { headers: headers(token) });
  if (!res.ok) throw new Error('Error al cargar tareas');
  return res.json();
}

export async function fetchAllTasks(token) {
  const res = await fetch(`${API}/api/tasks/all`, { headers: headers(token) });
  if (!res.ok) throw new Error('Error al cargar todas las tareas');
  return res.json();
}

export async function createTask(token, title) {
  const res = await fetch(`${API}/api/tasks`, {
    method: 'POST',
    headers: headers(token),
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error('Error al crear tarea');
  return res.json();
}

export async function completeTask(token, id) {
  const res = await fetch(`${API}/api/tasks/${id}/complete`, {
    method: 'PATCH',
    headers: headers(token),
  });
  if (!res.ok) throw new Error('Error al completar tarea');
  return res.json();
}

export async function deleteTask(token, id) {
  const res = await fetch(`${API}/api/tasks/${id}`, {
    method: 'DELETE',
    headers: headers(token),
  });
  if (!res.ok) throw new Error('Error al eliminar tarea');
}
