import { linearSearch } from "./linear-search";
import { binarySearch } from "./binary-search";
import { selectionSort } from "./selection-sort";
import { bubbleSort } from "./bubble-sort";
import { quickSort } from "./quick-sort";
import { breadthFirstSearch } from "./breadth-first-search";
import { dijkstra } from "./dijkstra";
import { majorityVote } from "./majority-vote";
import { binaryTree } from "./binary-tree";
import { treeTraversal } from "./tree-traversal";
import type { Algorithm, AlgoCategory } from "./types";

export * from "./types";

export const algorithms: Algorithm[] = [
  linearSearch,
  binarySearch,
  selectionSort,
  bubbleSort,
  quickSort,
  breadthFirstSearch,
  dijkstra,
  majorityVote,
  binaryTree,
  treeTraversal,
];

export const CATEGORIES: AlgoCategory[] = ["Поиск", "Сортировка", "Графы", "Деревья", "Массивы"];

export const getAlgorithm = (slug: string) => algorithms.find((a) => a.slug === slug);
export const algoProgressId = (slug: string) => `algo:${slug}`;
