export default function TaskList({ tasks, onComplete, onDelete }) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-navy/20 bg-white/60 px-6 py-10 text-center">
        <p className="font-heading text-lg font-semibold text-navy">Aún no tienes tareas</p>
        <p className="mx-auto mt-1 max-w-sm font-body text-sm text-navy/60">
          Usa el formulario de arriba para crear la primera y empezar a organizar tu día.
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
            className={`flex flex-col gap-3 rounded-lg border-l-4 border-y border-r border-y-navy/10 border-r-navy/10 bg-white p-4 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between ${
              isCompleted ? 'border-l-emerald-400' : 'border-l-accent'
            }`}
          >
            <div className="min-w-0 flex-1">
              <span
                className={`mb-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-body text-xs font-medium ${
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
              <p
                className={`truncate font-heading font-semibold ${
                  isCompleted ? 'text-navy/40 line-through' : 'text-navy'
                }`}
              >
                {task.title}
              </p>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2">
              {task.status === 'pending' && (
                <button
                  onClick={() => onComplete(task.id)}
                  className="rounded-md bg-accent px-3 py-1.5 font-body text-sm font-medium text-white transition hover:bg-accent-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-700"
                >
                  Completar
                </button>
              )}
              <button
                onClick={() => onDelete(task.id)}
                className="rounded-md border border-red-200 px-3 py-1.5 font-body text-sm font-medium text-red-600 transition hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
              >
                Eliminar
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
