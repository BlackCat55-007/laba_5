const { useEffect, useMemo, useState } = React;

const STORAGE_KEY = "lab5_tasks_v1";

// ---- AddTaskForm ----
function AddTaskForm({ onAdd }) {
  const [title, setTitle] = useState("");

  function submit(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setTitle("");
  }

  return (
    <div className="card">
      <form onSubmit={submit} className="row">
        <input
          type="text"
          placeholder="Введите новую задачу..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button className="btn-primary" type="submit">Добавить</button>
      </form>
    </div>
  );
}

// ---- Filter ----
function Filter({ filter, setFilter }) {
  return (
    <div className="card">
      <div className="row">
        <strong>Фильтр:</strong>

        <label className="row" style={{ gap: 6 }}>
          <input
            type="radio"
            name="filter"
            checked={filter === "all"}
            onChange={() => setFilter("all")}
          />
          Все
        </label>

        <label className="row" style={{ gap: 6 }}>
          <input
            type="radio"
            name="filter"
            checked={filter === "active"}
            onChange={() => setFilter("active")}
          />
          Невыполненные
        </label>

        <label className="row" style={{ gap: 6 }}>
          <input
            type="radio"
            name="filter"
            checked={filter === "completed"}
            onChange={() => setFilter("completed")}
          />
          Выполненные
        </label>
      </div>
    </div>
  );
}

function Task({ task, onToggle, onDelete, onSaveTitle }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  useEffect(() => {
    setDraft(task.title);
  }, [task.title]);

  function save() {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSaveTitle(task.id, trimmed);
    setIsEditing(false);
  }

  return (
    <div className={`task ${task.completed ? "completed" : ""}`}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <label className="row" style={{ gap: 10, flex: 1 }}>
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => onToggle(task.id)}
          />

          {!isEditing ? (
            <p className="task-title">{task.title}</p>
          ) : (
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          )}
        </label>
      </div>

      <div className="task-actions">
        {!isEditing ? (
          <button className="btn-ghost" onClick={() => setIsEditing(true)}>
            Редактировать
          </button>
        ) : (
          <>
            <button className="btn-primary" onClick={save}>Сохранить</button>
            <button className="btn-ghost" onClick={() => { setIsEditing(false); setDraft(task.title); }}>
              Отмена
            </button>
          </>
        )}

        <button className="btn-danger" onClick={() => onDelete(task.id)}>
          Удалить
        </button>
      </div>
    </div>
  );
}


function TaskList({ tasks, ...handlers }) {
  if (tasks.length === 0) {
    return (
      <div className="card">
        Список пуст. Добавьте первую задачу.
      </div>
    );
  }

  return (
    <div className="list">
      {tasks.map((t) => (
        <Task key={t.id} task={t} {...handlers} />
      ))}
    </div>
  );
}


function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");

  // загрузка из localStorage
  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setTasks(JSON.parse(raw));
      } catch {
        setTasks([]);
      }
    }
  }, []);

  // сохранение в localStorage при изменениях
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  function addTask(title) {
    const newTask = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title,
      completed: false,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function toggleTask(id) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }

  function saveTitle(id, newTitle) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, title: newTitle } : t))
    );
  }

  const filtered = useMemo(() => {
    if (filter === "completed") return tasks.filter((t) => t.completed);
    if (filter === "active") return tasks.filter((t) => !t.completed);
    return tasks;
  }, [tasks, filter]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.completed).length;
    return { total, done, active: total - done };
  }, [tasks]);

  return (
    <>
      <AddTaskForm onAdd={addTask} />
      <Filter filter={filter} setFilter={setFilter} />

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <strong>Задачи</strong>
          <span>
            Всего: {stats.total} | Выполнено: {stats.done} | Осталось: {stats.active}
          </span>
        </div>
        <div className="status">
          Источник данных: localStorage + React state
        </div>
      </div>

      <TaskList
        tasks={filtered}
        onToggle={toggleTask}
        onDelete={deleteTask}
        onSaveTitle={saveTitle}
      />
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
