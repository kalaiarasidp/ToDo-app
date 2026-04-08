import { useState, useEffect } from "react";
import "./App.css";
 
type Priority = "Low" | "Medium" | "High";
 
type Todo = {
  id: number;
  text: string;
  completed: boolean;
  priority: Priority;
};
 
function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [filter, setFilter] = useState("all");
  const [mounted, setMounted] = useState(false);
 
  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) setTodos(JSON.parse(saved));
    setTimeout(() => setMounted(true), 50);
  }, []);
 
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);
 
  const addTodo = () => {
    if (!input.trim()) return;
    const newTodo: Todo = {
      id: Date.now(),
      text: input,
      completed: false,
      priority,
    };
    setTodos([newTodo, ...todos]);
    setInput("");
    setPriority("Medium");
  };
 
  const toggleTodo = (id: number) => {
    setTodos(todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };
 
  const deleteTodo = (id: number) => {
    setTodos(todos.filter((t) => t.id !== id));
  };
 
  const editTodo = (id: number, newText: string) => {
    setTodos(todos.map((t) => (t.id === id ? { ...t, text: newText } : t)));
  };
 
  const filteredTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });
 
  const counts = {
    all: todos.length,
    active: todos.filter((t) => !t.completed).length,
    completed: todos.filter((t) => t.completed).length,
  };
 
  return (
    <div className={`app ${mounted ? "app--mounted" : ""}`}>
      <div className="card">
        {/* Header */}
        <header className="header">
          <div className="header-top">
            <span className="header-eyebrow">Your workspace</span>
            <h1 className="header-title">TO-DO LIST🎯</h1>
          </div>
          <p className="header-count">
            {counts.active} task{counts.active !== 1 ? "s" : ""} remaining
          </p>
        </header>
 
        {/* Input */}
        <div className="input-row">
          <div className="input-wrap">
            <svg className="input-icon" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="8.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10 6.5V10.5M10 13.5H10.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              className="task-input"
              type="text"
              placeholder="Add a new task…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTodo()}
            />
          </div>
 
          <select
            className="priority-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
 
          <button className="add-btn" onClick={addTodo}>
            <svg viewBox="0 0 20 20" fill="none" width="18" height="18">
              <path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
 
        {/* Filters */}
        <div className="filters">
          {(["all", "active", "completed"] as const).map((f) => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? "filter-btn--active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              <span className="filter-count">{counts[f]}</span>
            </button>
          ))}
        </div>
 
        {/* Divider */}
        <div className="divider" />
 
        {/* Todo List */}
        <ul className="todo-list">
          {filteredTodos.length === 0 && (
            <li className="empty-state">
              <svg viewBox="0 0 48 48" fill="none" width="40" height="40">
                <rect x="8" y="8" width="32" height="32" rx="6" stroke="currentColor" strokeWidth="1.5" />
                <path d="M16 24H32M16 18H32M16 30H24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span>No tasks here yet</span>
            </li>
          )}
          {filteredTodos.map((todo, i) => (
            <li
              key={todo.id}
              className={`todo-item ${todo.completed ? "todo-item--done" : ""}`}
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <button
                className={`check-btn ${todo.completed ? "check-btn--checked" : ""}`}
                onClick={() => toggleTodo(todo.id)}
                aria-label="Toggle complete"
              >
                {todo.completed && (
                  <svg viewBox="0 0 12 12" fill="none" width="12" height="12">
                    <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
 
              <EditableText
                text={todo.text}
                completed={todo.completed}
                onSave={(t) => editTodo(todo.id, t)}
              />
 
              <span className={`badge badge--${todo.priority.toLowerCase()}`}>
                {todo.priority}
              </span>
 
              <button
                className="delete-btn"
                onClick={() => deleteTodo(todo.id)}
                aria-label="Delete task"
              >
                <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
                  <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
 
        {/* Footer */}
        {todos.length > 0 && (
          <div className="footer">
            <button
              className="clear-btn"
              onClick={() => setTodos(todos.filter((t) => !t.completed))}
            >
              Clear completed
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
 
type EditableProps = {
  text: string;
  completed: boolean;
  onSave: (text: string) => void;
};
 
function EditableText({ text, completed, onSave }: EditableProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(text);
 
  const handleSave = () => {
    onSave(value.trim() || text);
    setEditing(false);
  };
 
  return editing ? (
    <input
      className="edit-input"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={handleSave}
      onKeyDown={(e) => {
        if (e.key === "Enter") handleSave();
        if (e.key === "Escape") { setValue(text); setEditing(false); }
      }}
      autoFocus
    />
  ) : (
    <span
      className={`todo-text ${completed ? "todo-text--done" : ""}`}
      onDoubleClick={() => !completed && setEditing(true)}
      title={completed ? "" : "Double-click to edit"}
    >
      {text}
    </span>
  );
}
 
export default App;