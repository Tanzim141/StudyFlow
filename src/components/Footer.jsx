import { Layers, ArrowUp } from "lucide-react";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t border-slate-200/80 bg-white py-8 dark:border-slate-800/80 dark:bg-[#0B1120]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-700 text-white dark:bg-white dark:text-slate-950">
            <Layers className="h-3.5 w-3.5" />
          </div>
          <span className="text-sm font-bold tracking-tight text-blue-900 dark:text-white">
            StudyFlow
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          © {new Date().getFullYear()} StudyFlow. All rights reserved.
        </p>

        <button
          type="button"
          onClick={scrollToTop}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-blue-950 transition hover:border-blue-200 hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
        >
          Back to top
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
      </div>
    </footer>
  );
}