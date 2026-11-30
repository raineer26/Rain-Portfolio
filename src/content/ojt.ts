// OJT portfolio content. Answers come from the "COMPANY PORTFOLIO CONTENT" questionnaire doc.
// tbd("note", "sample") = sample text shown until the real fact replaces it. Replace every one before submitting
// (`npm run check:content -- --strict` fails while any remain). Open the site with ?tbd to outline the samples.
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
  idCard: tbd("OK to show your company ID? It carries the company logo (QR code and signature are already blurred)"),
  portrait: tbd("OK to show the floor 01 portrait? It was taken inside the office (cropped so the company sign and unit number don't show)"),
};

/** Company ID, with the QR code and signature blurred (made from Downloads/rosado id.png). */
export const idCard = {
  image: "/ojt/id-card.webp",
  width: 638,
  height: 1004,
  alt: "Raineer Rosado's company ID: IT/Marketing Associate, Alpha Premier Group of Companies, employee number APG-2026-108",
};

export const internship = {
  company: tbd("Company name, once permission is confirmed", "Alpha Premier Group") as Text,
  companyBackground: tbd(
    "What the company does, in a few sentences",
    "A group of companies in real estate, virtual offices and business services. Its brands include Luxe Prime Realty, Alpha Premier Realty, Dynamic Tree Multimedia Services and Swift Clear, and its IT Department builds and maintains the websites and internal systems for all of them.",
  ) as Text,
  department: "IT Department",
  role: "IT/Marketing Associate",
  start: "June 29, 2026",
  end: tbd("OJT end date", "September 23, 2026") as Text,
  hours: 486,
  supervisor: tbd("Supervisor's name and title, only if they agree to be named", "Juan Dela Cruz, IT Department Head") as Text,
  responsibilities: [
    draft("Redesigned the UI/UX of company and client websites, then built the changes in code"),
    draft("Polished and completed redesigns that other interns had started"),
    tbd("Confirm what you tested", "Tested websites and internal systems across phones and desktops, logged bugs and checked the fixes"),
    draft("Acted in marketing videos for the virtual office, and wrote the script for one"),
    tbd("Confirm front desk duties", "Covered the front desk: welcomed walk-in clients, answered inquiries and kept the lobby running"),
    draft("Reviewed pubmats and video edits for the team and suggested improvements"),
  ] as Text[],
  tools: [
    tbd("Tools you used", "Figma"),
    tbd("Tools you used", "VS Code"),
    tbd("Tools you used", "React"),
    tbd("Tools you used", "Tailwind CSS"),
    tbd("Tools you used", "GitHub"),
    tbd("Tools you used", "Canva"),
    tbd("Tools you used", "CapCut"),
    tbd("Tools you used", "Google Workspace"),
  ] as Text[],
  // Drafted from questionnaire answers; refine with the weekly reports.
  skillsDeveloped: [
    draft("Redesigning live websites around feedback from the CEO and the IT Department head"),
    draft("Picking up a teammate's unfinished redesign and carrying it to completion"),
    draft("Improving readability and adding purposeful motion to an existing site"),
    draft("Writing a short ad script and performing it on camera"),
    draft("Giving clear, specific feedback on designs and video edits"),
    tbd("More skills from your weekly reports", "Writing bug reports a developer can act on in one read"),
  ] as Text[],
};

/** The roles held during the OJT. `at` points to where the work appears on the page. */
export type Role = { title: string; summary: Text; at: string; floor: string; icon: "code" | "pen" | "film" | "bug" | "bell" | "chat" };

export const roles: Role[] = [
  {
    title: "Front-end developer",
    summary: draft("Built responsive pages and components for the group's brand websites."),
    at: "websites",
    floor: "04",
    icon: "code",
  },
  {
    title: "UI/UX designer",
    summary: draft("Redesigned four live websites: layout, type, color and motion, reviewed with the CEO and the IT head."),
    at: "websites",
    floor: "04",
    icon: "pen",
  },
  {
    title: "Actor, marketing ads",
    summary: draft("Starred in four ads for the virtual office, and wrote the script for one."),
    at: "ads",
    floor: "04",
    icon: "film",
  },
  {
    title: "QA tester",
    summary: tbd("Confirm what QA covered", "Tested the websites and internal systems on real devices, logged bugs and verified fixes."),
    at: "qa",
    floor: "04",
    icon: "bug",
  },
  {
    title: "Front desk",
    summary: tbd("Confirm front desk duties", "Welcomed clients, answered inquiries and kept the lobby running."),
    at: "contact",
    floor: "02",
    icon: "bell",
  },
  {
    title: "Design feedback",
    summary: draft("The team's go-to second opinion on pubmats and video edits."),
    at: "feedback",
    floor: "04",
    icon: "chat",
  },
];

