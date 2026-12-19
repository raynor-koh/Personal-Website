import {
  House,
  Layers,
  NotebookText,
  BriefcaseBusiness,
  UserRound,
} from "@lucide/astro";
export const navigation = [
  ["Home", "/", House],
  ["Projects", "/#projects", Layers],
  ["Writing", "/#writing", NotebookText],
  ["Experience", "/#experience", BriefcaseBusiness],
  ["About", "/#about", UserRound],
] as const;
