import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, Loader2, Save } from "lucide-react";
import { addDoc, collection, doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Alert, AlertDescription } from "../components/ui/alert";
import Layout from "../components/Layout";

export default function NoteForm() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEditing || !user?.uid) return;

    const loadNote = async () => {
      try {
        const snap = await getDoc(doc(db, "notes", id));
        if (!snap.exists() || snap.data().userId !== user.uid) {
          setError("Note not found or access denied.");
        } else {
          setTitle(snap.data().title || "");
          setCourse(snap.data().course || "");
          setContent(snap.data().content || "");
        }
      } catch (err) {
        setError(err.message || "Failed to load note.");
      } finally {
        setLoading(false);
      }
    };

    loadNote();
  }, [id, isEditing, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !content.trim()) {
      setError("Both title and content are required.");
      return;
    }

    try {
      setSaving(true);
      if (!auth.currentUser) {
        throw new Error("Authentication session not ready. Please sign in again.");
      }
      await auth.currentUser.getIdToken(true);

      if (isEditing) {
        await updateDoc(doc(db, "notes", id), {
          title: title.trim(),
          course: course.trim(),
          content: content.trim(),
        });
      } else {
        await addDoc(collection(db, "notes"), {
          title: title.trim(),
          course: course.trim(),
          content: content.trim(),
          userId: user.uid,
          createdAt: serverTimestamp(),
        });
      }
      navigate("/notes");
    } catch (err) {
      setError(err.message || "Failed to save note.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-2xl py-8 sm:py-10">
        <Link
          to="/notes"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Notes
        </Link>

        <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs sm:p-8 dark:border-slate-800/80 dark:bg-slate-900/60">
          <h1 className="text-xl font-bold text-blue-950 sm:text-2xl dark:text-white">
            {isEditing ? "Edit Cloud Note" : "Create New Cloud Note"}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Add a course code or subject name to auto-organize your notes on the Dashboard.
          </p>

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
            <div className="flex justify-center py-12 text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Note Title
                  </label>
                  <Input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Lecture 05 — React Routing & Auth"
                    className="mt-1.5 h-auto w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus-visible:border-blue-600 focus-visible:ring-0 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Course / Subject
                  </label>
                  <Input
                    type="text"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    placeholder="e.g., CSE-2340 or Physics"
                    className="mt-1.5 h-auto w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus-visible:border-blue-600 focus-visible:ring-0 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Note Content
                </label>
                <Textarea
                  rows={7}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your lecture summary, key concepts, or code notes..."
                  className="mt-1.5 field-sizing-fixed w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus-visible:border-blue-600 focus-visible:ring-0 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/notes")}
                  className="rounded-xl border-slate-200 dark:border-slate-800"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="gap-1.5 rounded-xl bg-blue-950 text-white hover:bg-blue-900 dark:bg-white dark:text-slate-950"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {isEditing ? "Update Note" : "Save Note"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </Layout>
  );
}