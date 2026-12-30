import { chaptersPart1 } from "./part1";
import { chaptersPart2 } from "./part2";
import { chaptersPart3 } from "./part3";
import { chaptersPart4 } from "./part4";
import type { ManualChapter } from "../types";

export const manualChapters: ManualChapter[] = [
  ...chaptersPart1,
  ...chaptersPart2,
  ...chaptersPart3,
  ...chaptersPart4,
];
