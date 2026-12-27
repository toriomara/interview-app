import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Markdown from "@/components/Markdown";
import StudiedToggle from "@/components/StudiedToggle";
import Visualizer from "@/components/Visualizer";
import { hasVisualizer } from "@/lib/visualize";
import { algorithms, getAlgorithm, algoProgressId, REPO_URL } from "@/content/algorithms";

export function generateStaticParams() {
  return algorithms.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = getAlgorithm((await params).slug);
  return { title: a ? `${a.title} — Interview Prep` : "Алгоритм" };
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-surface p-5">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

const List = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-1 pl-5">
    {items.map((i) => (
      <li key={i}>{i}</li>
    ))}
  </ul>
);

export default async function AlgorithmPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = getAlgorithm(slug);
  if (!a) notFound();

  const session = await auth();
  const userId = session?.user?.id;
  const studied = userId
    ? !!(await db.progress.findUnique({
        where: { userId_questionId: { userId, questionId: algoProgressId(a.slug) } },
      }))
    : false;

  const idx = algorithms.findIndex((x) => x.slug === a.slug);
  const prev = algorithms[idx - 1];
  const next = algorithms[idx + 1];
  const related = a.related.map(getAlgorithm).filter(Boolean);

  const complexity: [string, string][] = [
    ["Лучший случай", a.time.best],
    ["Средний случай", a.time.avg],
    ["Худший случай", a.time.worst],
    ["Память", a.space],
  ];

  return (
    <div className="space-y-5">
      <Link href="/algorithms" className="text-sm text-link hover:underline">
        ← Все алгоритмы
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-1 text-sm text-muted">{a.category}</div>
          <h1 className="text-3xl font-bold">{a.title}</h1>
          <div className="text-muted">{a.titleEn}</div>
        </div>
        <StudiedToggle id={algoProgressId(a.slug)} studied={studied} loggedIn={!!userId} />
      </header>

      <p className="text-lg">{a.summary}</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs uppercase tracking-wide text-muted">Автор</div>
          <div className="mt-1 font-medium">{a.author}</div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs uppercase tracking-wide text-muted">Год</div>
          <div className="mt-1 font-medium">{a.year}</div>
        </div>
      </div>

      {hasVisualizer(a.slug) && (
        <Card title="Визуализация">
          <Visualizer slug={a.slug} />
        </Card>
      )}

      <Card title="Сложность">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {complexity.map(([label, value]) => (
            <div key={label} className="rounded-lg border border-line p-3">
              <div className="text-xs text-muted">{label}</div>
              <div className="mt-1 font-mono text-sm font-semibold">{value}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="История">
        <Markdown>{a.history}</Markdown>
      </Card>

      <Card title="Как это работает">
        <Markdown>{a.idea}</Markdown>
      </Card>

      <Card title="Пошагово">
        <ol className="list-decimal space-y-1 pl-5">
          {a.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </Card>

      <Card title="Где применяется">
        <List items={a.applications} />
      </Card>

      <div className="grid gap-5 sm:grid-cols-2">
        <Card title="Плюсы">
          <List items={a.pros} />
        </Card>
        <Card title="Минусы">
          <List items={a.cons} />
        </Card>
      </div>

      <Card title="Реализация на JavaScript">
        <Markdown>{"```js\n" + a.code + "\n```"}</Markdown>
      </Card>

      <Card title="Разбор вашего кода из репозитория">
        <p className="mb-3 text-sm">
          Исходник:{" "}
          <a className="text-link hover:underline" target="_blank" rel="noreferrer" href={REPO_URL + encodeURIComponent(a.repoFile)}>
            {a.repoFile}
          </a>
        </p>
        <ul className="list-disc space-y-2 pl-5">
          {a.repoNotes.map((n) => (
            <li key={n}>
              <Markdown>{n}</Markdown>
            </li>
          ))}
        </ul>
      </Card>

      {related.length > 0 && (
        <Card title="Связанные алгоритмы">
          <div className="flex flex-wrap gap-2">
            {related.map((r) => (
              <Link key={r!.slug} href={`/algorithms/${r!.slug}`} className="rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-hover">
                {r!.title}
              </Link>
            ))}
          </div>
        </Card>
      )}

      <nav className="flex justify-between text-sm">
        {prev ? (
          <Link href={`/algorithms/${prev.slug}`} className="text-link hover:underline">
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/algorithms/${next.slug}`} className="text-link hover:underline">
            {next.title} →
          </Link>
        )}
      </nav>
    </div>
  );
}
