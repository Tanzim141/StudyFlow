import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Loader2, MailCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Alert, AlertDescription } from "../components/ui/alert";
import Layout from "../components/Layout";

export default function Login() {
  const { login, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    try {
      setSubmitting(true);
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password") {
        setError("Invalid email or password.");
      } else if (err.code === "auth/user-not-found") {
        setError("No account found with this email. Please register first.");
      } else {
        setError(err.message || "Failed to sign in.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setInfo("");

    if (!email.trim()) {
      setError("Please enter your .ac.bd email address above, then click Forgot password.");
      return;
    }

    try {
      setResetting(true);
      await resetPassword(email);
      setInfo(
        `Password reset link sent to ${email.trim().toLowerCase()}. Check your inbox (and spam folder).`
      );
    } catch (err) {
      if (err.code === "auth/user-not-found") {
        setError("No account registered with this .ac.bd email.");
      } else {
        setError(err.message || "Failed to send password reset email.");
      }
    } finally {
      setResetting(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center py-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-2xs sm:p-8 dark:border-slate-800/80 dark:bg-slate-900/60">
          <h1 className="text-2xl font-bold tracking-tight text-blue-950 dark:text-white">
            Sign in to StudyFlow
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Access your verified <span className="font-semibold">.ac.bd</span> student workspace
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

          {info && (
            <Alert className="mt-4 rounded-xl border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              <MailCheck className="h-4 w-4" />
              <AlertDescription className="text-xs text-inherit">
                {info}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                University Email (.ac.bd)
              </label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.ac.bd"
                className="mt-1.5 h-auto w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus-visible:border-blue-600 focus-visible:ring-0 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <button
                  type="button"
                  disabled={resetting}
                  onClick={handleForgotPassword}
                  className="text-xs font-semibold text-blue-700 hover:underline disabled:opacity-50 dark:text-blue-400"
                >
                  {resetting ? "Sending link..." : "Forgot password?"}
                </button>
              </div>

              <div className="relative mt-1.5">
                <Input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-auto w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-10 pl-3.5 text-sm text-slate-900 outline-none transition focus-visible:border-blue-600 focus-visible:ring-0 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full gap-2 rounded-xl bg-blue-950 py-2.5 text-white hover:bg-blue-900 dark:bg-white dark:text-slate-950"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign In
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="font-semibold text-blue-700 hover:underline dark:text-blue-400">
              Register with .ac.bd
            </Link>
          </p>
        </div>
      </div>
    </Layout>
  );
}