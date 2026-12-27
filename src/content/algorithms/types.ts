export type AlgoCategory = "Поиск" | "Сортировка" | "Графы" | "Деревья" | "Массивы" | "Структуры данных";

export type Algorithm = {
  slug: string;
  title: string;
  titleEn: string;
  category: AlgoCategory;
  level: "junior" | "middle" | "senior";
  time: { best: string; avg: string; worst: string };
  space: string;
  summary: string;
  author: string;
  year: string;
  /** Markdown */
  history: string;
  /** Markdown: подробное объяснение */
  idea: string;
  steps: string[];
  applications: string[];
  pros: string[];
  cons: string[];
  /** Исправленная и аннотированная реализация (js) */
  code: string;
  /** Файл в репозитории toriomara/algorithms */
  repoFile: string;
  /** Замечания к коду из репозитория (Markdown, по пунктам) */
  repoNotes: string[];
  related: string[];
};

export const REPO_URL = "https://github.com/toriomara/algorithms/blob/main/";
