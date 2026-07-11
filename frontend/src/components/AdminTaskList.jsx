export default function AdminTaskList({ tasks }) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-navy/20 bg-white/60 px-6 py-10 text-center">
        <p className="font-heading text-lg font-semibold text-navy">No hay tareas registradas</p>
        <p className="mx-auto mt-1 max-w-sm font-body text-sm text-navy/60">
          Cuando los usuarios creen tareas, aparecerán aquí con su información completa.
        </p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {tasks.map((task) => {
        const isCompleted = task.status === 'completed';
        return (
          <li
            key={task.id}
            className="flex flex-col gap-3 rounded-lg border border-navy/10 bg-white p-4 shadow-sm transition hover:shadow-md"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-2.5 py-0.5 font-body text-xs font-medium text-navy">
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3 text-navy/60">
                  <path d="M10 9a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-6 9a6 6 0 1 1 12 0 1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z" />
                </svg>
                <span className="font-mono">{task.user_id}</span>
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-body text-xs font-medium ${
                  isCompleted ? 'bg-emerald-50 text-emerald-700' : 'bg-accent-50 text-accent-700'
                }`}
              >
                {isCompleted ? (
                  <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3">
                    <path
                      fillRule="evenodd"
                      d="M16.7 5.3a1 1 0 0 1 0 1.4l-7 7a1 1 0 0 1-1.4 0l-3-3a1 1 0 1 1 1.4-1.4l2.3 2.29 6.3-6.29a1 1 0 0 1 1.4 0Z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  <svg viewBox="0 0 8 8" fill="currentColor" className="h-2 w-2">
                    <circle cx="4" cy="4" r="4" />
                  </svg>
                )}
                {isCompleted ? 'Completada' : 'Pendiente'}
              </span>
            </div>

            <p
              className={`font-heading font-semibold ${isCompleted ? 'text-navy/40 line-through' : 'text-navy'}`}
            >
              {task.title}
            </p>

            <p className="font-body text-xs text-navy/50">
              {task.completed_at ? `Completada el ${new Date(task.completed_at).toLocaleString()}` : 'Sin completar'}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
