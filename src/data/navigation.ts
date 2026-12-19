import { House, Layers, NotebookText, UserRound } from "@lucide/astro";
export const navigation = [
  ["Home", "/", House],
  ["Projects", "/projects/", Layers],
  ["Writing", "/blog/", NotebookText],
  ["About", "/about/", UserRound],
] as const;
