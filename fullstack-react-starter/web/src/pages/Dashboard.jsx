import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import TaskForm from '../components/TaskForm';
import TaskItem from '../components/TaskItem';

const Stat = ({ label, value }) => (
  <div className="card stat"><span>{label}</span><strong>{value ?? '—'}</strong></div>
);

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');

  // Carrega indicadores e tarefas em paralelo
  const load = useCallback(async () => {
    try {
      const [s, t] = await Promise.all([api.get('/dashboard/stats'), api.get('/tasks')]);
      setStats(s.data);
      setTasks(t.data);
    } catch {
      setError('Falha ao carregar dados');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const createTask = async (data) => { await api.post('/tasks', data); load(); };
  const toggleTask = async (t) => {
    await api.patch(`/tasks/${t.id}`, { status: t.status === 'DONE' ? 'PENDING' : 'DONE' });
    load();
  };
  const deleteTask = async (t) => {
    if (!window.confirm(`Excluir "${t.title}"?`)) return;
    await api.delete(`/tasks/${t.id}`);
    load();
  };

  return (
    <div className="container">
      <header className="topbar">
        <div>
          <h1>Painel</h1>
          <small>{user.name} · {user.role === 'ADMIN' ? 'Administrador' : 'Cliente'}</small>
        </div>
        <button className="btn secondary" onClick={logout}>Sair</button>
      </header>

      {error && <p className="error">{error}</p>}

      <section className="stats">
        <Stat label="Total" value={stats?.total} />
        <Stat label="Pendentes" value={stats?.pending} />
        <Stat label="Concluídas" value={stats?.done} />
        {user.role === 'ADMIN' && <Stat label="Usuários" value={stats?.users} />}
      </section>

      <TaskForm onCreate={createTask} />

      <ul className="card task-list">
        {tasks.length === 0 && <li className="center">Nenhuma tarefa ainda.</li>}
        {tasks.map((t) => (
          <TaskItem key={t.id} task={t} showOwner={user.role === 'ADMIN'} onToggle={toggleTask} onDelete={deleteTask} />
        ))}
      </ul>
    </div>
  );
}
