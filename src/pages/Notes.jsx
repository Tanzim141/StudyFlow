import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Plus, Search, Pencil, Trash2, Loader2, NotebookPen } from "lucide-react";
import { collection, deleteDoc, doc, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Alert, AlertDescription } from "../components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import Layout from "../components/Layout";

function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  const parsed = new Date(ts).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

export default function Notes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;
    const q = query(collection(db, "notes"), where("userId", "==", user.uid));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetched = snapshot.docs
          .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setNotes(fetched);
        setLoading(false);
      },
      (err) => {
        setError(err.message || "Failed to load notes from Firestore.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleConfirmDelete = async () => {
    if (!noteToDelete) return;
    try {
      setDeleting(true);
      await deleteDoc(doc(db, "notes", noteToDelete.id));
      setNoteToDelete(null);
    } catch (err) {
      setError(err.message || "Failed to delete note.");
    } finally {
      setDeleting(false);
    }
  };

  const filteredNotes = notes.filter(
    (note) =>
      note.title?.toLowerCase().includes(search.toLowerCase()) ||
      note.course?.toLowerCase().includes(search.toLowerCase()) ||
      note.content?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="py-8 sm:py-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl dark:text-white">
              My Cloud Notes
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Private lecture notes synced securely to your account
            </p>
          </div>

          <Button
            className="gap-1.5 rounded-xl bg-blue-950 text-white hover:bg-blue-900 dark:bg-white dark:text-slate-950"
            asChild
          >
            <Link to="/notes/new">
              <Plus className="h-4 w-4" />
              New Note
            </Link>
          </Button>
        </div>

        <div className="relative mt-6 max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by course, subject, title, or keyword..."
            className="h-auto w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus-visible:border-blue-600 focus-visible:ring-0 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
        </div>

        {error && (
          <Alert
            variant="destructive"
            className="mt-4 rounded-xl border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs text-inherit">
              {error}
            </AlertDescription>
          </Alert>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center dark:border-slate-800 dark:bg-slate-900/40">
            <NotebookPen className="mx-auto h-8 w-8 text-slate-400" />
            <h3 className="mt-3 text-base font-bold text-blue-950 dark:text-white">
              {notes.length === 0 ? "No notes yet" : "No matching notes"}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {notes.length === 0
                ? "Create your first cloud note to store it safely in Firestore."
                : "Try searching with a different keyword."}
            </p>
            {notes.length === 0 && (
              <Button
                size="sm"
                className="mt-5 gap-1.5 rounded-xl bg-blue-950 text-white hover:bg-blue-900 dark:bg-white dark:text-slate-950"
                asChild
              >
                <Link to="/notes/new">
                  <Plus className="h-4 w-4" />
                  Create First Note
                </Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredNotes.map((note) => (
              <div
                key={note.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-blue-200 dark:border-slate-800/80 dark:bg-slate-900/60"
              >
                <div>
                  {note.course && (
                    <span className="mb-2 inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                      {note.course}
                    </span>
                  )}
                  <h2 className="text-base font-bold text-blue-950 line-clamp-1 dark:text-white">
                    {note.title}
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600 line-clamp-4 dark:text-slate-400">
                    {note.content}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <span className="text-[11px] text-slate-400">
                    {toMillis(note.createdAt)
                      ? new Date(toMillis(note.createdAt)).toLocaleDateString()
                      : "Just now"}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 gap-1 rounded-lg px-2.5 text-xs text-slate-600 hover:bg-blue-50 hover:text-blue-900 dark:text-slate-300 dark:hover:bg-slate-800"
                      asChild
                    >
                      <Link to={`/notes/${note.id}/edit`}>
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setNoteToDelete(note)}
                      className="h-8 gap-1 rounded-lg px-2.5 text-xs text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(noteToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) setNoteToDelete(null);
        }}
      >
        <DialogContent className="border border-slate-200 bg-white shadow-xl sm:max-w-md dark:border-slate-800 dark:bg-slate-900">
          <DialogHeader>
            <DialogTitle>Delete Note</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                &ldquo;{noteToDelete?.title}&rdquo;
              </span>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setNoteToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={handleConfirmDelete}
              className="gap-1.5 bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700"
            >
              {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}