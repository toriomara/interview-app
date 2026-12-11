"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LEVELS, topics } from "@/lib/data";

export default function Filters({ loggedIn }: { loggedIn: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");

  function set(key: string, value: string) {
    const p = new URLSearchParams(sp.toString());
    if (value) p.set(key, value);
    else p.delete(key);
    p.delete("page");
    router.push(`${pathname}?${p.toString()}`);
  }

  useEffect(() => {
    const t = setTimeout(() => {
      if ((sp.get("q") ?? "") !== q) set("q", q);
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const cls =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900";
  return (
    <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Поиск по вопросам…"
        className={`${cls} sm:col-span-2 lg:col-span-4`}
      />
      <select className={cls} value={sp.get("topic") ?? ""} onChange={(e) => set("topic", e.target.value)}>
        <option value="">Все темы</option>
        {topics.map((t) => (
          <option key={t.slug} value={t.slug}>
            {t.title}
          </option>
        ))}
      </select>
      <select className={cls} value={sp.get("level") ?? ""} onChange={(e) => set("level", e.target.value)}>
        <option value="">Все уровни</option>
        {LEVELS.map((l) => (
          <option key={l.key} value={l.key}>
            {l.label}
          </option>
        ))}
      </select>
      <select
        className={cls}
        value={sp.get("status") ?? ""}
        disabled={!loggedIn}
        onChange={(e) => set("status", e.target.value)}
        title={loggedIn ? "" : "Войдите, чтобы фильтровать по прогрессу"}
      >
        <option value="">Любой статус</option>
        <option value="todo">Не изучены</option>
        <option value="done">Изучены</option>
      </select>
    </div>
  );
}
