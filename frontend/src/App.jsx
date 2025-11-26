import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/todos";

function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    completed: false
  });
  const [fileInfo, setFileInfo] = useState({
    fileName: "",
    fileType: "",
    fileData: ""
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      const data = await res.json();
      setTodos(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load todos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setFileInfo({ fileName: "", fileType: "", fileData: "" });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result.toString().split(",")[1];
      setFileInfo({
        fileName: file.name,
        fileType: file.type,
        fileData: base64
      });
    };
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setForm({ title: "", description: "", completed: false });
    setFileInfo({ fileName: "", fileType: "", fileData: "" });
    setEditingId(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }
    setError("");

    const payload = {
      ...form,
      ...fileInfo
    };

    try {
      const method = editingId ? "PUT" : "POST";
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Request failed");
      }
      await fetchTodos();
      resetForm();
    } catch (err) {
      console.error(err);
      setError(err.message || "Save failed");
    }
  };

  const handleEdit = (todo) => {
    setEditingId(todo._id);
    setForm({
      title: todo.title,
      description: todo.description || "",
      completed: todo.completed || false
    });
    setFileInfo({
      fileName: todo.fileName || "",
      fileType: todo.fileType || "",
      fileData: todo.fileData || ""
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this todo?")) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setTodos((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      console.error(err);
      setError(err.message || "Delete failed");
    }
  };

  const toggleCompleted = async (todo) => {
    try {
      const res = await fetch(`${API_URL}/${todo._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...todo, completed: !todo.completed })
      });
      if (!res.ok) throw new Error("Update failed");
      const updated = await res.json();
      setTodos((prev) =>
        prev.map((t) => (t._id === updated._id ? updated : t))
      );
    } catch (err) {
      console.error(err);
      setError(err.message || "Update failed");
    }
  };

  const openFileInNewTab = (todo) => {
    if (!todo.fileData || !todo.fileType) return;
    const blob = b64toBlob(todo.fileData, todo.fileType);
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  };

  const b64toBlob = (b64Data, contentType = "", sliceSize = 512) => {
    const byteCharacters = atob(b64Data);
    const byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
      const slice = byteCharacters.slice(offset, offset + sliceSize);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }

    return new Blob(byteArrays, { type: contentType });
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Todo List</h1>
      </header>

      <main className="app-main">
        <section className="card form-card">
          <h2>{editingId ? "Edit Todo" : "Create Todo"}</h2>
          {error && <div className="alert error">{error}</div>}
          <form onSubmit={handleSubmit} className="todo-form">
            <div className="field">
              <label>Title *</label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Buy groceries"
              />
            </div>

            <div className="field">
              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Add some details..."
                rows={3}
              />
            </div>

            <div className="field inline">
              <label>
                <input
                  type="checkbox"
                  name="completed"
                  checked={form.completed}
                  onChange={handleChange}
                />
                <span>Mark as completed</span>
              </label>
            </div>

            <div className="field">
              <label>Attach file (stored as Base64)</label>
              <input type="file" onChange={handleFileChange} />
              {fileInfo.fileName && (
                <p className="file-info">
                  Selected: <strong>{fileInfo.fileName}</strong>
                </p>
              )}
            </div>

            <div className="actions">
              <button type="submit" className="btn primary">
                {editingId ? "Update" : "Add Todo"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn ghost"
                  onClick={resetForm}
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="card list-card">
          <div className="list-header">
            <h2>Todos</h2>
            {loading && <span className="badge">Loading...</span>}
          </div>
          {todos.length === 0 && !loading ? (
            <p className="empty-state">No todos yet. Add your first one!</p>
          ) : (
            <ul className="todo-list">
              {todos.map((todo) => (
                <li
                  key={todo._id}
                  className={`todo-item ${todo.completed ? "completed" : ""}`}
                >
                  <div className="todo-main">
                    <div className="todo-title-row">
                      <label className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={todo.completed}
                          onChange={() => toggleCompleted(todo)}
                        />
                        <span className="todo-title">{todo.title}</span>
                      </label>
                      <span className="timestamp">
                        {new Date(todo.createdAt).toLocaleString()}
                      </span>
                    </div>
                    {todo.description && (
                      <p className="todo-description">{todo.description}</p>
                    )}
                    {todo.fileName && (
                      <button
                        type="button"
                        className="link-button"
                        onClick={() => openFileInNewTab(todo)}
                      >
                        View file: {todo.fileName}
                      </button>
                    )}
                  </div>
                  <div className="todo-actions">
                    <button
                      type="button"
                      className="btn small"
                      onClick={() => handleEdit(todo)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn small danger"
                      onClick={() => handleDelete(todo._id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

     
    </div>
  );
}

export default App;


