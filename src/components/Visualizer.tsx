"use client";
import { useEffect, useMemo, useState } from "react";
import {
  buildFrames,
  defaultArray,
  GRAPH_EDGES,
  GRAPH_NODES,
  isGraphSlug,
  needsTarget,
  randomArray,
  type ArrayFrame,
  type GraphFrame,
} from "@/lib/visualize";

const SPEEDS = [
  { label: "Медленно", ms: 1100 },
  { label: "Нормально", ms: 600 },
  { label: "Быстро", ms: 250 },
  { label: "Очень быстро", ms: 90 },
];

function Bars({ f }: { f: ArrayFrame }) {
  const max = Math.max(...f.values);
  return (
    <div className="flex h-56 items-end gap-1.5">
      {f.values.map((v, i) => {
        let color = "var(--link)";
        if (f.sorted?.includes(i)) color = "var(--ok)";
        if (f.pivot === i) color = "#a371f7";
        if (f.compare?.includes(i)) color = "#d29922";
        if (f.swap?.includes(i)) color = "var(--accent)";
        if (f.found === i) color = "var(--ok)";
        const outside = f.range && (i < f.range[0] || i > f.range[1]);
        return (
          <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1" style={{ opacity: outside ? 0.25 : 1 }}>
            <span className="text-[10px] text-muted sm:text-xs">{v}</span>
            <div
              className={`w-full rounded-t transition-all duration-200 ${f.found === i ? "ring-2 ring-offset-2 ring-offset-transparent" : ""}`}
              style={{ height: `${(v / max) * 85}%`, background: color, minHeight: 6 }}
            />
            <span className="text-[10px] text-muted">{i}</span>
          </div>
        );
      })}
    </div>
  );
}

function Graph({ f }: { f: GraphFrame }) {
  const isActive = (a: string, b: string) =>
    f.edge && ((f.edge[0] === a && f.edge[1] === b) || (f.edge[0] === b && f.edge[1] === a));
  return (
    <svg viewBox="0 0 500 220" className="w-full">
      {GRAPH_EDGES.map(([a, b, w]) => {
        const p = GRAPH_NODES[a];
        const q = GRAPH_NODES[b];
        const active = isActive(a, b);
        return (
          <g key={a + b}>
            <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} style={{ stroke: active ? "var(--accent)" : "var(--line)" }} strokeWidth={active ? 4 : 2} />
            {f.dist && (
              <text x={(p.x + q.x) / 2} y={(p.y + q.y) / 2 - 6} textAnchor="middle" fontSize="12" style={{ fill: "var(--muted)" }}>
                {w}
              </text>
            )}
          </g>
        );
      })}
      {Object.entries(GRAPH_NODES).map(([id, p]) => {
        let fill = "var(--surface)";
        if (f.frontier.includes(id)) fill = "#d29922";
        if (f.visited.includes(id)) fill = "var(--ok)";
        if (f.current === id) fill = "var(--accent)";
        const lit = fill !== "var(--surface)";
        return (
          <g key={id}>
            <circle cx={p.x} cy={p.y} r="22" style={{ fill, stroke: "var(--line)" }} strokeWidth="2" />
            <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize="15" fontWeight="600" style={{ fill: lit ? "#fff" : "var(--fg)" }}>
              {id}
            </text>
            {f.dist && (
              <text x={p.x} y={p.y + 40} textAnchor="middle" fontSize="12" style={{ fill: "var(--fg)" }}>
                {f.dist[id] === Infinity ? "∞" : f.dist[id]}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function Visualizer({ slug }: { slug: string }) {
  const graph = isGraphSlug(slug);
  const [arr, setArr] = useState<number[]>(() => defaultArray(slug));
  const [target, setTarget] = useState<number>(() => (slug === "binary-search" ? 56 : 7));
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const frames = useMemo(() => buildFrames(slug, arr, target), [slug, arr, target]);
  const last = frames.length - 1;
  const f = frames[Math.min(step, last)];

  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setStep((s) => s + 1), SPEEDS[speed].ms);
    return () => clearTimeout(t);
  }, [playing, step, last, speed]);

  function reset(newArr?: number[], newTarget?: number) {
    setPlaying(false);
    setStep(0);
    if (newArr) setArr(newArr);
    if (newTarget !== undefined) setTarget(newTarget);
  }

  function shuffle() {
    const a = randomArray(slug);
    reset(a, needsTarget(slug) ? a[Math.floor(Math.random() * a.length)] : undefined);
  }

  const btn = "rounded-lg border border-line bg-surface px-3 py-1.5 text-sm hover:bg-hover disabled:opacity-40";
  const done = step >= last;

  return (
    <div>
      <div className="mb-3 min-h-[4.5rem] rounded-lg bg-slate-500/10 px-4 py-3">
        <div className="text-xs text-muted">
          Шаг {Math.min(step, last) + 1} из {frames.length}
        </div>
        <div className="font-medium">{f.note}</div>
      </div>

      {f.kind === "array" ? <Bars f={f} /> : <Graph f={f} />}

      {f.kind === "graph" && (
        <div className="mt-2 text-sm">
          <span className="text-muted">{f.frontierLabel}: </span>
          <span className="font-mono">{f.frontier.length ? f.frontier.join(", ") : "—"}</span>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button className={btn} onClick={() => reset()} title="Сначала">⏮</button>
        <button className={btn} onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }} disabled={step === 0}>◀ Назад</button>
        <button
          className="rounded-lg bg-accent px-4 py-1.5 text-sm font-medium text-white hover:bg-accent-hover"
          onClick={() => {
            if (done) setStep(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? "⏸ Пауза" : done ? "↻ Заново" : "▶ Пуск"}
        </button>
        <button className={btn} onClick={() => { setPlaying(false); setStep((s) => Math.min(last, s + 1)); }} disabled={done}>Вперёд ▶</button>
        <select className={btn} value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
          {SPEEDS.map((s, i) => (
            <option key={s.label} value={i}>{s.label}</option>
          ))}
        </select>
        {!graph && <button className={btn} onClick={shuffle}>🎲 Новый массив</button>}
        {needsTarget(slug) && (
          <label className="flex items-center gap-2 text-sm">
            Искать:
            <input
              type="number"
              value={target}
              onChange={(e) => reset(undefined, Number(e.target.value))}
              className="w-20 rounded-lg border border-line bg-surface px-2 py-1.5"
            />
          </label>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted">
        {f.kind === "array" ? (
          <>
            <Legend c="#d29922" t="сравнение" />
            <Legend c="var(--accent)" t="обмен / запись" />
            <Legend c="#a371f7" t="опорный / минимум" />
            <Legend c="var(--ok)" t="на месте / найден" />
          </>
        ) : (
          <>
            <Legend c="var(--accent)" t="текущая" />
            <Legend c="#d29922" t={f.frontierLabel.toLowerCase()} />
            <Legend c="var(--ok)" t="обработана" />
          </>
        )}
      </div>
      {slug === "quick-sort" && (
        <p className="mt-2 text-xs text-muted">В анимации — вариант с разбиением «на месте» (схема Ломуто); в коде ниже — упрощённая версия с новыми массивами.</p>
      )}
    </div>
  );
}

function Legend({ c, t }: { c: string; t: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="inline-block h-3 w-3 rounded-sm" style={{ background: c }} />
      {t}
    </span>
  );
}
