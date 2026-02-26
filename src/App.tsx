import { useState, useEffect } from 'react'

interface Task {
  id: string
  title: string
  completed: boolean
  createdAt: string
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTask, setNewTask] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const API_URL = 'http://localhost:3000/tasks'

  const fetchTasks = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(API_URL)
      if (!res.ok) throw new Error('Failed to load tasks')
      const data = await res.json()
      setTasks(data)
    } catch (e: any) {
      setError(e.message || 'Error')
    } finally {
      setLoading(false)
    }
  }

  const createTask = async () => {
    if (!newTask.trim()) return
    setError(null)
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTask }),
      })
      if (!res.ok) throw new Error('Failed to create task')
      const task = await res.json()
      setTasks((prev) => [...prev, task])
      setNewTask('')
    } catch (e: any) {
      setError(e.message || 'Error')
    }
  }

  const toggleTask = async (id: string) => {
    setError(null)
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
      })
      if (!res.ok) throw new Error('Failed to update task')
      const updated = await res.json()
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (e: any) {
      setError(e.message || 'Error')
    }
  }

  const deleteTask = async (id: string) => {
    setError(null)
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Failed to delete task')
      await res.json()
      setTasks((prev) => prev.filter((t) => t.id !== id))
    } catch (e: any) {
      setError(e.message || 'Error')
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6', padding: '32px' }}>
      <div style={{ maxWidth: '640px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 700, textAlign: 'center', marginBottom: '24px' }}>
          Task Manager
        </h1>

        {/* Форма добавления */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            marginBottom: '24px',
            background: 'white',
            padding: '16px',
            borderRadius: '8px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
          }}
        >
          <input
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Новая задача..."
            onKeyDown={(e) => e.key === 'Enter' && createTask()}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: '4px',
              border: '1px solid #d1d5db',
            }}
          />
          <button
            onClick={createTask}
            disabled={!newTask.trim()}
            style={{
              padding: '8px 16px',
              backgroundColor: newTask.trim() ? '#2563eb' : '#9ca3af',
              color: 'white',
              borderRadius: '4px',
              border: 'none',
              cursor: newTask.trim() ? 'pointer' : 'not-allowed',
            }}
          >
            Добавить
          </button>
        </div>

        {error && (
          <div
            style={{
              marginBottom: '16px',
              padding: '8px 12px',
              backgroundColor: '#fee2e2',
              color: '#b91c1c',
              borderRadius: '4px',
            }}
          >
            Ошибка: {error}
          </div>
        )}

        {/* Список задач */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontWeight: 600 }}>Задачи</span>
          <button
            onClick={fetchTasks}
            style={{
              fontSize: '12px',
              padding: '4px 8px',
              borderRadius: '4px',
              border: '1px solid #d1d5db',
              background: 'white',
              cursor: 'pointer',
            }}
          >
            Обновить
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '24px' }}>Загрузка...</div>
        ) : tasks.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '24px',
              background: 'white',
              borderRadius: '8px',
              color: '#6b7280',
            }}
          >
            Пока нет задач. Добавь первую!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {tasks.map((task) => (
              <div
                key={task.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'white',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
                }}
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                />
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      textDecoration: task.completed ? 'line-through' : 'none',
                      color: task.completed ? '#9ca3af' : '#111827',
                      fontWeight: 500,
                    }}
                  >
                    {task.title}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>
                    {new Date(task.createdAt).toLocaleString('ru-RU')}
                  </div>
                </div>
                <button
                  onClick={() => deleteTask(task.id)}
                  style={{
                    padding: '4px 8px',
                    fontSize: '12px',
                    borderRadius: '4px',
                    border: 'none',
                    backgroundColor: '#ef4444',
                    color: 'white',
                    cursor: 'pointer',
                  }}
                >
                  Удалить
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default App
