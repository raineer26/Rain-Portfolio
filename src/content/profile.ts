// Personal details shared by the personal portfolio and the OJT portfolio.
// tbd("note", "sample") = sample text shown until the real fact replaces it.
import { draft, tbd, type Text } from "./tbd";

export const profile = {
  name: "Raineer Rosado",
  brand: "Art of Rain",
  headline: "Creative Designer",
  photo: "/hero_photo.webp",
  careerObjective: draft(
    "I design interfaces, build them for the web and test them until they hold up. I want to grow into a UI/UX and front-end role where design, code and storytelling meet.",
  ) as Text,
  resume: {
    href: "/Rosado_Resume.pdf",
    status: tbd("Update the resume PDF with the OJT, then confirm it's the latest version"),
  },
  contact: {
    email: tbd("Public email address", "raineer.rosado@example.com") as Text,
    phone: tbd("Phone number (optional, remove if you'd rather not show it)", "+63 9XX XXX XXXX") as Text,
    city: tbd("City", "Metro Manila, Philippines") as Text,
  },
  socials: [
    { label: "GitHub", href: "https://github.com/raineer26" as Text },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/raineer-rosado-390a1b412" as Text },
    { label: "Behance", href: tbd("Behance profile link", "https://www.behance.net/") as Text },
  ],
};

export const competencies: Text[] = [
  "UI/UX design",
  "Front-end development",
  "Quality assurance testing",
  "Digital illustration",
  "Logo and brand design",
  "Storyboarding",
  "Print and poster design",
  "Wireframing",
  tbd("Confirm: on-camera acting as a skill", "On-camera acting"),
];

export const tools = {
  design: ["Figma", "Photoshop", "Illustrator", "Krita", "IbisPaint", "Canva"],
  development: ["React", "TypeScript", "Tailwind CSS", "HTML", "CSS", "JavaScript", "Vite"],
  collaboration: ["GitHub", "Firebase", "Jira"],
};

export type Experience = { title: Text; org: Text; dates: Text; summary: Text };

export const experience: Experience[] = [
  {
    title: "OJT, IT Department",
    org: tbd("Company name, once permission is confirmed", "Alpha Premier Group"),
    dates: "June 29 to November 19, 2026",
    // From the weekly reports.
    summary: draft(
      "Redesigned and built brand websites, audited the website admin console, shipped attendance system releases, onboarded new interns, and acted in the company's marketing videos.",
    ),
  },
  {
    title: tbd("Other role, if any (freelance, org or school)", "Freelance illustrator and designer"),
    org: tbd("Organization", "Art of Rain (independent)"),
    dates: tbd("Dates", "2023 to present"),
    summary: tbd("One-line description", "Posters, logos and game card art for small clients and school organizations."),
  },
];

export type Certification = { name: Text; issuer: Text; date: Text; file?: string };

export const certifications: Certification[] = [
  {
    name: "Certificate of Completion, On-the-Job Training",
    issuer: tbd("Company name", "Alpha Premier Group"),
    date: tbd("Date on the certificate", "November 2026"),
  },
  {
    name: tbd("Certificate, award or training", "Responsive Web Design"),
    issuer: tbd("Issued by", "freeCodeCamp"),
    date: tbd("Date", "2025"),
  },
  {
    name: tbd("Certificate, award or training", "Foundations of User Experience Design"),
    issuer: tbd("Issued by", "Google, via Coursera"),
    date: tbd("Date", "2025"),
  },
];