/** A week-by-week outline of the 486 hours. Replace with the real weeks from your weekly reports. */
export const timeline: { when: Text; what: Text }[] = [
  { when: tbd("Week range", "Week 1"), what: tbd("What happened", "Orientation, front desk and a first QA pass on every brand site") },
  { when: tbd("Week range", "Weeks 2–4"), what: tbd("What happened", "Dynamic Tree redesign, from wireframe to live") },
  { when: tbd("Week range", "Weeks 4–6"), what: tbd("What happened", "Luxe Prime Realty redesign") },
  { when: tbd("Week range", "Weeks 6–8"), what: tbd("What happened", "Picked up and finished the Alpha Premier Realty redesign") },
  { when: tbd("Week range", "Weeks 8–10"), what: tbd("What happened", "Swift Clear polish, and four marketing ads on camera") },
  { when: tbd("Week range", "Weeks 10–12"), what: tbd("What happened", "Attendance system UI and testing, final reviews") },
];

export type Credit = { role: string; name: Text; github?: Text };

export type WebProject = {
  name: string;
  kind: string;
  url: string;
  screenshot: string;
  /** Tall full-page capture that scrolls inside the monitor. */
  full?: string;
  contribution: Text;
  credits: Credit[];
};

export const webProjects: WebProject[] = [
  {
    name: "Dynamic Tree Multimedia Services",
    kind: "Full redesign",
    url: "https://dynamic-tree.alphapremiergroup.com/",
    screenshot: "/ojt/web-dynamic-tree.webp",
    full: "/ojt/web-dynamic-tree-full.webp",
    contribution: draft("Overhauled the entire UI/UX design of the website."),
    credits: [],
  },
  {
    name: "Luxe Prime Realty",
    kind: "Full redesign",
    url: "https://luxe-prime.alphapremiergroup.com/",
    screenshot: "/ojt/web-luxe-prime.webp",
    full: "/ojt/web-luxe-prime-full.webp",
    contribution: draft("Overhauled the entire UI/UX design of the website."),
    credits: [],
  },
  {
    name: "Alpha Premier Realty",
    kind: "Redesign, co-designed",
    url: "https://realty.alphapremiergroup.com/",
    screenshot: "/ojt/web-alpha-premier-realty.webp",
    full: "/ojt/web-alpha-premier-realty-full.webp",
    contribution: draft(
      "Redesigned and updated the site based on recommendations from the CEO and the IT Department head.",
    ),
    credits: [{ role: "Started the redesign", name: "Kizziah", github: tbd("Kizziah's GitHub username") }],
  },
  {
    name: "Swift Clear",
    kind: "Polish and completion",
    url: "https://swiftclear.alphapremiergroup.com/",
    screenshot: "/ojt/web-swift-clear.webp",
    full: "/ojt/web-swift-clear-full.webp",
    contribution: draft(
      "Took the light-mode version, which was hard to read and static, and made it more lively: improved readability, added animations and completed the content.",
    ),
    credits: [{ role: "Started the redesign", name: "Narciso", github: tbd("Narciso's GitHub username") }],
  },
  {
    name: "Attendance system",
    kind: "Internal system",
    url: "",
    screenshot: "",
    contribution: tbd(
      "What you did on the attendance system",
      "Designed the time-in screen and tested the whole flow before rollout. Shown here as a mock with sample data, since the real records are private.",
    ),
    credits: [],
  },
];

export type Ad = {
  title: string;
  roles: string[];
  logline: Text;
  runtime: Text;
  cast: Text;
  video: Text;
  credits: Credit[];
};

const editedBy = (): Credit => ({ role: "Edited by", name: tbd("First name of the co-intern who edited it", "Jamie") });

export const ads: Ad[] = [
  {
    title: "Trust Fall",
    roles: ["Actor", "Scriptwriter"],
    logline: tbd("One line about the ad", "One trust fall, and an office team that always catches you."),
    runtime: tbd("Length", "0:45"),
    cast: tbd("Co-actors (with their consent)", "With the APG team"),
    video: tbd("Trust fall ad: video file or YouTube link"),
    credits: [editedBy()],
  },
  {
    title: "Virtual Office",
    roles: ["Actor"],
    logline: tbd("One line about the ad", "A business address and a front desk, without the rent."),
    runtime: tbd("Length", "1:00"),
    cast: tbd("Co-actors (with their consent)", "With Ma'am Tel"),
    video: tbd("Promo with Ma'am Tel: video link"),
    credits: [editedBy()],
  },
  {
    title: "Virtual Office II",
    roles: ["Actor"],
    logline: tbd("One line about the ad", "Two clients, one address, and a day that runs itself."),
    runtime: tbd("Length", "1:10"),
    cast: tbd("Co-actors (with their consent)", "With Ma'am Bea and Ma'am Tel"),
    video: tbd("Promo with Ma'am Bea and Ma'am Tel: video link"),
    credits: [editedBy()],
  },
  {
    title: "The 20-Second Reel",
    roles: ["Actor"],
    logline: tbd("One line about the ad", "Twenty seconds, one message: your business, professionally addressed."),
    runtime: tbd("Length", "0:20"),
    cast: tbd("Co-actors (with their consent)", "Solo"),
    video: tbd("Short reel ad: video link"),
    credits: [editedBy()],
  },
];

