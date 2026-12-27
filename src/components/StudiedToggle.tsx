"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleStudied } from "@/lib/actions";

export default function StudiedToggle({
  id,
  studied: initial,
  loggedIn,
}: {
  id: string;
  studied: boolean;
  loggedIn: boolean;
}) {
  const router = useRouter();
  const [studied, setStudied] = useState(initial);
  const [pending, start] = useTransition();

  function toggle() {
    if (!loggedIn) return router.push("/login");
    const next = !studied;
    setStudied(next);
    start(async () => {
      try {
        await toggleStudied(id, next);
      } catch {
        setStudied(!next);
      }
    });
  }

  return (
    <button
      onClick={toggle}
      disabled={pending}
      className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
        studied
          ? "border-ok bg-ok text-white"
          : "border-line bg-surface hover:bg-hover"
      }`}
      title={loggedIn ? "" : "Войдите, чтобы отмечать прогресс"}
    >
      {studied ? "✓ Изучено" : "Отметить как изученное"}
    </button>
  );
}
