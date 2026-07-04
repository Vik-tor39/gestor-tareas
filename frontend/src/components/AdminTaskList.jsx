export default function AdminTaskList({ tasks }) {
  if (tasks.length === 0) {
    return <p style={{ color: '#888' }}>No hay tareas registradas.</p>;
  }

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ textAlign: 'left', borderBottom: '2px solid #ccc' }}>
          <th style={{ padding: '8px' }}>Título</th>
          <th style={{ padding: '8px' }}>Usuario (sub)</th>
          <th style={{ padding: '8px' }}>Estado</th>
          <th style={{ padding: '8px' }}>Completada</th>
        </tr>
      </thead>
      <tbody>
        {tasks.map((task) => (
          <tr key={task.id} style={{ borderBottom: '1px solid #eee' }}>
            <td style={{ padding: '8px' }}>{task.title}</td>
            <td style={{ padding: '8px', fontSize: '12px', color: '#666' }}>{task.user_id}</td>
            <td style={{ padding: '8px' }}>{task.status}</td>
            <td style={{ padding: '8px' }}>
              {task.completed_at ? new Date(task.completed_at).toLocaleString() : '-'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
