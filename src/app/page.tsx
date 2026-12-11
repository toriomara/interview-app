import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { questions, topics, LEVELS } from "@/lib/data";

function Bar({ value, total }: { value: number; total: number }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
      <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
    </div>
  );
}

export default async function Home() {
  const session = await auth();
  const userId = session?.user?.id;
  const done = new Set(
    userId ? (await db.progress.findMany({ where: { userId } })).map((p) => p.questionId) : [],
  );
  const doneCount = questions.filter((q) => done.has(q.id)).length;

  return (
    <>
      <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold">Подготовка к frontend-собеседованию</h1>
        <p className="mt-1 text-slate-500">
          {questions.length} вопросов по {topics.length} темам с краткими и подробными ответами.
        </p>
        {userId ? (
          <div className="mt-5">
            <div className="mb-2 flex justify-between text-sm">
              <span>Общий прогресс</span>
              <span>
                {doneCount} / {questions.length}
              </span>
            </div>
            <Bar value={doneCount} total={questions.length} />
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {LEVELS.map((l) => {
                const all = questions.filter((q) => q.level === l.key);
                const d = all.filter((q) => done.has(q.id)).length;
                return (
                  <div key={l.key} className="text-xs">
                    <div className="mb-1 flex justify-between">
                      <span>{l.label}</span>
                      <span>
                        {d}/{all.length}
                      </span>
                    </div>
                    <Bar value={d} total={all.length} />
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm">
            <Link href="/register" className="text-indigo-600 underline dark:text-indigo-400">
              Создайте аккаунт
            </Link>
            , чтобы отмечать изученные вопросы и видеть прогресс.
          </p>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((t) => {
          const all = questions.filter((q) => q.topic === t.slug);
          const d = all.filter((q) => done.has(q.id)).length;
          return (
            <Link
              key={t.slug}
              href={`/questions?topic=${t.slug}`}
              className="rounded-xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-3 font-semibold">{t.title}</div>
              <Bar value={d} total={all.length} />
              <div className="mt-2 text-xs text-slate-500">
                {userId ? `${d} / ${all.length} изучено` : `${all.length} вопросов`}
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
