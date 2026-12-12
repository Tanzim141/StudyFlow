import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Lock, Cloud, Plus, NotebookPen, GraduationCap } from "lucide-react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import Layout from "../components/Layout";

function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  const parsed = new Date(ts).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

export default function Home() {
  const { user, isVerifiedStudent } = useAuth();
  const [recentNotes, setRecentNotes] = useState([]);

  useEffect(() => {
    if (!isVerifiedStudent || !user?.uid) {
      setRecentNotes([]);
      return;
    }

    const q = query(collection(db, "notes"), where("userId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs
        .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
        .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
        .slice(0, 3);
      setRecentNotes(list);
    });

    return () => unsubscribe();
  }, [user, isVerifiedStudent]);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative isolate left-1/2 w-screen -translate-x-1/2 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 -z-10 -translate-x-1/2 transform-gpu blur-3xl"
        >
          <div className="h-[300px] w-[620px] rounded-full bg-gradient-to-tr from-blue-900/15 via-blue-600/15 to-sky-400/15 opacity-95 dark:from-blue-600/20 dark:via-indigo-500/15 dark:to-sky-500/15" />
        </div>
        <div className="mx-auto max-w-4xl px-4 pt-16 pb-14 text-center sm:px-6 sm:pt-24 sm:pb-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/60 bg-white/90 px-3.5 py-1.5 text-sm font-medium text-blue-700 shadow-sm backdrop-blur-sm transition-colors duration-200 hover:border-blue-300/80 hover:bg-white dark:border-blue-800/60 dark:bg-slate-900/80 dark:text-blue-300 dark:hover:bg-slate-900">
            <GraduationCap className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <span>Built for university students</span>
          </div>

        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-blue-950 sm:text-6xl dark:text-white">
          Structured notes for{" "}
          <span className="text-blue-600 dark:text-blue-400">focused university</span> learning.
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-400">
          Capture lecture summaries, tag notes by course code, and revise faster before exams—all
          inside a private, distraction-free student workspace.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {isVerifiedStudent ? (
            <Button
              size="lg"
              className="group gap-2 rounded-xl bg-blue-950 px-6 text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-900 hover:shadow-md dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
              asChild
            >
              <Link to="/dashboard">
                Open My Workspace
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </Button>
          ) : (
            <Button
              size="lg"
              className="group gap-2 rounded-xl bg-blue-950 px-6 text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-900 hover:shadow-md dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
              asChild
            >
              <Link to="/register">
                Get started free
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </Button>
          )}
        </div>

        {/* Logged-in Recent Notes Preview Box */}
        {isVerifiedStudent && (
          <div className="mx-auto mt-12 max-w-2xl rounded-2xl border border-slate-200/80 bg-white p-6 text-left shadow-2xs transition-all duration-200 hover:border-slate-300/90 hover:shadow-sm dark:border-slate-800/80 dark:bg-slate-900/60">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  Signed in as {user?.email}
                </p>
                <h2 className="mt-0.5 text-base font-bold text-blue-950 dark:text-white">
                  Your Recent Notes
                </h2>
              </div>
              <Link
                to="/notes"
                className="group inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
              >
                View all notes
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>

            {recentNotes.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  You haven&apos;t created any notes yet.
                </p>
                <Button
                  size="sm"
                  className="mt-3.5 gap-1.5 rounded-xl bg-blue-950 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-900 dark:bg-white dark:text-slate-950"
                  asChild
                >
                  <Link to="/notes/new">
                    <Plus className="h-4 w-4" />
                    Create your first note
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {recentNotes.map((note) => (
                  <Link
                    key={note.id}
                    to={`/notes/${note.id}/edit`}
                    className="group flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white hover:shadow-xs dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-blue-700"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate text-sm font-semibold text-blue-950 transition-colors group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300">
                        {note.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        {note.content}
                      </p>
                    </div>
                    <NotebookPen className="h-4 w-4 shrink-0 text-blue-600 transition-transform duration-200 group-hover:scale-110 dark:text-blue-400" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t border-slate-200/70 py-16 dark:border-slate-800/70">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            Features
          </span>
          <h2 className="mt-2 text-2xl font-bold text-blue-950 sm:text-3xl dark:text-white">
            Everything you need to stay ahead this semester
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          <div className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-300/90 hover:shadow-md dark:border-slate-800/80 dark:bg-slate-900/60 dark:hover:border-blue-700/70">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-transform duration-300 group-hover:scale-110 dark:bg-blue-500/10 dark:text-blue-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-blue-950 transition-colors duration-200 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300">
              Course-Tagged Notes
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Include course codes like CSE-2340 or subject names to automatically group and filter
              study materials.
            </p>
          </div>

          <div className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300/90 hover:shadow-md dark:border-slate-800/80 dark:bg-slate-900/60 dark:hover:border-emerald-700/70">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition-transform duration-300 group-hover:scale-110 dark:bg-emerald-500/10 dark:text-emerald-400">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-blue-950 transition-colors duration-200 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
              Verified .ac.bd Access
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Protected by Firebase Authentication and Firestore Security Rules so only verified
              students access their private workspace.
            </p>
          </div>

          <div className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300/90 hover:shadow-md dark:border-slate-800/80 dark:bg-slate-900/60 dark:hover:border-indigo-700/70">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 transition-transform duration-300 group-hover:scale-110 dark:bg-indigo-500/10 dark:text-indigo-400">
              <Cloud className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-blue-950 transition-colors duration-200 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
              Real-Time Cloud Sync
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Create, edit, search, and manage lecture notes seamlessly with instant Cloud
              Firestore synchronization.
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
}