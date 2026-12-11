import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { questions, type Level } from "@/lib/data";
import Filters from "@/components/Filters";
import QuestionCard from "@/components/QuestionCard";

const PAGE = 30;

export default async function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; level?: string; q?: string; status?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const session = await auth();
  const userId = session?.user?.id;
  const done = new Set(
    userId ? (await db.progress.findMany({ where: { userId } })).map((p) => p.questionId) : [],
  );

  const needle = sp.q?.trim().toLowerCase();
  const list = questions.filter(
    (x) =>
      (!sp.topic || x.topic === sp.topic) &&
      (!sp.level || x.level === (sp.level as Level)) &&
      (!needle || x.question.toLowerCase().includes(needle)) &&
      (!userId || !sp.status || (sp.status === "done") === done.has(x.id)),
  );
  const page = Math.max(1, Number(sp.page) || 1);
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const slice = list.slice((page - 1) * PAGE, page * PAGE);

  const href = (p: number) => {
    const u = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);
    u.set("page", String(p));
    return `/questions?${u.toString()}`;
  };

  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Вопросы</h1>
      <p className="mb-5 text-sm text-slate-500">Найдено: {list.length}</p>
      <Suspense>
        <Filters loggedIn={!!userId} />
      </Suspense>
      <div className="space-y-3">
        {slice.map((q) => (
          <QuestionCard key={q.id} q={q} studied={done.has(q.id)} loggedIn={!!userId} showTopic />
        ))}
        {!slice.length && <p className="text-slate-500">Ничего не найдено.</p>}
      </div>
      {pages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-4 text-sm">
          {page > 1 && <Link href={href(page - 1)} className="hover:underline">← Назад</Link>}
          <span>
            {page} / {pages}
          </span>
          {page < pages && <Link href={href(page + 1)} className="hover:underline">Вперёд →</Link>}
        </nav>
      )}
    </>
  );
}
