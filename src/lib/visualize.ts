export type ArrayFrame = {
  kind: "array";
  values: number[];
  compare?: number[];
  swap?: number[];
  sorted?: number[];
  pivot?: number;
  found?: number;
  range?: [number, number];
  note: string;
};

export type GraphFrame = {
  kind: "graph";
  visited: string[];
  current?: string;
  frontier: string[];
  frontierLabel: string;
  dist?: Record<string, number>;
  edge?: [string, string];
  done?: boolean;
  note: string;
};

export type Frame = ArrayFrame | GraphFrame;

// ───────────────────────── Массивы ─────────────────────────

export function* linear(input: number[], target: number): Generator<ArrayFrame> {
  const a = [...input];
  for (let i = 0; i < a.length; i++) {
    yield { kind: "array", values: a, compare: [i], note: `Сравниваем a[${i}] = ${a[i]} с ${target}` };
    if (a[i] === target) {
      yield { kind: "array", values: a, found: i, note: `Нашли! Индекс ${i}, потребовалось сравнений: ${i + 1}` };
      return;
    }
  }
  yield { kind: "array", values: a, note: `Элемент ${target} не найден (сравнений: ${a.length})` };
}

export function* binary(input: number[], target: number): Generator<ArrayFrame> {
  const a = [...input];
  let lo = 0;
  let hi = a.length - 1;
  let steps = 0;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    steps++;
    yield {
      kind: "array",
      values: a,
      range: [lo, hi],
      compare: [mid],
      note: `Отрезок [${lo}…${hi}], середина ${mid}: a[${mid}] = ${a[mid]} ${a[mid] === target ? "=" : a[mid] < target ? "<" : ">"} ${target}`,
    };
    if (a[mid] === target) {
      yield { kind: "array", values: a, range: [lo, hi], found: mid, note: `Нашли на индексе ${mid} за ${steps} шагов` };
      return;
    }
    if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  yield { kind: "array", values: a, note: `Элемента ${target} нет (шагов: ${steps})` };
}

export function* bubble(input: number[]): Generator<ArrayFrame> {
  const a = [...input];
  const n = a.length;
  const sorted: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      yield { kind: "array", values: [...a], compare: [j, j + 1], sorted: [...sorted], note: `Сравниваем ${a[j]} и ${a[j + 1]}` };
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swapped = true;
        yield { kind: "array", values: [...a], swap: [j, j + 1], sorted: [...sorted], note: `${a[j + 1]} > ${a[j]} — меняем местами` };
      }
    }
    sorted.push(n - i - 1);
    if (!swapped) break;
  }
  yield { kind: "array", values: [...a], sorted: a.map((_, i) => i), note: "Массив отсортирован" };
}

export function* selection(input: number[]): Generator<ArrayFrame> {
  const a = [...input];
  const n = a.length;
  const sorted: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) {
      yield { kind: "array", values: [...a], compare: [min, j], pivot: min, sorted: [...sorted], note: `Ищем минимум: текущий ${a[min]}, сравниваем с ${a[j]}` };
      if (a[j] < a[min]) min = j;
    }
    if (min !== i) {
      [a[i], a[min]] = [a[min], a[i]];
      yield { kind: "array", values: [...a], swap: [i, min], sorted: [...sorted], note: `Минимум найден — ставим ${a[i]} на позицию ${i}` };
    }
    sorted.push(i);
  }
  yield { kind: "array", values: [...a], sorted: a.map((_, i) => i), note: "Массив отсортирован" };
}

export function* quick(input: number[]): Generator<ArrayFrame> {
  const a = [...input];
  const sorted = new Set<number>();
  const snap = () => [...sorted];

  function* qs(lo: number, hi: number): Generator<ArrayFrame> {
    if (lo > hi) return;
    if (lo === hi) {
      sorted.add(lo);
      return;
    }
    const pivot = a[hi];
    yield { kind: "array", values: [...a], range: [lo, hi], pivot: hi, sorted: snap(), note: `Опорный элемент: ${pivot} (последний в отрезке ${lo}…${hi})` };
    let i = lo;
    for (let j = lo; j < hi; j++) {
      yield { kind: "array", values: [...a], range: [lo, hi], pivot: hi, compare: [j], sorted: snap(), note: `${a[j]} ${a[j] < pivot ? "<" : "≥"} ${pivot}${a[j] < pivot ? " — идёт в левую часть" : ""}` };
      if (a[j] < pivot) {
        if (i !== j) {
          [a[i], a[j]] = [a[j], a[i]];
          yield { kind: "array", values: [...a], range: [lo, hi], pivot: hi, swap: [i, j], sorted: snap(), note: `Меняем позиции ${i} и ${j}` };
        }
        i++;
      }
    }
    [a[i], a[hi]] = [a[hi], a[i]];
    sorted.add(i);
    yield { kind: "array", values: [...a], range: [lo, hi], swap: [i, hi], sorted: snap(), note: `Опорный ${pivot} встал на итоговую позицию ${i}` };
    yield* qs(lo, i - 1);
    yield* qs(i + 1, hi);
  }

  yield* qs(0, a.length - 1);
  yield { kind: "array", values: [...a], sorted: a.map((_, i) => i), note: "Массив отсортирован" };
}

