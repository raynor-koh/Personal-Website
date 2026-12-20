interface Experience {
  company: string;
  role: string;
  period: string;
  highlights?: string[];
}

export const experience: Experience[] = [
  {
    company: "GovTech (Government Technology Agency)",
    role: "Software Engineer Intern",
    period: "Aug 2026 - Jan 2027",
    highlights: [
      "Extended Edupass authentication to support a new user group on a citizen-engagement platform, including authorization, user management, notifications, and rewards.",
      "Built a configurable reporting API with versioned saved queries, pagination, and execution safeguards.",
    ],
  },
  {
    company: "Visa",
    role: "Software Engineer Intern",
    period: "May 2026 - July 2026",
    highlights: [
      "Built a LangGraph multi-agent system for ticket triage and troubleshooting, reducing triage time from one day to 10 minutes.",
      "Integrated Dockerized agents with A2A communication, RAG, and MCP tools, plus a feedback loop that expands the knowledge base and improves routing.",
    ],
  },
  {
    company: "Hypotenuse AI",
    role: "Full-Stack Software Engineer Intern",
    period: "Feb 2026 - April 2026",
    highlights: [
      "Built data integration pipelines to process thousands of product records for Fortune 500 clients.",
      "Improved catalog reliability and consistency through fixes and enhancements to taxonomy, filtering, and bulk editing.",
    ],
  },
  {
    company: "FLING.AI",
    highlights: [
      "Designed and delivered the initial architecture for an AI warehouse inventory product in three weeks.",
      "Built Next.js and Flask features, speeding up AI processing by up to 3× and improving result accuracy to 70% with a review workflow.",
    ],
    role: "Full-stack Software Engineer Intern",
    period: "Dec 2024 – Aug 2025",
  },
  {
    company: "LiftAuth LLP",
    highlights: [
      "Worked with the founding team to build and deploy a Firebase-backed MVP, including Cloud Functions for API key and device validation, error tracking, and automated testing and deployment.",
      "Developed ESP32 Bluetooth Low Energy firmware and a Python ROS package to support robot communication and authentication through Firebase Cloud Functions.",
    ],
    role: "Full-Stack Software Engineer Intern",
    period: "May 2024 – Aug 2024",
  },
];
