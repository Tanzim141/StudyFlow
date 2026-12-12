import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Layers, Moon, Sun, Menu, X, LogOut, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Button } from "./ui/button";

export default function Navbar() {
  const { isVerifiedStudent, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogoClick = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    navigate("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive
        ? "font-semibold text-blue-900 dark:text-white"
        : "text-slate-600 hover:text-blue-900 dark:text-slate-400 dark:hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0B1120]/90">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo */}
        <a
          href="/"
          onClick={handleLogoClick}
          className="relative z-10 flex cursor-pointer items-center gap-2.5 transition hover:opacity-85"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-white shadow-2xs dark:bg-white dark:text-slate-950">
            <Layers className="h-4 w-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-blue-900 dark:text-white">
            StudyFlow
          </span>
        </a>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-6 md:absolute md:left-1/2 md:flex md:-translate-x-1/2">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          {isVerifiedStudent && (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/notes" className={navLinkClass}>
                My Notes
              </NavLink>
            </>
          )}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50/50 hover:text-blue-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {isVerifiedStudent ? (
            <>
              {/* Current User Email Badge */}
              <div className="flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                <User className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                <span className="max-w-[180px] truncate">{user?.email}</span>
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={handleLogout}
                className="gap-1.5 rounded-lg border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Button
                size="sm"
                variant="ghost"
                className="rounded-lg text-slate-700 hover:bg-blue-50/70 hover:text-blue-900 dark:text-slate-200 dark:hover:bg-slate-900 dark:hover:text-white"
                asChild
              >
                <Link to="/login">Sign in</Link>
              </Button>
              <Button
                size="sm"
                className="rounded-lg bg-blue-950 text-white hover:bg-blue-900 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
                asChild
              >
                <Link to="/register">Get started free</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile Right Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-950 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200/80 bg-white/95 px-4 py-3.5 shadow-lg backdrop-blur-md md:hidden dark:border-slate-800/80 dark:bg-[#0B1120]/95">
          {isVerifiedStudent && user?.email && (
            <div className="mb-3 flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 dark:bg-slate-900 dark:text-slate-300">
              <User className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
              <span className="truncate">{user.email}</span>
            </div>
          )}

          <nav className="flex flex-col gap-2.5">
            <NavLink to="/" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/about" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
              About
            </NavLink>
            {isVerifiedStudent && (
              <>
                <NavLink
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className={navLinkClass}
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/notes"
                  onClick={() => setMobileMenuOpen(false)}
                  className={navLinkClass}
                >
                  My Notes
                </NavLink>
              </>
            )}
          </nav>

          <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            {isVerifiedStudent ? (
              <>
                <Button
                  size="sm"
                  className="h-9 rounded-lg bg-blue-950 text-xs font-medium text-white hover:bg-blue-900 dark:bg-white dark:text-slate-950"
                  asChild
                >
                  <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                    Dashboard
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleLogout}
                  className="h-9 gap-1.5 rounded-lg border-slate-200 text-xs font-medium text-slate-700 dark:border-slate-800 dark:text-slate-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9 rounded-lg border-slate-200 text-xs font-medium text-blue-950 dark:border-slate-800 dark:text-white"
                  asChild
                >
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                    Sign in
                  </Link>
                </Button>
                <Button
                  size="sm"
                  className="h-9 rounded-lg bg-blue-950 text-xs font-medium text-white hover:bg-blue-900 dark:bg-white dark:text-slate-950"
                  asChild
                >
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                    Get started
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}