export function* merge(input: number[]): Generator<ArrayFrame> {
  const a = [...input];

  function* ms(lo: number, hi: number): Generator<ArrayFrame> {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    yield { kind: "array", values: [...a], range: [lo, hi], note: `Делим [${lo}…${hi}] на [${lo}…${mid}] и [${mid + 1}…${hi}]` };
    yield* ms(lo, mid);
    yield* ms(mid + 1, hi);

    const left = a.slice(lo, mid + 1);
    const right = a.slice(mid + 1, hi + 1);
    const out: number[] = [];
    let i = 0;
    let j = 0;
    while (i < left.length && j < right.length) {
      yield { kind: "array", values: [...a], range: [lo, hi], compare: [lo + i, mid + 1 + j], note: `Сливаем: ${left[i]} и ${right[j]} — берём ${left[i] <= right[j] ? left[i] : right[j]}` };
      out.push(left[i] <= right[j] ? left[i++] : right[j++]);
    }
    while (i < left.length) out.push(left[i++]);
    while (j < right.length) out.push(right[j++]);
    for (let k = 0; k < out.length; k++) a[lo + k] = out[k];
    yield { kind: "array", values: [...a], range: [lo, hi], swap: out.map((_, k) => lo + k), note: `Отрезок [${lo}…${hi}] слит: ${out.join(", ")}` };
  }

  yield* ms(0, a.length - 1);
  yield { kind: "array", values: [...a], sorted: a.map((_, i) => i), note: "Массив отсортирован" };
}

// ───────────────────────── Графы ─────────────────────────

export const GRAPH_NODES: Record<string, { x: number; y: number }> = {
  A: { x: 50, y: 110 },
  B: { x: 170, y: 40 },
  C: { x: 170, y: 180 },
  D: { x: 320, y: 40 },
  E: { x: 320, y: 180 },
  F: { x: 450, y: 110 },
};

export const GRAPH_EDGES: [string, string, number][] = [
  ["A", "B", 4],
  ["A", "C", 2],
  ["B", "D", 5],
  ["C", "D", 8],
  ["C", "E", 10],
  ["D", "E", 2],
  ["D", "F", 6],
  ["E", "F", 3],
];

const adj: Record<string, { to: string; w: number }[]> = {};
for (const k of Object.keys(GRAPH_NODES)) adj[k] = [];
for (const [a, b, w] of GRAPH_EDGES) {
  adj[a].push({ to: b, w });
  adj[b].push({ to: a, w });
}
for (const k of Object.keys(adj)) adj[k].sort((x, y) => x.to.localeCompare(y.to));

export function* bfs(start = "A"): Generator<GraphFrame> {
  const queue = [start];
  const visited = [start];
  const L = "Очередь";
  yield { kind: "graph", visited: [...visited], frontier: [...queue], frontierLabel: L, note: `Старт: кладём ${start} в очередь` };
  while (queue.length) {
    const cur = queue.shift()!;
    yield { kind: "graph", visited: [...visited], current: cur, frontier: [...queue], frontierLabel: L, note: `Достаём ${cur} из начала очереди` };
    for (const { to } of adj[cur]) {
      if (!visited.includes(to)) {
        visited.push(to);
        queue.push(to);
        yield { kind: "graph", visited: [...visited], current: cur, frontier: [...queue], frontierLabel: L, edge: [cur, to], note: `${to} — новый сосед ${cur}, добавляем в конец очереди` };
      }
    }
  }
  yield { kind: "graph", visited: [...visited], frontier: [], frontierLabel: L, done: true, note: `Обход завершён. Порядок: ${visited.join(" → ")}` };
}

