import questionsJson from "../../data/questions.json";
import topicsJson from "../../data/topics.json";

export type Level = "junior" | "middle" | "senior" | "lead";
export type Question = {
  id: string;
  topic: string;
  level: Level;
  question: string;
  video: string;
};
export type Topic = { slug: string; title: string };

export const questions = questionsJson as Question[];
export const topics = topicsJson as Topic[];

export const LEVELS: { key: Level; label: string; color: string }[] = [
  { key: "junior", label: "Junior", color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
  { key: "middle", label: "Middle", color: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  { key: "senior", label: "Senior", color: "bg-orange-500/15 text-orange-700 dark:text-orange-300" },
  { key: "lead", label: "Lead", color: "bg-rose-500/15 text-rose-700 dark:text-rose-300" },
];

export const levelInfo = (l: Level) => LEVELS.find((x) => x.key === l)!;
export const topicTitle = (slug: string) => topics.find((t) => t.slug === slug)?.title ?? slug;
export const countByTopic = (slug: string) => questions.filter((q) => q.topic === slug).length;
