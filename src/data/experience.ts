interface Experience {
  company: string;
  role: string;
  period: string;
  highlights?: string[];
}

export const experience: Experience[] = [
  {
    company: "FLING.AI",
    highlights: ["Built tools that use AI to check warehouse inventory."],
    role: "Full-stack Software Engineer Intern",
    period: "Dec 2024 – Aug 2025",
  },
  {
    company: "LiftAuth LLP",
    highlights: ["Developed accessibility features for robotic elevators."],
    role: "Software Developer Intern",
    period: "May 2024 – Aug 2024",
  },
  {
    company: "DSO National Laboratories",
    highlights: ["Analysed data to validate models."],
    role: "Intern",
    period: "Jan 2023 – Mar 2023",
  },
];
