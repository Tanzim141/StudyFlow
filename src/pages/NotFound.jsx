import { Link } from "react-router-dom";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { Button } from "../components/ui/button";
import Layout from "../components/Layout";

export default function NotFound() {
  return (
    <Layout>
      <div className="flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
          <FileQuestion className="h-7 w-7" />
        </div>

        <p className="mt-5 text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400">
          404 Error
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-blue-950 sm:text-4xl dark:text-white">
          Page not found
        </h1>
        <p className="mt-3 max-w-md text-sm text-slate-500 dark:text-slate-400">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>

        <Button
          className="mt-7 gap-2 rounded-xl bg-blue-950 text-white hover:bg-blue-900 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
          asChild
        >
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </Button>
      </div>
    </Layout>
  );
}