export function* dfs(start = "A"): Generator<GraphFrame> {
  const visited: string[] = [];
  const stack: string[] = [];
  const L = "Стек вызовов";
  function* visit(v: string): Generator<GraphFrame> {
    visited.push(v);
    stack.push(v);
    yield { kind: "graph", visited: [...visited], current: v, frontier: [...stack], frontierLabel: L, note: `Входим в ${v}` };
    for (const { to } of adj[v]) {
      if (!visited.includes(to)) {
        yield { kind: "graph", visited: [...visited], current: v, frontier: [...stack], frontierLabel: L, edge: [v, to], note: `Идём глубже: ${v} → ${to}` };
        yield* visit(to);
        yield { kind: "graph", visited: [...visited], current: v, frontier: [...stack], frontierLabel: L, note: `Вернулись в ${v}` };
      }
    }
    stack.pop();
  }
  yield* visit(start);
  yield { kind: "graph", visited: [...visited], frontier: [], frontierLabel: L, done: true, note: `Обход завершён. Порядок: ${visited.join(" → ")}` };
}

export function* dijkstra(start = "A"): Generator<GraphFrame> {
  const dist: Record<string, number> = {};
  for (const k of Object.keys(adj)) dist[k] = Infinity;
  dist[start] = 0;
  const done: string[] = [];
  const L = "Необработанные";
  const rest = () => Object.keys(dist).filter((k) => !done.includes(k) && dist[k] < Infinity);
  yield { kind: "graph", visited: [], frontier: rest(), frontierLabel: L, dist: { ...dist }, note: `Расстояние до ${start} = 0, до остальных — ∞` };
  while (true) {
    const candidates = Object.keys(dist).filter((k) => !done.includes(k) && dist[k] < Infinity);
    if (!candidates.length) break;
    const cur = candidates.reduce((m, k) => (dist[k] < dist[m] ? k : m));
    yield { kind: "graph", visited: [...done], current: cur, frontier: rest(), frontierLabel: L, dist: { ...dist }, note: `Берём вершину с минимальным расстоянием: ${cur} (${dist[cur]})` };
    for (const { to, w } of adj[cur]) {
      if (done.includes(to)) continue;
      const nd = dist[cur] + w;
      if (nd < dist[to]) {
        const old = dist[to];
        dist[to] = nd;
        yield { kind: "graph", visited: [...done], current: cur, frontier: rest(), frontierLabel: L, dist: { ...dist }, edge: [cur, to], note: `${cur} → ${to}: ${dist[cur]} + ${w} = ${nd} < ${old === Infinity ? "∞" : old} — обновляем` };
      } else {
        yield { kind: "graph", visited: [...done], current: cur, frontier: rest(), frontierLabel: L, dist: { ...dist }, edge: [cur, to], note: `${cur} → ${to}: ${dist[cur]} + ${w} = ${nd} ≥ ${dist[to]} — путь не лучше` };
      }
    }
    done.push(cur);
  }
  yield { kind: "graph", visited: [...done], frontier: [], frontierLabel: L, dist: { ...dist }, done: true, note: "Готово: кратчайшие расстояния от A найдены" };
}

// ───────────────────────── Реестр ─────────────────────────

export const VISUALIZER_SLUGS = [
  "linear-search",
  "binary-search",
  "bubble-sort",
  "selection-sort",
  "quick-sort",
  "merge-sort",
  "breadth-first-search",
  "depth-first-search",
  "dijkstra",
] as const;

export const hasVisualizer = (slug: string) => (VISUALIZER_SLUGS as readonly string[]).includes(slug);
export const isGraphSlug = (slug: string) => ["breadth-first-search", "depth-first-search", "dijkstra"].includes(slug);
export const needsTarget = (slug: string) => slug === "linear-search" || slug === "binary-search";

export function buildFrames(slug: string, arr: number[], target: number): Frame[] {
  switch (slug) {
    case "linear-search": return [...linear(arr, target)];
    case "binary-search": return [...binary(arr, target)];
    case "bubble-sort": return [...bubble(arr)];
    case "selection-sort": return [...selection(arr)];
    case "quick-sort": return [...quick(arr)];
    case "merge-sort": return [...merge(arr)];
    case "breadth-first-search": return [...bfs()];
    case "depth-first-search": return [...dfs()];
    case "dijkstra": return [...dijkstra()];
    default: return [];
  }
}

export function randomArray(slug: string, n = 12): number[] {
  const set = new Set<number>();
  while (set.size < n) set.add(1 + Math.floor(Math.random() * 60));
  const a = [...set];
  return slug === "binary-search" ? a.sort((x, y) => x - y) : a;
}

export function defaultArray(slug: string): number[] {
  if (slug === "binary-search") return [2, 5, 8, 12, 16, 23, 29, 38, 42, 56, 61, 72];
  if (slug === "linear-search") return [14, 3, 27, 8, 41, 19, 5, 33, 12, 24, 7, 30];
  return [29, 8, 41, 17, 3, 36, 12, 24, 5, 33, 19, 46];
}
