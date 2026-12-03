// Personal details shared by the personal portfolio and the OJT portfolio.
// tbd("note", "sample") = sample text shown until the real fact replaces it.
import { draft, type Text } from "./tbd";

export const profile = {
  name: "Raineer Rosado",
  brand: "Art of Rain",
  headline: "Creative Designer",
  // The calling card is a personal card, not the company's (owner, Dec 3, 2026): its title comes from the career objective.
  cardTitle: "UI/UX Designer & Front-End Developer",
  site: "https://art-of-rain.vercel.app",
  photo: "/hero_photo.webp",
  careerObjective: draft(
    "I design interfaces, build them for the web and test them until they hold up. I want to grow into a UI/UX and front-end role where design, code and storytelling meet.",
  ) as Text,
  resume: {
    href: "/Rosado_Resume.pdf",
    // The owner keeps the current resume for now and will add the OJT to it later (Dec 3, 2026).
    status: "current" as Text,
  },
  contact: {
    // From the owner (Dec 3, 2026), to show publicly.
    email: "rosadoraineer26@gmail.com" as Text,
    phone: "0975 465 9812" as Text,
    city: "Valenzuela City" as Text,
  },
  socials: [
    { label: "GitHub", href: "https://github.com/raineer26" as Text },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/raineer-rosado-390a1b412" as Text },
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
  "On-camera acting",
];

export const tools = {
  design: ["Figma", "Photoshop", "Illustrator", "Krita", "IbisPaint", "Canva"],
  development: ["React", "TypeScript", "Tailwind CSS", "HTML", "CSS", "JavaScript", "Vite"],
  collaboration: ["GitHub", "Firebase", "Jira"],
};

export type Experience = { title: Text; org: Text; dates: Text; summary: Text };

export const experience: Experience[] = [
  {
    // An internship, not a job (owner, Dec 3, 2026). The only entry: the owner has no freelance or other role.
    title: "IT/Marketing Intern (OJT)",
    org: "Alpha Premier Group · IT Department",
    dates: "June 29 to November 19, 2026",
    // From the weekly reports.
    summary: draft(
      "Redesigned and built brand websites, audited the website admin console, shipped attendance system releases, onboarded new interns, and acted in the company's marketing videos.",
    ),
  },
];

/**
 * A certificate on the top floor. `image` is the certificate itself (a picture made from the PDF, as issued;
 * a "-900" copy sits beside it for the small frame). `photo` is a picture of the owner holding it:
 * drop it in public/ojt/certificates/ and name it here, and it shows tucked into the frame and in the full view.
 */
export type Certification = { name: Text; issuer: Text; date: Text; image?: string; photo?: string };

export const certifications: Certification[] = [
  {
    name: "Certificate of Completion, On-the-Job Training",
    issuer: "Alpha Premier Group",
    date: "Given November 27, 2026",
    image: "/ojt/certificates/completion.webp",
  },
  {
    name: "Best in Listing, Certificate of Recognition",
    issuer: "Alpha Premier Group",
    date: "Given October 30, 2026",
    image: "/ojt/certificates/best-in-listing.webp",
    // Holding it under the company sign (owner, Dec 3, 2026); a square "-480" crop sits in the frame's corner.
    photo: "/ojt/certificates/best-in-listing-held.webp",
  },
];
