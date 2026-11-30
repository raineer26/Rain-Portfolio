// OJT portfolio content. Sources: the "COMPANY PORTFOLIO CONTENT" questionnaire doc, and the weekly progress reports
// (weeks 4 to 24, June 29 to November 19, 2026; the OJT started on report week 4). Facts taken from the reports are
// written with draft() so they stay on the review list; nothing here names clients, and coworkers appear only where
// the questionnaire already did (pending their consent, below).
// tbd("note", "sample") = sample text shown until the real fact replaces it. Replace every one before submitting
// (`npm run check:content -- --strict` fails while any remain). Open the site with ?tbd to outline the samples.
import { draft, tbd, type Tbd, type Text } from "./tbd";

// Not rendered: tracked so `npm run check:content` keeps them visible until they're settled.
export const permissions: Record<string, Tbd> = {
  reportPhotos: tbd(
    "The weekly reports' photo pages show coworkers and the office (logo wall, boardroom, shoots). OK to use any of them, and which? Everyone visible has to agree.",
  ),
  supervisorName: tbd("OK to name your site supervisor (the reports list Ms. Jean Ashley S. Chico)?"),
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
  end: "November 19, 2026",
  hours: 486,
  supervisor: tbd("Supervisor's name and title, only if they agree to be named (see permissions.supervisorName)", "Site internship supervisor") as Text,
  // From the weekly reports.
  responsibilities: [
    draft("Designed revision prototypes for the Luxe Prime Realty and Dynamic Tree websites, built them in code and presented them to the company"),
    draft("Merged the sister brands' websites into the main APG site and unified shared features, like the AI chatbot and the header"),
    draft("Audited the website admin console and its user manual, tested ten admin pages and wrote up each bug with a fix"),
    draft("Revised the APG Attendance System's interface across several releases, and resolved merge conflicts for a teammate's feature"),
    draft("Acted in the company's marketing videos, including the lead in \"Trust Fall\", and helped with scripts, voice-overs and edit reviews"),
    draft("Posted property and hiring listings every day, answered client inquiries and set up group chats for new clients"),
    draft("Onboarded new IT interns, wrote handover notes for the next batch and co-led the IT team's daily stand-ups"),
    draft("Office support: company IDs and their registration, an official business card, posters and guest reception"),
  ] as Text[],
  // Named in the weekly reports. Add any editing or grading apps you used (see colorGradeApp).
  tools: ["Figma Make", "React", "TypeScript", "Vite", "Node.js", "Express", "SQLite", "GitHub", "OpenCode", "Claude", "Jira", "HyperFrames", "Google Docs", "Viber"] as Text[],
  // From the weekly reports.
  skillsDeveloped: [
    draft("Taking a redesign from prototype to working code, and presenting it to the people who run the business"),
    draft("Picking up a teammate's unfinished redesign and carrying it to completion"),
    draft("Testing a system the way its users would, and writing each problem up with a fix a developer can act on"),
    draft("Working in a shared codebase: branches, pull requests, merge conflicts and versioned releases"),
    draft("Scoping a system from a real office problem, then building, testing and documenting it"),
    draft("Onboarding newer interns and keeping a team's stand-ups short and useful"),
    draft("Performing on camera, and giving specific notes on video edits and pubmats"),
  ] as Text[],
};

/** The roles held during the OJT. `at` points to where the work appears on the page. */
export type Role = { title: string; summary: Text; at: string; floor: string; icon: "code" | "pen" | "film" | "bug" | "bell" | "chat" };

