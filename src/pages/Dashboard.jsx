/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";

const CARD_COLORS = [
  { bg: "bg-violet-50", border: "border-violet-200", dot: "bg-violet-400" },
  { bg: "bg-sky-50",    border: "border-sky-200",    dot: "bg-sky-400" },
  { bg: "bg-emerald-50",border: "border-emerald-200",dot: "bg-emerald-400" },
  { bg: "bg-rose-50",   border: "border-rose-200",   dot: "bg-rose-400" },
  { bg: "bg-amber-50",  border: "border-amber-200",  dot: "bg-amber-400" },
  { bg: "bg-cyan-50",   border: "border-cyan-200",   dot: "bg-cyan-400" },
];

function Modal({ note, onClose, onSave }) {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      setError("Both title and content are required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (note?._id) {
        const res = await API.put(`/notes/${note._id}`, { title, content });
        onSave(res.data, "edit");
      } else {
        const res = await API.post("/notes", { title, content });
        onSave(res.data, "add");
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to save note.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-gray-800">
            {note?._id ? "Edit Note" : "New Note"}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Title</label>
            <input
              autoFocus
              type="text"
              placeholder="Note title..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Content</label>
            <textarea
              placeholder="Write your note here..."
              rows={6}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition resize-none"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-300 text-white font-semibold py-3 rounded-xl transition"
          >
            {saving ? "Saving..." : note?._id ? "Update Note" : "Add Note"}
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 font-medium rounded-xl transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | {} | note object
  const [deleteId, setDeleteId] = useState(null);
  const [toast, setToast] = useState("");
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const fetchNotes = async () => {
    try {
      const res = await API.get("/notes");
      setNotes(res.data);
    } catch (err) {
      if (err.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => { await fetchNotes(); })();
  }, []);

  const handleSave = (savedNote, type) => {
    if (type === "edit") {
      setNotes((prev) => prev.map((n) => (n._id === savedNote._id ? savedNote : n)));
      showToast("✅ Note updated!");
    } else {
      setNotes((prev) => [savedNote, ...prev]);
      showToast("✅ Note added!");
    }
  };

  const confirmDelete = async () => {
    try {
      await API.delete(`/notes/${deleteId}`);
      setNotes((prev) => prev.filter((n) => n._id !== deleteId));
      showToast("🗑️ Note deleted.");
    } catch {
      showToast("❌ Failed to delete.");
    } finally {
      setDeleteId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return notes;
    return notes.filter(
      (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
  }, [notes, search]);

  const today = notes.filter(
    (n) => new Date(n.createdAt).toDateString() === new Date().toDateString()
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-gray-800 text-white text-sm px-5 py-3 rounded-xl shadow-lg animate-fade-in">
          {toast}
        </div>
      )}

      {/* Modal */}
      {modal !== null && (
        <Modal
          note={modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm z-10 text-center">
            <div className="text-4xl mb-3">🗑️</div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">Delete Note?</h3>
            <p className="text-gray-500 text-sm mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={confirmDelete} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2.5 rounded-xl transition">
                Delete
              </button>
              <button onClick={() => setDeleteId(null)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 font-medium py-2.5 rounded-xl transition">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center text-white text-lg">📝</div>
            <span className="text-xl font-bold text-gray-900">Notes<span className="text-violet-600">App</span></span>
          </div>

          {/* Search bar — center */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
              <input
                type="text"
                placeholder="Search notes..."
                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:bg-white transition"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">✕</button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
              <div className="w-7 h-7 bg-violet-100 rounded-lg flex items-center justify-center text-violet-600 font-bold text-sm">
                {(user.name || "U")[0].toUpperCase()}
              </div>
              <span className="text-sm font-medium text-gray-700">{user.name || "User"}</span>
            </div>
            <button
              onClick={logout}
              className="text-sm bg-red-50 hover:bg-red-100 text-red-600 font-medium px-4 py-2 rounded-xl border border-red-100 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex gap-6 w-full">
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col gap-4 w-64 shrink-0">
          <button
            onClick={() => setModal({})}
            className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-md shadow-violet-200"
          >
            <span className="text-lg">+</span> New Note
          </button>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Overview</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>📋</span> Total Notes
                </div>
                <span className="text-sm font-bold text-gray-800 bg-gray-100 px-2.5 py-0.5 rounded-lg">{notes.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>🌟</span> Today
                </div>
                <span className="text-sm font-bold text-gray-800 bg-gray-100 px-2.5 py-0.5 rounded-lg">{today}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>🔍</span> Search Results
                </div>
                <span className="text-sm font-bold text-gray-800 bg-gray-100 px-2.5 py-0.5 rounded-lg">{filtered.length}</span>
              </div>
            </div>
          </div>

          <div className="bg-linear-to-br from-violet-500 to-purple-600 rounded-2xl p-5 text-white">
            <div className="text-2xl mb-2">💡</div>
            <p className="text-sm font-medium">Tip</p>
            <p className="text-xs text-violet-100 mt-1">Use the search bar to quickly find any note by title or content.</p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          {/* Mobile search */}
          <div className="md:hidden mb-4">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
              <input
                type="text"
                placeholder="Search notes..."
                className="w-full pl-9 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Header row */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {search ? `Results for "${search}"` : "My Notes"}
              </h1>
              <p className="text-sm text-gray-400 mt-0.5">
                {filtered.length} {filtered.length === 1 ? "note" : "notes"}
                {search && notes.length !== filtered.length && ` of ${notes.length}`}
              </p>
            </div>
            <button
              onClick={() => setModal({})}
              className="lg:hidden bg-violet-600 hover:bg-violet-700 text-white font-semibold px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 text-sm"
            >
              <span>+</span> New Note
            </button>
          </div>

          {/* States */}
          {loading ? (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
                  <div className="h-3 bg-gray-100 rounded w-full mb-2" />
                  <div className="h-3 bg-gray-100 rounded w-5/6" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="text-6xl mb-4">{search ? "🔍" : "🗒️"}</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                {search ? "No notes found" : "No notes yet"}
              </h3>
              <p className="text-gray-400 text-sm mb-6">
                {search ? `No results for "${search}". Try a different keyword.` : "Create your first note to get started!"}
              </p>
              {!search && (
                <button
                  onClick={() => setModal({})}
                  className="bg-violet-600 hover:bg-violet-700 text-white font-semibold px-6 py-3 rounded-xl transition"
                >
                  + Create Note
                </button>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((note, i) => {
                const color = CARD_COLORS[i % CARD_COLORS.length];
                return (
                  <div
                    key={note._id}
                    className={`group rounded-2xl border ${color.bg} ${color.border} p-5 flex flex-col gap-3 hover:shadow-lg transition-all duration-200 cursor-pointer`}
                    onClick={() => setModal(note)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${color.dot}`} />
                        <h3 className="font-semibold text-gray-800 text-sm truncate">{note.title}</h3>
                      </div>
                    </div>
                    <p className="text-gray-500 text-sm line-clamp-3 whitespace-pre-wrap leading-relaxed">
                      {note.content}
                    </p>
                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-black/5">
                      <span className="text-xs text-gray-400">
                        {new Date(note.createdAt).toLocaleDateString("en-US", {
                          month: "short", day: "numeric", year: "numeric",
                        })}
                      </span>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => { e.stopPropagation(); setModal(note); }}
                          className="text-xs text-violet-600 hover:text-violet-800 font-medium px-2.5 py-1 rounded-lg hover:bg-violet-100 transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); setDeleteId(note._id); }}
                          className="text-xs text-red-500 hover:text-red-700 font-medium px-2.5 py-1 rounded-lg hover:bg-red-50 transition"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
