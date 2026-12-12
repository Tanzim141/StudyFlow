import { ShieldCheck, Code2, BookOpen } from "lucide-react";
import { motion } from "framer-motion";
import Layout from "../components/Layout";

export default function About() {
  const pillars = [
    {
      icon: BookOpen,
      iconBg: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
      title: "Built for Academic Focus",
      desc: "Designed specifically for university coursework—helping students organize lecture notes by subject or course code without visual clutter.",
    },
    {
      icon: ShieldCheck,
      iconBg: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
      title: "Verified .ac.bd Access",
      desc: "Restricted exclusively to verified university email domains (.ac.bd) to maintain a trusted, student-only academic workspace.",
    },
    {
      icon: Code2,
      iconBg: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400",
      title: "Fast & Lightweight",
      desc: "Engineered for instant search, responsive mobile usability, and seamless light/dark mode support across all devices.",
    },
  ];

  return (
    <Layout>
      <div className="relative isolate overflow-hidden bg-white dark:bg-[#0B1120]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 -z-10 -translate-x-1/2 transform-gpu blur-3xl"
        >
          <div className="h-[300px] w-[620px] rounded-full bg-gradient-to-tr from-blue-900/15 via-blue-600/15 to-sky-400/15 opacity-95 dark:from-blue-600/20 dark:via-indigo-500/15 dark:to-sky-500/15" />
        </div>

        <section className="pt-12 pb-12 sm:pt-16 sm:pb-16">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-2xl text-center"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              About StudyFlow
            </p>

            <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-blue-950 sm:text-4xl lg:text-5xl dark:text-white">
              A calmer way to organize university notes.
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
              StudyFlow was created to solve a simple problem: scattered lecture notes across
              notebooks, docs, and chat threads make exam revision harder than it needs to be.
            </p>
          </motion.div>
        </section>

        <section className="mx-auto max-w-5xl pb-16 sm:pb-24">
          <div className="grid gap-4 sm:gap-5 md:grid-cols-3">
            {pillars.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-blue-200 sm:p-6 dark:border-slate-800/80 dark:bg-slate-900/60 dark:hover:border-blue-900"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.iconBg}`}
                >
                  <item.icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-semibold text-blue-950 dark:text-white">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
}