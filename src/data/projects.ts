export interface ShowcaseProject {
  id: string;
  title: string;
  description: string;
  year?: string;
  githubUrl: string;
  image: string;
  imageAlt: string;
}

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: "autonomous-cicd-agent",
    title: "Autonomous CI/CD Remediation Agent",
    description:
      "An autonomous DevOps agent that investigates failed CI/CD pipelines, identifies root causes and generates safety-gated fixes before developers need to intervene.",
    year: "2026",
    githubUrl:
      "https://github.com/Sameerwalikar/Autonomous-CI-CD-Remediation-Agent",
    image: "/images/projects/cicd.webp",
    imageAlt:
      "Autonomous CI/CD Remediation Agent web interface and pipeline diagnostics",
  },
  {
    id: "orqen-ai",
    title: "Orqen AI",
    description:
      "An AI-native workspace for deploying intelligent agents, orchestrating multi-agent workflows and building automated data pipelines through a unified platform.",
    year: "2026",
    githubUrl:
      "https://github.com/Sameerwalikar/Orqen-AI-Native-Enterprise-Automation-Platform",
    image: "/images/projects/orqen.webp",
    imageAlt: "Orqen AI enterprise multi-agent automation workspace",
  },
  {
    id: "ai-voice-translator",
    title: "AI Voice Translator",
    description:
      "Breaking language barriers through AI-powered voice translation, transforming spoken input into understandable speech across different languages.",
    githubUrl: "https://github.com/Sameerwalikar",
    image: "/images/projects/aivoice.webp",
    imageAlt: "AI Voice Translator speech translation interface",
  },
  {
    id: "cybershield",
    title: "CyberShield",
    description:
      "An AI-powered threat intelligence engine that investigates suspicious URLs, analyzes security signals and streams actionable threat insights.",
    githubUrl: "https://github.com/Sameerwalikar/cybersheild-ai",
    image: "/images/projects/cyber.webp",
    imageAlt: "CyberShield AI threat intelligence engine interface",
  },
];
