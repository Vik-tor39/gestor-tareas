export default function TaskList({ tasks, onComplete, onDelete }) {
  if (tasks.length === 0) {
    return <p style={{ color: '#888' }}>No hay tareas. ¡Agrega una!</p>;
  }

  return (
    <ul style={{ listStyle: 'none', padding: 0 }}>
      {tasks.map((task) => (
        <li
          key={task.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 0',
            borderBottom: '1px solid #eee',
          }}
        >
          <span
            style={{
              flex: 1,
              textDecoration: task.status === 'completed' ? 'line-through' : 'none',
              color: task.status === 'completed' ? '#888' : 'inherit',
            }}
          >
            {task.title}
          </span>
          {task.status === 'pending' && (
            <button onClick={() => onComplete(task.id)}>Completar</button>
          )}
          <button onClick={() => onDelete(task.id)} style={{ color: 'red' }}>
            Eliminar
          </button>
        </li>
      ))}
    </ul>
  );
}
