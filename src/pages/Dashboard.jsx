import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  NotebookPen,
  FolderKanban,
  Clock,
  ArrowRight,
  ShieldCheck,
  Lightbulb,
} from "lucide-react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import Layout from "../components/Layout";

const STUDY_TIPS = [
  "Add a course code (CSE-2340) or subject name (Software Development) to filter notes before exam week.",
  "Summarize each lecture within 24 hours in 3–5 bullet points to boost long-term retention.",
  "Review your tagged subject notes weekly instead of cramming the night before exams.",
];

function extractCourseTopics(note) {
  const found = new Map();

  if (note.course && note.course.trim()) {
    const clean = note.course.trim();
    found.set(clean.toLowerCase(), clean);
  }

  const text = `${note.title || ""} ${note.content || ""}`;
  const codeMatches = text.match(/\b[A-Z]{2,5}[-\s]?\d{3,4}\b/gi) || [];
  codeMatches.forEach((code) => {
    const formatted = code.replace(/\s+/g, "-").toUpperCase();
    if (!found.has(formatted.toLowerCase())) {
      found.set(formatted.toLowerCase(), formatted);
    }
  });

  const commonSubjects = [
    "Software Development",
    "Data Structures",
    "Algorithms",
    "Database",
    "Operating System",
    "Computer Networks",
    "Digital Logic Design",
    "Discrete Mathematics",
    "Calculus",
    "Physics",
    "Chemistry",
    "English",
    "Economics",
    "Accounting",
    "Statistics",
    "Programming",
  ];
  const lowerTitle = (note.title || "").toLowerCase();
  commonSubjects.forEach((subj) => {
    if (lowerTitle.includes(subj.toLowerCase()) && !found.has(subj.toLowerCase())) {
      found.set(subj.toLowerCase(), subj);
    }
  });

  return [...found.values()];
}

function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  const parsed = new Date(ts).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

function formatRelativeTime(ts) {
  const millis = toMillis(ts);
  if (!millis) return "Just now";
  const diffSeconds = Math.floor((Date.now() - millis) / 1000);
  if (diffSeconds < 60) return "Just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} min${diffMinutes > 1 ? "s" : ""} ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return new Date(millis).toLocaleDateString();
}

