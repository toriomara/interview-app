"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleStudied } from "@/lib/actions";
import { levelInfo, topicTitle, type Question } from "@/lib/data";
import Markdown from "./Markdown";

type Answer = { short: string; detailed: string };

export default function QuestionCard({
  q,
  studied: initial,
  loggedIn,
  showTopic,
}: {
  q: Question;
  studied: boolean;
  loggedIn: boolean;
  showTopic?: boolean;
}) {
  const router = useRouter();
  const [studied, setStudied] = useState(initial);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"short" | "detailed">("short");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [err, setErr] = useState(false);
  const [, start] = useTransition();
  const lvl = levelInfo(q.level);

  async function expand() {
    const next = !open;
    setOpen(next);
    if (next && !answer) {
      try {
        const r = await fetch(`/api/answers/${q.id}`);
        if (!r.ok) throw new Error();
        setAnswer(await r.json());
      } catch {
        setErr(true);
      }
    }
  }

  function toggle() {
    if (!loggedIn) return router.push("/login");
    const next = !studied;
    setStudied(next);
    start(async () => {
      try {
        await toggleStudied(q.id, next);
      } catch {
        setStudied(!next);
      }
    });
  }

  return (
    <article
      className={`rounded-xl border p-4 transition ${
        studied
          ? "border-emerald-400/50 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-950/30"
          : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
      }`}
    >
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={studied}
          onChange={toggle}
          title={loggedIn ? "Отметить как изученный" : "Войдите, чтобы отмечать прогресс"}
          className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-emerald-600"
        />
        <div className="min-w-0 flex-1">
          <button onClick={expand} className="w-full text-left font-medium leading-snug">
            {q.question}
          </button>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-full px-2 py-0.5 ${lvl.color}`}>{lvl.label}</span>
            {showTopic && (
              <span className="rounded-full bg-slate-500/10 px-2 py-0.5">{topicTitle(q.topic)}</span>
            )}
            <a href={q.video} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline dark:text-indigo-400">
              ▶ Видео
            </a>
          </div>
        </div>
        <button
          onClick={expand}
          aria-label="Показать ответ"
          className="shrink-0 rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-500/10"
        >
          {open ? "▲" : "▼"}
        </button>
      </div>

      {open && (
        <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700">
          {err && <p className="text-rose-500">Ответ не найден.</p>}
          {!answer && !err && <p className="text-slate-500">Загрузка…</p>}
          {answer && (
            <>
              <div className="mb-3 inline-flex rounded-lg border border-slate-300 p-0.5 text-sm dark:border-slate-700">
                {(["short", "detailed"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`rounded-md px-3 py-1 ${
                      mode === m ? "bg-indigo-600 text-white" : "hover:bg-slate-500/10"
                    }`}
                  >
                    {m === "short" ? "Кратко" : "Подробно"}
                  </button>
                ))}
              </div>
              <Markdown>{mode === "short" ? answer.short : answer.detailed}</Markdown>
            </>
          )}
        </div>
      )}
    </article>
  );
}
