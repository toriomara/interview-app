"use client";
import { useActionState } from "react";
import Link from "next/link";
import { login, register, type FormState } from "@/lib/actions";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    mode === "login" ? login : register,
    undefined,
  );
  const input =
    "w-full rounded-lg border border-line bg-surface px-3 py-2";
  return (
    <form
      action={action}
      className="mx-auto max-w-sm space-y-4 rounded-2xl border border-line bg-surface p-6"
    >
      <h1 className="text-xl font-bold">{mode === "login" ? "Вход" : "Регистрация"}</h1>
      {mode === "register" && <input name="name" placeholder="Имя (необязательно)" className={input} />}
      <input name="email" type="email" required placeholder="Email" className={input} />
      <input name="password" type="password" required minLength={6} placeholder="Пароль" className={input} />
      {state?.error && <p className="text-sm text-rose-500">{state.error}</p>}
      <button
        disabled={pending}
        className="w-full rounded-lg bg-accent py-2 text-white hover:bg-accent-hover disabled:opacity-60"
      >
        {pending ? "…" : mode === "login" ? "Войти" : "Создать аккаунт"}
      </button>
      <p className="text-center text-sm text-muted">
        {mode === "login" ? (
          <>
            Нет аккаунта? <Link href="/register" className="underline">Регистрация</Link>
          </>
        ) : (
          <>
            Уже есть аккаунт? <Link href="/login" className="underline">Войти</Link>
          </>
        )}
      </p>
    </form>
  );
}