export default function Dashboard() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState("ALL");

  useEffect(() => {
    if (!user?.uid) return;
    const q = query(collection(db, "notes"), where("userId", "==", user.uid));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs
          .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setNotes(list);
        setLoadingNotes(false);
      },
      () => setLoadingNotes(false)
    );
    return () => unsubscribe();
  }, [user]);

  const institutionLabel = useMemo(() => {
    const email = user?.email || "";
    const domainPart = email.split("@")[1] || "";
    const parts = domainPart.split(".");
    if (parts.length >= 3) {
      return parts[parts.length - 3].toUpperCase();
    }
    return "Institutional";
  }, [user]);

  const notesWithCourses = useMemo(() => {
    return notes.map((note) => ({
      ...note,
      detectedCourses: extractCourseTopics(note),
    }));
  }, [notes]);

  const activeCourses = useMemo(() => {
    const map = new Map();
    notesWithCourses.forEach((n) =>
      n.detectedCourses.forEach((c) => {
        if (!map.has(c.toLowerCase())) map.set(c.toLowerCase(), c);
      })
    );
    return [...map.values()];
  }, [notesWithCourses]);

  const latestNote = notesWithCourses[0] || null;

  const filteredRecentNotes = useMemo(() => {
    const list =
      selectedCourse === "ALL"
        ? notesWithCourses
        : notesWithCourses.filter((n) =>
            n.detectedCourses.some((c) => c.toLowerCase() === selectedCourse.toLowerCase())
          );
    return list.slice(0, 4);
  }, [notesWithCourses, selectedCourse]);

  const tipOfTheDay = STUDY_TIPS[new Date().getDate() % STUDY_TIPS.length];

  return (
    <Layout>
      <div className="py-8 sm:py-10">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs sm:flex-row sm:items-center dark:border-slate-800/80 dark:bg-slate-900/60">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Verified Institutional Workspace • {institutionLabel}</span>
            </div>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl dark:text-white">
              Welcome back, {user?.displayName || "Student"}!
            </h1>
            <p className="mt-1 max-w-xl text-sm text-slate-500 dark:text-slate-400">
              Your institutional workspace is synced ({user?.email}). Keep track of lecture notes,
              revise course materials, and stay ahead this semester.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Button
              variant="outline"
              className="rounded-xl border-slate-200 text-blue-950 hover:bg-blue-50/50 dark:border-slate-800 dark:text-white dark:hover:bg-slate-800"
              asChild
            >
              <Link to="/notes">View All Notes</Link>
            </Button>
            <Button
              className="gap-1.5 rounded-xl bg-blue-950 text-white hover:bg-blue-900 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
              asChild
            >
              <Link to="/notes/new">
                <Plus className="h-4 w-4" />
                New Note
              </Link>
            </Button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800/80 dark:bg-slate-900/60">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
              <NotebookPen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Notes
              </span>
              <p className="mt-1 text-2xl font-extrabold text-blue-950 dark:text-white">
                {loadingNotes ? "..." : notes.length}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {notes.length === 0 ? "Ready for your first note" : "Synced with Cloud Firestore"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800/80 dark:bg-slate-900/60">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400">
              <FolderKanban className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Active Courses
              </span>
              <p className="mt-1 text-2xl font-extrabold text-blue-950 dark:text-white">
                {loadingNotes ? "..." : activeCourses.length}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                {activeCourses.length > 0
                  ? activeCourses.slice(0, 4).join(", ")
                  : "Auto-detected from notes"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800/80 dark:bg-slate-900/60">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400">
              <Clock className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Latest Activity
              </span>
              <p className="mt-1 text-xl font-extrabold text-blue-950 dark:text-white">
                {latestNote ? formatRelativeTime(latestNote.createdAt) : "No activity"}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                {latestNote ? latestNote.title : "Create a note to get started"}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs lg:col-span-2 dark:border-slate-800/80 dark:bg-slate-900/60">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-blue-950 dark:text-white">
                  Recent Lecture Notes
                </h2>
                {selectedCourse !== "ALL" && (
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                    {selectedCourse}
                  </span>
                )}
              </div>
              <Link
                to="/notes"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
              >
                View all notes
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {filteredRecentNotes.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {notes.length === 0
                    ? "Your cloud workspace is currently empty. Add your first lecture note."
                    : `No notes found under ${selectedCourse}.`}
                </p>
                <Button
                  size="sm"
                  className="mt-4 gap-1.5 rounded-xl bg-blue-950 text-white hover:bg-blue-900 dark:bg-white dark:text-slate-950"
                  asChild
                >
                  <Link to="/notes/new">
                    <Plus className="h-4 w-4" />
                    Create New Note
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {filteredRecentNotes.map((note) => (
                  <Link
                    key={note.id}
                    to={`/notes/${note.id}/edit`}
                    className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 transition hover:border-blue-300 hover:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-blue-700"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        {note.detectedCourses[0] && (
                          <span className="shrink-0 text-xs font-bold text-blue-700 dark:text-blue-400">
                            {note.detectedCourses[0]} •
                          </span>
                        )}
                        <h3 className="text-sm font-bold text-blue-950 group-hover:text-blue-700 line-clamp-1 dark:text-white">
                          {note.title}
                        </h3>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-500 line-clamp-2 dark:text-slate-400">
                        {note.content}
                      </p>
                    </div>
                    <p className="mt-3 text-[11px] text-slate-400">
                      Created {formatRelativeTime(note.createdAt)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-6">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs dark:border-slate-800/80 dark:bg-slate-900/60">
              <h3 className="text-sm font-bold text-blue-950 dark:text-white">
                Course Quick-Filters
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Filter recent notes by course code or subject
              </p>

              {activeCourses.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-400 dark:border-slate-800">
                  Add a course code (CSE-2340) or subject name to unlock quick filters.
                </p>
              ) : (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCourse("ALL")}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      selectedCourse === "ALL"
                        ? "border-blue-950 bg-blue-950 text-white dark:border-white dark:bg-white dark:text-slate-950"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                    }`}
                  >
                    All ({notes.length})
                  </button>
                  {activeCourses.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setSelectedCourse(code)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        selectedCourse.toLowerCase() === code.toLowerCase()
                          ? "border-blue-950 bg-blue-950 text-white dark:border-white dark:bg-white dark:text-slate-950"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs dark:border-slate-800/80 dark:bg-slate-900/60">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                  <Lightbulb className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-blue-950 dark:text-white">
                  Study Tip of the Day
                </h3>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {tipOfTheDay}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}