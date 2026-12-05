import { Hero } from "@/components/sections/Hero";
import { Experience } from "@/components/sections/Experience";
import { Education } from "@/components/sections/Education";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { Achievements } from "@/components/sections/Achievements";
import { ThankYouReceipt } from "@/components/sections/ThankYouReceipt";
import { Contact } from "@/components/sections/Contact";

export default function HomePage() {
  return (
    <>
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
