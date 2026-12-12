"use client";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button
      aria-label="Переключить тему"
      title={dark ? "Светлая тема" : "Тёмная тема"}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="h-9 w-9 rounded-lg border border-line text-lg hover:bg-hover"
    >
      {mounted ? (dark ? "☀️" : "🌙") : ""}
    </button>
  );
}
