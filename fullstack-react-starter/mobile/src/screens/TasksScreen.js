import { useCallback, useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, RefreshControl, Alert } from 'react-native';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function TasksScreen() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const [s, t] = await Promise.all([api.get('/dashboard/stats'), api.get('/tasks')]);
      setStats(s.data);
      setTasks(t.data);
    } catch {
      Alert.alert('Erro', 'Falha ao carregar dados');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function addTask() {
    if (!title.trim()) return;
    await api.post('/tasks', { title });
    setTitle('');
    load();
  }

  async function toggle(task) {
    await api.patch(`/tasks/${task.id}`, { status: task.status === 'DONE' ? 'PENDING' : 'DONE' });
    load();
  }

  function remove(task) {
    Alert.alert('Excluir', `Excluir "${task.title}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: async () => { await api.delete(`/tasks/${task.id}`); load(); } },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.hello}>Olá, {user.name}</Text>
        <TouchableOpacity onPress={logout}><Text style={styles.logout}>Sair</Text></TouchableOpacity>
      </View>

      <View style={styles.stats}>
        {[['Total', stats?.total], ['Pendentes', stats?.pending], ['Concluídas', stats?.done]].map(([label, value]) => (
          <View key={label} style={styles.stat}>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={styles.statValue}>{value ?? '—'}</Text>
          </View>
        ))}
      </View>

      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Nova tarefa" value={title} onChangeText={setTitle} onSubmitEditing={addTask} />
        <TouchableOpacity style={styles.add} onPress={addTask}><Text style={styles.addText}>+</Text></TouchableOpacity>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(t) => String(t.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        ListEmptyComponent={<Text style={styles.empty}>Nenhuma tarefa ainda.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.task} onPress={() => toggle(item)} onLongPress={() => remove(item)}>
            <Text style={styles.check}>{item.status === 'DONE' ? '✅' : '⬜'}</Text>
            <Text style={[styles.taskTitle, item.status === 'DONE' && styles.done]}>{item.title}</Text>
          </TouchableOpacity>
        )}
      />
      <Text style={styles.hint}>Toque para concluir · segure para excluir</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f3f4f6' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  hello: { fontSize: 18, fontWeight: '600' },
  logout: { color: '#4f46e5', fontWeight: '600' },
  stats: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  stat: { flex: 1, backgroundColor: '#fff', borderRadius: 10, padding: 12 },
  statLabel: { color: '#6b7280', fontSize: 12 },
  statValue: { fontSize: 24, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  input: { backgroundColor: '#fff', borderRadius: 8, padding: 12, fontSize: 16, borderWidth: 1, borderColor: '#cbd5e1' },
  add: { backgroundColor: '#4f46e5', borderRadius: 8, width: 48, alignItems: 'center', justifyContent: 'center' },
  addText: { color: '#fff', fontSize: 24 },
  task: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 8 },
  check: { fontSize: 18 },
  taskTitle: { flex: 1, fontSize: 16 },
  done: { textDecorationLine: 'line-through', opacity: 0.5 },
  empty: { textAlign: 'center', color: '#6b7280', marginTop: 24 },
  hint: { textAlign: 'center', color: '#6b7280', fontSize: 12, marginTop: 8 },
});
