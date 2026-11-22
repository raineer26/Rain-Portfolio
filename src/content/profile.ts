// Personal details shared by the personal portfolio and the OJT portfolio.
import { draft, tbd, type Text } from "./tbd";

export const profile = {
  name: "Raineer Rosado",
  brand: "Art of Rain",
  headline: "Creative Designer",
  photo: "/hero_photo.webp",
  careerObjective: draft(
    "A creative designer working across UI/UX, illustration and visual storytelling. I want to grow into a role where I design interfaces and brand visuals that feel alive, and build them for the web.",
  ) as Text,
  resume: {
    href: "/Rosado_Resume.pdf",
    status: tbd("Update the resume PDF with the OJT, then confirm it's the latest version"),
  },
  contact: {
    email: tbd("Public email address") as Text,
    phone: tbd("Phone number (optional, remove if you'd rather not show it)") as Text,
    city: tbd("City") as Text,
  },
  socials: [
    { label: "GitHub", href: "https://github.com/raineer26" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/raineer-rosado-390a1b412" },
    { label: "Behance", href: tbd("Behance profile link") as Text },
  ],
};

// Skills carried over from the current site; review and add OJT skills.
export const competencies: Text[] = [
  "UI/UX design",
  "Digital illustration",
  "Character concept art",
  "Logo and brand design",
  "Game card illustration",
  "Storyboarding",
  "Print and poster design",
  "Wireframing",
  tbd("New skills from the OJT"),
];

export const tools = {
  design: ["Figma", "Photoshop", "Illustrator", "Krita", "IbisPaint", "Canva"],
  development: ["React", "TypeScript", "Tailwind CSS", "HTML", "CSS", "JavaScript", "Vite"],
  collaboration: ["GitHub", "Firebase", "Jira"],
};

export type Experience = { title: Text; org: Text; dates: Text; summary: Text };

export const experience: Experience[] = [
  {
    title: "IT/Marketing Associate (OJT)",
    org: tbd("Company name, once permission is confirmed"),
    dates: tbd("June 29, 2026 to end date"),
    summary: draft(
      "Redesigned company and client websites, and acted in and scripted marketing videos for the virtual office.",
    ),
  },
  {
    title: tbd("Other role, if any (freelance, org or school)"),
    org: tbd("Organization"),
    dates: tbd("Dates"),
    summary: tbd("One-line description"),
  },
];

export type Certification = { name: Text; issuer: Text; date: Text; file?: string };

export const certifications: Certification[] = [
  { name: tbd("Certificate, award or training"), issuer: tbd("Issued by"), date: tbd("Date") },
  { name: tbd("Certificate, award or training"), issuer: tbd("Issued by"), date: tbd("Date") },
  { name: "OJT certificate of completion", issuer: tbd("Company name"), date: tbd("Expected date") },
];
