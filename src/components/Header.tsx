import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import ThemeToggle from "./ThemeToggle";

export default async function Header() {
  const session = await auth();
  const btn =
    "rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-hover";
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <Link href="/" className="mr-auto text-lg font-bold">
          📚 Interview Prep
        </Link>
        <Link href="/questions" className="text-sm hover:underline">
          Вопросы
        </Link>
        <Link href="/algorithms" className="text-sm hover:underline">
          Алгоритмы
        </Link>
        {session?.user ? (
          <>
            <span className="hidden text-sm text-muted sm:inline">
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
              className="rounded-lg bg-accent px-3 py-1.5 text-sm text-white hover:bg-accent-hover"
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
