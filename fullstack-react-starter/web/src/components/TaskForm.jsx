import { useState } from 'react';

export default function TaskForm({ onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    await onCreate({ title, description });
    setTitle('');
    setDescription('');
  }

  return (
    <form className="card task-form" onSubmit={handleSubmit}>
      <input placeholder="Título da tarefa" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <input placeholder="Descrição (opcional)" value={description} onChange={(e) => setDescription(e.target.value)} />
      <button className="btn">Adicionar</button>
    </form>
  );
}
