export default function TaskItem({ task, showOwner, onToggle, onDelete }) {
  const done = task.status === 'DONE';
  return (
    <li className={`task ${done ? 'done' : ''}`}>
      <input type="checkbox" checked={done} onChange={() => onToggle(task)} />
      <div className="task-body">
        <strong>{task.title}</strong>
        {task.description && <small>{task.description}</small>}
        {showOwner && <small className="owner">👤 {task.user?.name}</small>}
      </div>
      <button className="btn-link" onClick={() => onDelete(task)}>Excluir</button>
    </li>
  );
}
