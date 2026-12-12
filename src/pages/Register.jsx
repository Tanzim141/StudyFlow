import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MailCheck, AlertCircle, Loader2, ArrowRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Alert, AlertDescription } from "../components/ui/alert";
import Layout from "../components/Layout";

export default function Register() {
  const { register, resendVerification, refreshVerificationStatus } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!/@([a-z0-9-]+\.)*ac\.bd$/i.test(email.trim())) {
      setError("Please use a valid university email ending with @ac.bd");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);
      await register(fullName, email, password);
      setVerificationSent(true);
      setInfo(
        `Verification email sent to ${email.trim().toLowerCase()}. Please click the link in your inbox, then confirm below.`
      );
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        setError("An account with this .ac.bd email already exists. Please sign in.");
      } else {
        setError(err.message || "Failed to create account.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckVerified = async () => {
    setError("");
    try {
      setSubmitting(true);
      const verified = await refreshVerificationStatus();
      if (verified) {
        navigate("/dashboard");
      } else {
        setError("Still not verified. Check your inbox (and spam folder) and click the link first.");
      }
    } catch (err) {
      setError(err.message || "Could not verify status.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError("");
    try {
      await resendVerification();
      setInfo("Verification link re-sent to your inbox.");
    } catch (err) {
      setError(err.message || "Please wait a moment before resending.");
    }
  };

  return (
    <Layout>
      <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center py-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-2xs sm:p-8 dark:border-slate-800/80 dark:bg-slate-900/60">
          <h1 className="text-2xl font-bold tracking-tight text-blue-950 dark:text-white">
            Create student account
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Register with your institutional <span className="font-semibold">.ac.bd</span> email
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

          {!verificationSent ? (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Full Name
                </label>
                <Input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Tanzim Mahmud"
                  className="mt-1.5 h-auto w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus-visible:border-blue-600 focus-visible:ring-0 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  University Email (.ac.bd)
                </label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="c253141@ugrad.iiuc.ac.bd"
                  className="mt-1.5 h-auto w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus-visible:border-blue-600 focus-visible:ring-0 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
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

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Confirm Password
                </label>
                <div className="relative mt-1.5">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="h-auto w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-10 pl-3.5 text-sm text-slate-900 outline-none transition focus-visible:border-blue-600 focus-visible:ring-0 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full gap-2 rounded-xl bg-blue-950 py-2.5 text-white hover:bg-blue-900 dark:bg-white dark:text-slate-950"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Create Account & Send Verification
              </Button>
            </form>
          ) : (
            <div className="mt-6 space-y-3">
              <Button
                type="button"
                disabled={submitting}
                onClick={handleCheckVerified}
                className="w-full gap-2 rounded-xl bg-blue-950 text-white hover:bg-blue-900 dark:bg-white dark:text-slate-950"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
                I&apos;ve Verified My Email — Enter Workspace
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={handleResend}
                className="w-full rounded-xl border-slate-200 text-xs dark:border-slate-800"
              >
                Resend Verification Email
              </Button>
            </div>
          )}

          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Already have a verified account?{" "}
            <Link to="/login" className="font-semibold text-blue-700 hover:underline dark:text-blue-400">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </Layout>
  );
}