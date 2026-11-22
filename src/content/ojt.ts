// OJT portfolio content. Answers come from the "COMPANY PORTFOLIO CONTENT" questionnaire doc.
import { draft, tbd, type Tbd, type Text } from "./tbd";

// Not rendered: tracked so `npm run check:content` keeps them visible until they're settled.
export const permissions: Record<string, Tbd> = {
  companyName: tbd("Permission to show the company name"),
  logo: tbd("Permission to use the company logo"),
  screenshots: tbd("Permission to show website and system screenshots"),
  ads: tbd("Permission to post the marketing ads publicly"),
  approvedBy: tbd("Who approved, and how (for example, a chat from your supervisor)"),
  consentTel: tbd("Ma'am Tel's consent (ads 2 and 3)"),
  consentBea: tbd("Ma'am Bea's consent (ad 3)"),
  consentMark: tbd("Sir Mark's consent (color-graded photos)"),
};

export const internship = {
  company: tbd("Company name, once permission is confirmed") as Text,
  companyBackground: tbd("What the company does, in a few sentences") as Text,
  department: "IT Department",
  role: "IT/Marketing Associate",
  start: "June 29, 2026",
  end: tbd("OJT end date") as Text,
  hours: "486 hours",
  supervisor: tbd("Supervisor's name and title, only if they agree to be named") as Text,
  responsibilities: [
    draft("Redesigned the UI/UX of company and client websites"),
    draft("Polished and completed redesigns started by other interns"),
    draft("Acted in marketing videos for the virtual office, and wrote the script for one"),
    tbd("Other day-to-day responsibilities"),
  ] as Text[],
  tools: [tbd("Tools and technologies you used (for example Figma, React, Lightroom)")] as Text[],
  skillsDeveloped: [tbd("Skills you developed during the OJT")] as Text[],
};

export type Credit = { role: string; name: Text; github?: Text };

export type WebProject = {
  name: string;
  url: string;
  screenshot: string;
  contribution: Text;
  credits: Credit[];
  before?: Text;
};

export const webProjects: WebProject[] = [
  {
    name: "Dynamic Tree Multimedia Services",
    url: "https://dynamic-tree.alphapremiergroup.com/",
    screenshot: "/ojt/web-dynamic-tree.webp",
    contribution: draft("Overhauled the entire UI/UX design of the website."),
    credits: [],
  },
  {
    name: "Luxe Prime Realty",
    url: "https://luxe-prime.alphapremiergroup.com/",
    screenshot: "/ojt/web-luxe-prime.webp",
    contribution: draft("Overhauled the entire UI/UX design of the website."),
    credits: [],
  },
  {
    name: "Alpha Premier Realty",
    url: "https://realty.alphapremiergroup.com/",
    screenshot: "/ojt/web-alpha-premier-realty.webp",
    contribution: draft(
      "Redesigned and updated the site based on recommendations from the CEO and the IT Department head.",
    ),
    credits: [{ role: "Started the redesign", name: "Kizziah", github: tbd("Kizziah's GitHub username") }],
    before: tbd("Screenshot of the version before your redesign"),
  },
  {
    name: "Swift Clear",
    url: "https://swiftclear.alphapremiergroup.com/",
    screenshot: "/ojt/web-swift-clear.webp",
    contribution: draft(
      "Took the light-mode version, which was hard to read and static, and made it more lively: improved readability, added animations and completed the content.",
    ),
    credits: [{ role: "Started the redesign", name: "Narciso", github: tbd("Narciso's GitHub username") }],
    before: tbd("Screenshot of the version before your polish"),
  },
  {
    name: "Attendance system",
    url: "",
    screenshot: "",
    contribution: tbd("What you did on the attendance system"),
    credits: [],
    before: tbd("Screenshots with names and records blurred or replaced, and no internal links"),
  },
];

export type Ad = { title: string; roles: string[]; video: Text; credits: Credit[] };

const editedBy = (): Credit => ({ role: "Video editing", name: tbd("First name of the co-intern who edited it") });

export const ads: Ad[] = [
  { title: "Trust Fall", roles: ["Actor", "Scriptwriter"], video: tbd("Trust fall ad: video file or YouTube link"), credits: [editedBy()] },
  { title: "Virtual Office Promo", roles: ["Actor"], video: tbd("Promo with Ma'am Tel: video link"), credits: [editedBy()] },
  { title: "Virtual Office Promo II", roles: ["Actor"], video: tbd("Promo with Ma'am Bea and Ma'am Tel: video link"), credits: [editedBy()] },
  { title: "20-Second Reel", roles: ["Actor"], video: tbd("Short reel ad: video link"), credits: [editedBy()] },
];

export const colorGrades: { before: Text; after: Text }[] = [
  { before: tbd("Photo 1, original"), after: tbd("Photo 1, graded") },
  { before: tbd("Photo 2, original"), after: tbd("Photo 2, graded") },
  { before: tbd("Photo 3, original"), after: tbd("Photo 3, graded") },
];
export const colorGradeApp: Text = tbd("App used for color grading");

export const demoReel: Text = tbd("OJT demo reel video (we'll make this with HyperFrames)");

export const reflections: { prompt: string; answer: Text }[] = [
  { prompt: "What I learned", answer: tbd("What did you learn during the OJT?") },
  { prompt: "My biggest challenge", answer: tbd("Your biggest challenge, and how you handled it") },
  { prompt: "What I'm proudest of", answer: tbd("What you're proudest of") },
  { prompt: "Where I'm headed", answer: tbd("How the OJT shaped your career goals") },
];

// Tentative: kept out of the site until confirmed, so no unfinished section ships.
export const tentative = {
  photoshoots: tbd("Photoshoots: can you get copies, and who took them?"),
  systemProposal: tbd("System proposal: include it, and can it be public?"),
  uneditedClips: tbd("Unedited clips: include or drop?"),
};
