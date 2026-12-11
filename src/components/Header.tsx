import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import ThemeToggle from "./ThemeToggle";

export default async function Header() {
  const session = await auth();
  const btn =
    "rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800";
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <Link href="/" className="mr-auto text-lg font-bold">
          📚 Interview Prep
        </Link>
        <Link href="/questions" className="text-sm hover:underline">
          Все вопросы
        </Link>
        {session?.user ? (
          <>
            <span className="hidden text-sm text-slate-500 sm:inline">
              {session.user.name || session.user.email}
            </span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button className={btn}>Выйти</button>
            </form>
          </>
        ) : (
          <>
            <Link href="/login" className={btn}>
              Войти
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-500"
            >
              Регистрация
            </Link>
          </>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}
