import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { algorithms, CATEGORIES, algoProgressId } from "@/content/algorithms";

export const metadata = { title: "Алгоритмы — Interview Prep" };

const LEVEL: Record<string, string> = {
  junior: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  middle: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  senior: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
};
const LEVEL_LABEL: Record<string, string> = { junior: "Junior", middle: "Middle", senior: "Senior" };

export default async function AlgorithmsPage() {
  const session = await auth();
  const userId = session?.user?.id;
  const done = new Set(
    userId
      ? (await db.progress.findMany({ where: { userId, questionId: { startsWith: "algo:" } } })).map(
          (p) => p.questionId,
        )
      : [],
  );
  const doneCount = algorithms.filter((a) => done.has(algoProgressId(a.slug))).length;

  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Алгоритмы</h1>
      <p className="mb-6 text-sm text-muted">
        {algorithms.length} алгоритмов из репозитория{" "}
        <a className="text-link hover:underline" href="https://github.com/toriomara/algorithms" target="_blank" rel="noreferrer">
          toriomara/algorithms
        </a>{" "}
        — с историей, объяснением, сложностью и кодом.
        {userId && ` Изучено: ${doneCount} / ${algorithms.length}.`}
      </p>

      {CATEGORIES.map((cat) => {
        const list = algorithms.filter((a) => a.category === cat);
        if (!list.length) return null;
        return (
          <section key={cat} className="mb-8">
            <h2 className="mb-3 text-lg font-semibold">{cat}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {list.map((a) => {
                const studied = done.has(algoProgressId(a.slug));
                return (
                  <Link
                    key={a.slug}
                    href={`/algorithms/${a.slug}`}
                    className={`rounded-xl border p-4 transition hover:-translate-y-0.5 hover:shadow-md ${
                      studied ? "border-ok/50 bg-ok/10" : "border-line bg-surface"
                    }`}
                  >
                    <div className="mb-1 flex items-start justify-between gap-2">
                      <div className="font-semibold">{a.title}</div>
                      {studied && <span className="text-ok">✓</span>}
                    </div>
                    <p className="mb-3 text-sm text-muted">{a.summary}</p>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`rounded-full px-2 py-0.5 ${LEVEL[a.level]}`}>{LEVEL_LABEL[a.level]}</span>
                      <span className="rounded-full bg-slate-500/10 px-2 py-0.5 font-mono">{a.time.avg.split(" ")[0]}</span>
                      <span className="text-muted">{a.author.split(",")[0].split("(")[0].trim()}, {a.year.split(" ")[0]}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
}
