import { useEffect, useState } from "react";

const API_URL = "http://localhost:8000";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const fetchTasks = async () => {
    const res = await fetch(`${API_URL}/tasks`);
    const data = await res.json();
    setTasks(data);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await fetch(`${API_URL}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, status: "todo" }),
    });
    setTitle("");
    setDescription("");
    fetchTasks();
  };

  const moveTask = async (id, newStatus) => {
    await fetch(`${API_URL}/tasks/${id}?status=${newStatus}`, {
      method: "PATCH",
    });
    fetchTasks();
  };

  const columns = [
    { key: "todo", label: "To Do", color: "bg-slate-100" },
    { key: "in_progress", label: "In Progress", color: "bg-blue-50" },
    { key: "done", label: "Done", color: "bg-green-50" },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-indigo-400">
          DevTrack — Cloud Kanban Board
        </h1>

        {/* Add Task Form */}
        <form onSubmit={addTask} className="flex flex-wrap gap-3 mb-8 bg-gray-900 p-4 rounded-xl">
          <input
            type="text"
            placeholder="Task title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 min-w-[200px] px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            placeholder="Short description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="flex-1 min-w-[200px] px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-semibold cursor-pointer"
          >
            + Add Task
          </button>
        </form>

        {/* Kanban Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {columns.map((col) => (
            <div key={col.key} className="bg-gray-900 p-4 rounded-xl border border-gray-800">
              <h2 className="text-lg font-semibold mb-4 text-gray-200">{col.label}</h2>
              <div className="space-y-3">
                {tasks
                  .filter((t) => t.status === col.key)
                  .map((task) => (
                    <div key={task.id} className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                      <h3 className="font-bold text-white">{task.title}</h3>
                      {task.description && (
                        <p className="text-sm text-gray-400 mt-1">{task.description}</p>
                      )}
                      <div className="flex gap-2 mt-3">
                        {col.key !== "todo" && (
                          <button
                            onClick={() => moveTask(task.id, "todo")}
                            className="text-xs px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded cursor-pointer"
                          >
                            To Do
                          </button>
                        )}
                        {col.key !== "in_progress" && (
                          <button
                            onClick={() => moveTask(task.id, "in_progress")}
                            className="text-xs px-2 py-1 bg-blue-600 hover:bg-blue-500 rounded cursor-pointer"
                          >
                            In Progress
                          </button>
                        )}
                        {col.key !== "done" && (
                          <button
                            onClick={() => moveTask(task.id, "done")}
                            className="text-xs px-2 py-1 bg-green-600 hover:bg-green-500 rounded cursor-pointer"
                          >
                            Done
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}