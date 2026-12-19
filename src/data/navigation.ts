import { House, Layers, NotebookText } from "@lucide/astro";
export const navigation = [
  ["Home", "/", House],
  ["Projects", "/projects/", Layers],
  ["Writing", "/blog/", NotebookText],
] as const;
