import { NavLink } from "react-router-dom";
import { FileText, PlusCircle, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user } = useAuth();

  const itemClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950"
        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
    }`;

  return (
    <aside className="hidden w-60 shrink-0 lg:block">
      <div className="sticky top-24 space-y-6 rounded-xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800/80 dark:bg-zinc-950">
        <div>
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Workspace
          </p>
          <nav className="mt-2 space-y-1">
            <NavLink to="/notes" end className={itemClass}>
              <FileText className="h-4 w-4" />
              All Notes
            </NavLink>
            <NavLink to="/notes/new" className={itemClass}>
              <PlusCircle className="h-4 w-4" />
              Create Note
            </NavLink>
          </nav>
        </div>

        <div className="border-t border-zinc-200/80 pt-4 dark:border-zinc-800/80">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
            <span>Verified @ac.bd</span>
          </div>
          <p className="mt-1 truncate text-xs text-zinc-500">{user?.email}</p>
        </div>
      </div>
    </aside>
  );
}