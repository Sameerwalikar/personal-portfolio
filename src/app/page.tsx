import { Hero } from "@/components/sections/Hero";
import { Experience } from "@/components/sections/Experience";
import { Education } from "@/components/sections/Education";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { Achievements } from "@/components/sections/Achievements";
import { ThankYouReceipt } from "@/components/sections/ThankYouReceipt";
import { Contact } from "@/components/sections/Contact";

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://sameerwalikar.tech/#person",
      name: "Sameer Walikar",
      url: "https://sameerwalikar.tech/",
      image: "https://sameerwalikar.tech/profile.webp",
      jobTitle: "Full Stack Developer & AI Engineer",
      description:
        "Computer Engineering undergraduate building full-stack web applications, autonomous AI agents, and intelligent automation systems.",
      email: "mailto:sameerwalikar999@gmail.com",
      sameAs: [
        "https://github.com/Sameerwalikar",
        "https://www.linkedin.com/in/sameer-walikar",
        "https://leetcode.com/u/SameerWalikar/",
        "https://www.instagram.com/sameer.rw/?hl=en",
      ],
      knowsAbout: [
        "Full Stack Web Development",
        "Artificial Intelligence",
        "Autonomous AI Agents",
        "Multi-Agent Systems",
        "Intelligent Automation",
        "Software Engineering",
        "CI/CD Automation",
        "Backend Engineering",
        "TypeScript",
        "Python",
        "Next.js",
        "React",
      ],
      affiliation: {
        "@type": "Organization",
        name: "RivoMind",
      },
      alumniOf: [
        {
          "@type": "CollegeOrUniversity",
          name: "Presidency University",
        },
        {
          "@type": "EducationalOrganization",
          name: "R. J. PU College",
        },
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://sameerwalikar.tech/#website",
      url: "https://sameerwalikar.tech/",
      name: "Sameer Walikar",
      publisher: {
        "@id": "https://sameerwalikar.tech/#person",
      },
    },
    {
      "@type": "ProfilePage",
      "@id": "https://sameerwalikar.tech/#profilepage",
      url: "https://sameerwalikar.tech/",
      name: "Sameer Walikar | Full Stack Developer & AI Engineer",
      description:
        "Explore Sameer Walikar's portfolio featuring full-stack development, autonomous AI agents, intelligent automation, software engineering projects, experience and achievements.",
      mainEntity: {
        "@id": "https://sameerwalikar.tech/#person",
      },
      isPartOf: {
        "@id": "https://sameerwalikar.tech/#website",
      },
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, "\\u003c"),
        }}
      />
      <Hero />
      <Experience />
      <Education />
      <Projects />
      <Skills />
      <Achievements />
      <ThankYouReceipt />
      <Contact />
    </>
  );
}
