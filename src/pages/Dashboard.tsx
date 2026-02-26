import React, { useState, useEffect } from "react";
import api from "../api/axios.ts";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  Clock,
  CheckSquare,
  AlertCircle
} from "lucide-react";

interface Todo {
  _id: string;
  title: string;
  description: string;
  status: "pending" | "completed";
  createdAt: string;
}

const Dashboard: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [newTodo, setNewTodo] = useState({ title: "", description: "" });

  const fetchTodos = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/todos", {
        params: { page, limit: 10, status: statusFilter || undefined }
      });
      setTodos(response.data.todos);
      setTotalPages(response.data.pagination.pages);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch todos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, [page, statusFilter]);

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/todos", newTodo);
      setNewTodo({ title: "", description: "" });
      setIsAdding(false);
      setPage(1); // Go to first page to see new todo
      fetchTodos();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to add todo");
    }
  };

  const toggleStatus = async (todo: Todo) => {
    try {
      const newStatus = todo.status === "pending" ? "completed" : "pending";
      await api.put(`/todos/${todo._id}`, { status: newStatus });
      setTodos(todos.map(t => t._id === todo._id ? { ...t, status: newStatus } : t));
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update status");
    }
  };

  const deleteTodo = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await api.delete(`/todos/${id}`);
      fetchTodos();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete todo");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">My Tasks</h1>
          <p className="text-slate-500 text-sm mt-1">Manage your daily goals and productivity.</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold shadow-sm hover:bg-indigo-700 transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>New Task</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center space-x-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center px-3 py-1.5 text-slate-500">
            <Filter className="w-4 h-4 mr-2" />
            <span className="text-sm font-medium">Filter:</span>
          </div>
          <button
            onClick={() => { setStatusFilter(""); setPage(1); }}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${!statusFilter ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}
          >
            All
          </button>
          <button
            onClick={() => { setStatusFilter("pending"); setPage(1); }}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${statusFilter === "pending" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}
          >
            Pending
          </button>
          <button
            onClick={() => { setStatusFilter("completed"); setPage(1); }}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${statusFilter === "completed" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}
          >
            Completed
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center space-x-2 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleAddTodo} className="bg-white p-6 rounded-2xl border-2 border-indigo-100 shadow-lg space-y-4">
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Task title..."
                  required
                  value={newTodo.title}
                  onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })}
                  className="w-full px-4 py-2 border-none text-lg font-semibold focus:ring-0 placeholder-slate-400"
                />
                <textarea
                  placeholder="Add a description (optional)..."
                  value={newTodo.description}
                  onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
                  className="w-full px-4 py-2 border-none text-slate-600 focus:ring-0 placeholder-slate-400 resize-none"
                  rows={2}
                />
              </div>
              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Create Task
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {loading && todos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-slate-500 font-medium">Loading your tasks...</p>
          </div>
        ) : todos.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl py-20 text-center">
            <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckSquare className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-slate-900 font-semibold text-lg">No tasks found</h3>
            <p className="text-slate-500 mt-1">Try changing your filter or create a new task.</p>
          </div>
        ) : (
          todos.map((todo) => (
            <motion.div
              key={todo._id}
              layout
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`group bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex items-start space-x-4 ${todo.status === "completed" ? "bg-slate-50/50" : ""}`}
            >
              <button
                onClick={() => toggleStatus(todo)}
                className={`mt-1 flex-shrink-0 transition-colors ${todo.status === "completed" ? "text-emerald-500" : "text-slate-300 group-hover:text-slate-400"}`}
              >
                {todo.status === "completed" ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
              </button>
              
              <div className="flex-grow min-w-0">
                <h3 className={`font-semibold text-slate-900 truncate ${todo.status === "completed" ? "line-through text-slate-400" : ""}`}>
                  {todo.title}
                </h3>
                {todo.description && (
                  <p className={`text-sm mt-1 line-clamp-2 ${todo.status === "completed" ? "text-slate-300" : "text-slate-500"}`}>
                    {todo.description}
                  </p>
                )}
                <div className="flex items-center mt-3 space-x-4 text-[10px] uppercase tracking-wider font-bold text-slate-400">
                  <div className="flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(todo.createdAt).toLocaleDateString()}
                  </div>
                  <div className={`px-2 py-0.5 rounded-full ${todo.status === "completed" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
                    {todo.status}
                  </div>
                </div>
              </div>

              <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => deleteTodo(todo._id)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-4 pt-4">
          <button
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-slate-600">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(p => p + 1)}
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