/** QA: bugs found and verified fixed. Sample rows until you list real ones (no internal URLs or data). */
export const qaLog: { issue: Text; where: string; status: "Fixed" | "Verified" }[] = [
  { issue: tbd("A bug you found", "Mobile menu stayed open after tapping a link"), where: "Swift Clear", status: "Fixed" },
  { issue: tbd("A bug you found", "Hero text unreadable on the light background"), where: "Swift Clear", status: "Fixed" },
  { issue: tbd("A bug you found", "Inquiry form accepted an empty email"), where: "Luxe Prime", status: "Fixed" },
  { issue: tbd("A bug you found", "Page wider than the screen at 360 px"), where: "Alpha Premier Realty", status: "Fixed" },
  { issue: tbd("A bug you found", "Hero images too heavy on mobile data"), where: "Dynamic Tree", status: "Verified" },
  { issue: tbd("A bug you found", "Time-in recorded twice on a double tap"), where: "Attendance system", status: "Fixed" },
];

/** Design feedback given to the team on pubmats and video edits. Sample notes until you add real ones. */
export const feedbackNotes: { kind: "Pubmat" | "Video"; note: Text }[] = [
  { kind: "Pubmat", note: tbd("A piece of feedback you gave", "Bigger headline, fewer fonts. Two at most.") },
  { kind: "Video", note: tbd("A piece of feedback you gave", "Cut two seconds from the intro and open on a face.") },
  { kind: "Pubmat", note: tbd("A piece of feedback you gave", "Gold on white is hard to read. Try gold on black.") },
  { kind: "Video", note: tbd("A piece of feedback you gave", "Add captions. Most people watch on mute.") },
  { kind: "Pubmat", note: tbd("A piece of feedback you gave", "Line the logo up with the text edge.") },
];

/** Color grading: pairs of original and graded photos. The sample uses your own portrait. */
export const colorGrades: { before: Text; after: Text; label: string }[] = [
  {
    before: tbd("Sir Mark photo 1, original", "/ojt/sample/grade-before.webp"),
    after: tbd("Sir Mark photo 1, graded", "/ojt/sample/grade-after.webp"),
    label: "Portrait",
  },
];
export const colorGradeApp: Text = tbd("App used for color grading", "Adobe Lightroom");

/** The OJT demo reel. Until the video exists, the screen shows a title card. */
export const demoReel = {
  video: tbd("OJT demo reel video (we'll make this with HyperFrames)") as Text,
  title: "OJT Highlights",
  runtime: tbd("Reel length", "1:00") as Text,
};

export const reflections: { prompt: string; answer: Text }[] = [
  {
    prompt: "What I learned",
    answer: tbd(
      "What did you learn during the OJT?",
      "Design on a live website is a conversation. I learned to take feedback from the CEO and the IT head, turn it into a change by the next review, and explain how each change helps the visitor.",
    ),
  },
  {
    prompt: "My biggest challenge",
    answer: tbd(
      "Your biggest challenge, and how you handled it",
      "Finishing redesigns that other interns had started. I listed what to keep, what to fix and what to finish, checked it with the team, and only then changed anything.",
    ),
  },
  {
    prompt: "What I'm proudest of",
    answer: tbd(
      "What you're proudest of",
      "Four websites I redesigned are live under real brands, and the team kept asking for my opinion before a pubmat or a video went out.",
    ),
  },
  {
    prompt: "Where I'm headed",
    answer: tbd(
      "How the OJT shaped your career goals",
      "Toward UI/UX and front-end work where I design something and build it myself. The OJT showed me I enjoy the whole path: the sketch, the code, the testing and even the camera.",
    ),
  },
];

// Tentative: kept out of the site until confirmed, so no unfinished section ships.
export const tentative = {
  photoshoots: tbd("Photoshoots: can you get copies, and who took them?"),
  systemProposal: tbd("System proposal: include it, and can it be public?"),
  uneditedClips: tbd("Unedited clips: include or drop?"),
};

// Footer line; becomes plain text once permission is confirmed.
export const permissionNotice: Text = tbd(
  "Permission line naming who approved",
  "Company names, websites and marketing materials appear with permission from Alpha Premier Group.",
);

// External resources, credited in the footer (Privacy & Ethics criterion).
export const credits = [
  "Typefaces: Bricolage Grotesque, Instrument Serif, Geist and Geist Mono (SIL Open Font License), self-hosted via Fontsource",
  "Built with React, Vite, Tailwind CSS, Framer Motion, Lenis and Radix UI. Icons: Lucide (ISC License)",
  "Liquid-glass buttons: quickLiquid by Amarnath (MIT License)",
];

export const callingCardPhoto = "/ojt/photo-card.webp";

/** Floor 01 portrait: a mirror shot in the office, cropped to leave out the company sign and unit number (see permissions.portrait).
 *  Kept out of git until the company says it can be shown. */
export const portraitPhoto = "/ojt/portrait.webp";

export const heroLede: Text = draft(
  "486 hours inside a real estate and virtual office group: four websites redesigned, systems tested, four marketing ads on camera, and a few shifts at the front desk.",
);