export const roles: Role[] = [
  {
    title: "Front-end developer",
    summary: draft("Built the Luxe Prime Realty and Dynamic Tree redesigns in code, merged the sister sites into the main one, and shipped attendance system releases."),
    at: "websites",
    floor: "04",
    icon: "code",
  },
  {
    title: "UI/UX designer",
    summary: draft("Redesigned the group's brand websites and the attendance system's screens, prototype first, then code."),
    at: "websites",
    floor: "04",
    icon: "pen",
  },
  {
    title: "Actor, marketing ads",
    summary: draft("The lead in \"Trust Fall\" and in the Virtual Office ads, plus script readings, voice-overs and edit reviews."),
    at: "ads",
    floor: "04",
    icon: "film",
  },
  {
    title: "QA tester",
    summary: draft("Audited the website admin console and its manual across ten admin pages, then re-tested every fix."),
    at: "qa",
    floor: "04",
    icon: "bug",
  },
  {
    title: "Listings and front desk",
    summary: draft("Posted property and hiring listings every day, answered client inquiries, and welcomed guests and applicants."),
    at: "contact",
    floor: "02",
    icon: "bell",
  },
  {
    title: "Design feedback",
    summary: draft("The marketing team's second opinion on video edits, subtitles and pubmats before they went out."),
    at: "feedback",
    floor: "04",
    icon: "chat",
  },
];

/** The 486 hours as six stretches, from the weekly reports. Dates rather than the school's report weeks (the OJT
 *  started on report week 4, which would read oddly as the first page). */
export const timeline: { when: Text; what: Text }[] = [
  { when: "Jun 29 – Jul 11", what: draft("Settled in: daily listings and inquiries, and the first website redesign prototypes") },
  { when: "Jul 13 – Aug 9", what: draft("Built the Luxe Prime Realty and Dynamic Tree redesigns, and shot my first ad") },
  { when: "Aug 10 – Sep 6", what: draft("Presented both redesigns to the company, between class suspensions") },
  { when: "Sep 7 – Oct 11", what: draft("On camera: the lead in \"Trust Fall\" and the Virtual Office ads") },
  { when: "Oct 12 – Nov 1", what: draft("Audited the admin console, onboarded new interns and wrote their handover notes") },
  { when: "Nov 2 – Nov 19", what: draft("Shipped attendance system releases and built two HR systems from scratch") },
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
    contribution: draft(
      "Overhauled the entire UI/UX design of the website: a revision prototype first, then the code, then a formal presentation to the company in August.",
    ),
    credits: [],
  },
  {
    name: "Luxe Prime Realty",
    kind: "Full redesign",
    url: "https://luxe-prime.alphapremiergroup.com/",
    screenshot: "/ojt/web-luxe-prime.webp",
    full: "/ojt/web-luxe-prime-full.webp",
    contribution: draft(
      "Overhauled the entire UI/UX design of the website, built it to match the revised main site, presented it in August and refined it again in November.",
    ),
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
    contribution: draft(
      "Reviewed a teammate's revisions and suggested features, then took over the interface: batches of fixes, a second UI overhaul of the kiosk, admin and live attendance screens, and three releases. Shown here as a mock with sample data, since the real records are private.",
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

/** QA: from the admin console audit and re-test (weekly report, week 19). No internal URLs or data. Confirm each
 *  one was fixed; the list marks them fixed because the report records a re-test of every issue. */
export const qaLog: { issue: Text; where: string; status: "Fixed" | "Verified" }[] = [
  { issue: draft("No way to see the password while typing it"), where: "Sign-in page", status: "Fixed" },
  { issue: draft("Messages showed the wrong time"), where: "Live chat", status: "Fixed" },
  { issue: draft("Logging out and deleting ran with no confirmation"), where: "Admin console", status: "Fixed" },
  { issue: draft("Only a small part of each card was clickable"), where: "Management pages", status: "Fixed" },
  { issue: draft("\"Reply by email\" opened nothing"), where: "Inquiries", status: "Fixed" },
  { issue: draft("Closed inquiries couldn't be archived or deleted"), where: "Inquiries", status: "Verified" },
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
  systemProposal: tbd(
    "System proposal: APG Onboard and APG Certify (built in report week 24 and presented to HR as a proposal). Include them, and can they be public?",
  ),
  moreAds: tbd(
    "The reports also mention the Alpha Premier Realty video (your first shoot), the \"Boy Abunda\" Virtual Office ad and the Presello ad. Which of these are among your four ads, and should any be added?",
  ),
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
  "486 hours inside a real estate and virtual office group: brand websites redesigned and built, an admin console tested, attendance system releases shipped, and the lead in the company's ads.",
);
