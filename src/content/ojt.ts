// OJT portfolio content. Sources: the "COMPANY PORTFOLIO CONTENT" questionnaire doc, and the weekly progress reports
// (weeks 4 to 24, June 29 to November 19, 2026; the OJT started on report week 4). Facts taken from the reports are
// written with draft() so they stay on the review list; nothing here names clients, and coworkers appear only where
// the questionnaire already did (pending their consent, below).
// tbd("note", "sample") = sample text shown until the real fact replaces it. Replace every one before submitting
// (`npm run check:content -- --strict` fails while any remain). Open the site with ?tbd to outline the samples.
import { draft, tbd, type Tbd, type Text } from "./tbd";

// Not rendered: tracked so `npm run check:content` keeps them visible until they're settled.
// Settled (Dec 1, 2026): the team approved showing the company name, logo, website and system screenshots, the ads
// (with the coworkers who act in them), the company ID and the office portrait. The photo pages of the weekly reports
// are not used on the site, so they need no one's consent.
// Settled (Dec 3, 2026): the supervisor, Ms. Jean Ashley S. Chico, may be named; she signs the permission letter.
export const permissions: Record<string, Tbd> = {};

/** Company ID, with the QR code and signature blurred (made from Downloads/rosado id.png). */
export const idCard = {
  image: "/ojt/id-card.webp",
  width: 638,
  height: 1004,
  alt: "Raineer Rosado's company ID: IT/Marketing Associate, Alpha Premier Group of Companies, employee number APG-2026-108",
};

export const internship = {
  company: "Alpha Premier Group" as Text,
  // From the owner (Dec 1, 2026) and the company's own website, alphapremiergroup.com (its Enterprises page).
  companyBackground:
    "Alpha Premier Group of Companies is a Philippine holding group based in Ortigas Center, Pasig City: the mother company of eight enterprises. They are Alpha Premier Realty, Luxe Prime Realty, Swift Clear Sanitation, Dynamic Tree Multimedia, Alta Venture Outsource, Alpha Premier Construction, 88 Prime Trading and the Virtual Office. I was placed under Alpha Premier Realty, the group's property brokerage, in the IT Department that builds and looks after the websites and internal systems the enterprises share." as Text,
  department: "IT Department",
  role: "IT/Marketing Associate",
  start: "June 29, 2026",
  end: "November 19, 2026",
  hours: 486,
  supervisor: "Ms. Jean Ashley S. Chico, HR Officer" as Text,
  // From the weekly reports.
  responsibilities: [
    draft("Designed revision prototypes for the Luxe Prime Realty and Dynamic Tree websites, built them in code and formally presented them"),
    draft("Merged the sister brands' websites into the main APG site and unified shared features, like the AI chatbot and the header"),
    draft("Audited the website admin console and its user manual, tested ten admin pages and wrote up each bug with a fix"),
    draft("Revised the APG Attendance System's interface across three releases, and resolved merge conflicts for a teammate's feature"),
    draft("Acted in the company's marketing videos, including the lead in \"Trust Fall\", and helped with scripts, voice-overs and edit reviews"),
    draft("Found and posted property and hiring listings daily, securing the most listings in October (Best in Listing award), answered client inquiries and set up group chats for new clients"),
    draft("Onboarded two new IT interns, documented the interns' duties for the weeks ahead and co-led the IT team's daily stand-ups"),
    draft("Office support: company IDs and their registration, an official business card, a poster and guest reception"),
  ] as Text[],
  // Named in the weekly reports.
  tools: ["Figma Make", "React", "TypeScript", "Vite", "Node.js", "Express", "SQLite", "GitHub", "OpenCode", "Claude", "Jira", "HyperFrames", "Google Docs", "Viber"] as Text[],
  // From the weekly reports.
  skillsDeveloped: [
    draft("Taking a redesign from prototype to working code, and presenting it to the people who run the business"),
    draft("Picking up a teammate's unfinished redesign and carrying it to completion"),
    draft("Testing a system the way its users would, and writing each problem up with a fix a developer can act on"),
    draft("Working in a shared codebase: branches, pull requests, merge conflicts and versioned releases"),
    draft("Scoping a system from a real office problem, then building, testing and documenting it"),
    draft("Onboarding newer interns and helping run a team's daily stand-ups"),
    draft("Performing on camera, and giving feedback on video edits and pubmats"),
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
    summary: draft("Redesigned the group's brand websites, prototype first, then code, and revised the attendance system's screens."),
    at: "websites",
    floor: "04",
    icon: "pen",
  },
  {
    title: "Actor, marketing ads",
    summary: draft("The lead in \"Trust Fall\" and one of the leads in the Virtual Office ads, plus script readings, voice-overs and edit reviews."),
    at: "ads",
    floor: "04",
    icon: "film",
  },
  {
    title: "QA tester",
    summary: draft("Audited the website admin console and its manual across ten admin pages, then re-tested the affected pages."),
    at: "qa",
    floor: "04",
    icon: "bug",
  },
  {
    title: "Listings and front desk",
    // Best in Listing, October 2026: the most listings secured that month (owner, Dec 3, 2026).
    summary: draft("Found and posted high-quality property listings daily (named Best in Listing for October), answered client inquiries, and welcomed guests and applicants."),
    at: "contact",
    floor: "02",
    icon: "bell",
  },
  {
    title: "Design feedback",
    summary: draft("A second opinion on the team's video edits and pubmats before they went out, and a pass on one ad's subtitles."),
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
  { when: "Sep 7 – Oct 11", what: draft("On camera: the lead in \"Trust Fall\" and one of the leads in a Virtual Office ad") },
  { when: "Oct 12 – Nov 1", what: draft("Audited the admin console, documented the interns' duties and onboarded two new interns") },
  { when: "Nov 2 – Nov 19", what: draft("Shipped attendance system releases and built two HR systems from scratch") },
];

export type Credit = { role: string; name: Text; github?: Text };

export type WebProject = {
  name: string;
  type: "Website" | "System";
  kind: string;
  /** The live site (websites only). */
  url: string;
  screenshot: string;
  /** Tall full-page capture that scrolls inside the monitor. */
  full?: string;
  /** One short line for the grid card. */
  summary: Text;
  contribution: Text;
  /** More screens for the spotlight (systems). Every one uses made-up demo data. */
  gallery?: { src: string; alt: string }[];
  /** The system's ad and tutorial (YouTube or Instagram links). */
  video?: Text;
  tutorial?: Text;
  /** Public source code. */
  repo?: string;
  credits: Credit[];
};

export const webProjects: WebProject[] = [
  {
    name: "Dynamic Tree Multimedia Services",
    type: "Website",
    kind: "Full redesign",
    summary: draft("Redesigned end to end: a prototype, then the code, then a presentation to the company."),
    url: "https://dynamic-tree.alphapremiergroup.com/",
    screenshot: "/ojt/web-dynamic-tree.webp",
    full: "/ojt/web-dynamic-tree-full.webp",
    contribution: draft(
      "Overhauled the entire UI/UX design of the website: a revision prototype first, then the code, then a formal presentation in August.",
    ),
    credits: [],
  },
  {
    name: "Luxe Prime Realty",
    type: "Website",
    kind: "Full redesign",
    summary: draft("Redesigned and rebuilt to match the revised main site, then refined in November."),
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
    type: "Website",
    kind: "Redesign, co-designed",
    summary: draft("Redesigned on the recommendations of the CEO and the IT Department head."),
    url: "https://realty.alphapremiergroup.com/",
    screenshot: "/ojt/web-alpha-premier-realty.webp",
    full: "/ojt/web-alpha-premier-realty-full.webp",
    contribution: draft(
      "Redesigned and updated the site based on recommendations from the CEO and the IT Department head.",
    ),
    credits: [{ role: "Started the redesign", name: "Kizziah Ishi C. De Guerto", github: "ishixxvi" }],
  },
  {
    name: "Swift Clear",
    type: "Website",
    kind: "Polish and completion",
    summary: draft("Made a hard-to-read light-mode site readable and lively, and finished its content."),
    url: "https://swiftclear.alphapremiergroup.com/",
    screenshot: "/ojt/web-swift-clear.webp",
    full: "/ojt/web-swift-clear-full.webp",
    contribution: draft(
      "Took the light-mode version, which was hard to read and static, and made it more lively: improved readability, added animations and completed the content.",
    ),
    credits: [{ role: "Started the redesign", name: "Narciso Jose B. Lontoc", github: "shishoop" }],
  },
  {
    name: "APG Onboard",
    type: "System",
    kind: "HR system, built from scratch",
    url: "",
    screenshot: "/ojt/systems/onboard-interns.webp",
    summary: draft("HR's intern records in one place: requirements, OJT hours and private phone links."),
    contribution: draft(
      "Designed and built HR's intern onboarding system from scratch, to replace a Google Sheet and Drive folders. Each intern has one record: profile, the five requirements (scanned and physical copies tracked separately), OJT hours with pace and an estimated end date, the APG ID card and a full history. Interns send their details and scans from their phone through a private link or QR code, and a Needs attention strip shows who owes papers or is falling behind.",
    ),
    gallery: [
      { src: "/ojt/systems/onboard-interns.webp", alt: "APG Onboard: the Interns list with Needs attention" },
      { src: "/ojt/systems/onboard-record.webp", alt: "APG Onboard: an intern's record with the ID card and five requirements" },
      { src: "/ojt/systems/onboard-ojt.webp", alt: "APG Onboard: OJT hours, pace and the estimated end date" },
      { src: "/ojt/systems/onboard-phone.webp", alt: "APG Onboard: the intern's private link on a phone" },
    ],
    video: "https://youtu.be/92eKgeV8m_4",
    tutorial: "https://youtu.be/5cayamsBqFM",
    repo: "https://github.com/raineer26/apg-onboarding-system",
    credits: [{ role: "Feedback", name: "Fellow IT interns" }],
  },
  {
    name: "APG Certify",
    type: "System",
    kind: "HR system, built from scratch",
    url: "",
    screenshot: "/ojt/systems/certify-editor.webp",
    summary: draft("Certificates from APG's own designs, filled in from each intern's record."),
    contribution: draft(
      "Designed and built the certificate maker that pairs with Onboard under one HR sign-in. I rebuilt APG's Canva certificate design and made five designs in all; names, school, course, dates and hours fill in from the intern's record, and certificates are issued one at a time or as a whole batch, then filed back on the record.",
    ),
    gallery: [
      { src: "/ojt/systems/certify-editor.webp", alt: "APG Certify: a Certificate of Completion in the editor" },
      { src: "/ojt/systems/certify-home.webp", alt: "APG Certify: the certificate designs and the certificates made" },
    ],
    video: "https://youtu.be/hNzw-G0w7BQ",
    tutorial: "https://youtu.be/6b7tWO77ExQ",
    repo: "https://github.com/raineer26/apg-onboarding-system",
    credits: [{ role: "Feedback", name: "Fellow IT interns" }],
  },
  {
    name: "Alpha Premier Attendance",
    type: "System",
    kind: "UI/UX overhaul",
    url: "",
    screenshot: "/ojt/systems/attendance-scan.webp",
    summary: draft("The RFID attendance kiosk: a second UI overhaul and three releases."),
    contribution: draft(
      "Reviewed a teammate's revisions and suggested features, then revised the interface: batches of fixes, a second UI overhaul of the kiosk, admin and live attendance screens, and three releases.",
    ),
    gallery: [
      { src: "/ojt/systems/attendance-scan.webp", alt: "Alpha Premier Attendance: a time-in recorded at the kiosk" },
      { src: "/ojt/systems/attendance-kiosk.webp", alt: "Alpha Premier Attendance: the kiosk waiting for a card" },
      { src: "/ojt/systems/attendance-live.webp", alt: "Alpha Premier Attendance: today's timing on the live viewer" },
      { src: "/ojt/systems/attendance-admin.webp", alt: "Alpha Premier Attendance: managing attendance" },
      { src: "/ojt/systems/attendance-payroll.webp", alt: "Alpha Premier Attendance: payroll" },
    ],
    video: "https://youtu.be/VcdWyzuqGWs",
    repo: "https://github.com/Deign86/alpha-premier-attendance",
    credits: [{ role: "Original system", name: "Deign Grey O. Lazaro", github: "Deign86" }],
  },
];

export type Ad = {
  title: string;
  roles: string[];
  logline: Text;
  runtime: Text;
  cast: Text;
  video: Text;
  /** A still from the video (9:16 WebP in public/ojt/ads), shown on the poster card and behind the play button. */
  thumb?: string;
  /** Which part of the still the 4:5 poster card keeps (CSS object-position), when the middle isn't the best crop. */
  thumbAt?: string;
  /** For an ad that hasn't aired yet: when it does. Until the video link is in, the poster and the screen say
   *  "Coming soon" with this date instead of a runtime. */
  premieres?: { day: string; date: string };
  credits: Credit[];
};

// The co-intern who edited the ads (named by the owner, Dec 1, 2026).
// The ads play from the company's Instagram posts: copies on YouTube were blocked by music claims.
const editedBy = (): Credit => ({ role: "Edited by", name: "Lorraine Isabel B. Cabigon" });
// The rest of the crew is credited as a team (owner, Dec 3, 2026).
const team = (): Credit => ({ role: "Produced by", name: "the APG marketing team" });

export const ads: Ad[] = [
  {
    title: "Trust Fall",
    roles: ["Actor", "Scriptwriter"],
    logline: draft("One trust fall, and an office team that always catches you."),
    runtime: "1:03",
    cast: "With the APG team",
    video: "https://www.instagram.com/reel/Dfl0aSOzEFM/",
    // Stills taken from the edited videos (the moment of the trust fall; "Is it legal? Yes!"; the duo pose).
    thumb: "/ojt/ads/trust-fall.webp",
    thumbAt: "50% 100%",
    credits: [team(), editedBy()],
  },
  {
    title: "Virtual Office",
    roles: ["Actor"],
    logline: draft("A business address and a front desk, without the rent."),
    runtime: "1:51",
    cast: "With Ma'am Tel",
    video: "https://www.instagram.com/reel/DeIyjDyTEyV/",
    thumb: "/ojt/ads/virtual-office.webp",
    credits: [team(), editedBy()],
  },
  {
    title: "Virtual Office II",
    roles: ["Actor"],
    // Shot, still being edited; the company posts it on Monday, Dec 7, 2026 (owner, Dec 3). Add the link and runtime
    // then, and remove `premieres`.
    logline: draft("The next virtual office promo, shot and now in the edit."),
    runtime: tbd("Length"),
    cast: "With Ma'am Bea and Ma'am Tel",
    video: tbd("Promo with Ma'am Bea and Ma'am Tel: video link (posts Monday, Dec 7)"),
    premieres: { day: "Monday", date: "Dec 7" },
    credits: [team(), editedBy()],
  },
  {
    title: "The 20-Second Reel",
    roles: ["Actor"],
    logline: draft("Twenty seconds, one message: your business, professionally addressed."),
    runtime: "0:20",
    // Credited as "Sir Lord" with his OK (owner, Dec 3, 2026).
    cast: "With Sir Lord",
    video: "https://www.instagram.com/reel/DfrGUfjBiM2/",
    thumb: "/ojt/ads/twenty-second-reel.webp",
    thumbAt: "50% 0%",
    credits: [team(), editedBy()],
  },
];

/** QA: from the admin console audit and re-test (weekly report, week 19). No internal URLs or data. The owner
 *  confirmed (Dec 1, 2026) that the team fixed these, so the labels stand. */
export const qaLog: { issue: Text; where: string; status: "Fixed" | "Verified" }[] = [
  { issue: draft("No way to see the password while typing it"), where: "Sign-in page", status: "Fixed" },
  { issue: draft("Message times displayed incorrectly"), where: "Live chat", status: "Fixed" },
  { issue: draft("Logging out and deleting ran with no confirmation"), where: "Admin console", status: "Fixed" },
  { issue: draft("Only a small part of each card was clickable"), where: "Management pages", status: "Fixed" },
  { issue: draft("\"Reply by email\" opened nothing"), where: "Inquiries", status: "Fixed" },
  { issue: draft("Closed inquiries couldn't be archived or deleted"), where: "Inquiries", status: "Verified" },
];

/** Design feedback given to the team on pubmats and video edits. The weekly reports record the reviews (three rounds
 *  on the "Trust Fall" edit, the Presello clips, a co-intern's pubmats) but not the words, so these are written on the
 *  owner's instruction (Dec 1, 2026) about what the notes were mostly on: colour grading, sound effects and their
 *  timing, typography, background music and the overall look. */
export const feedbackNotes: { kind: "Pubmat" | "Video"; note: Text }[] = [
  { kind: "Video", note: draft("The grade runs a little cool. Warm it up so skin tones look natural and the office feels inviting.") },
  { kind: "Video", note: draft("The whoosh lands a beat after the cut. Move the sound effect onto the cut so the two arrive together.") },
  { kind: "Pubmat", note: draft("Too many typefaces. Keep it to two, and make the headline the biggest thing on the page.") },
  { kind: "Video", note: draft("The music is fighting the voice. Bring it down under the lines and let it rise again between them.") },
  { kind: "Video", note: draft("Hold the on-screen text a little longer. It leaves before a viewer can finish reading it.") },
];

/** The OJT demo reel. Until the video exists, the screen shows a title card. */
export const demoReel = {
  video: tbd("OJT demo reel video (we'll make this with HyperFrames)") as Text,
  title: "OJT Highlights",
  runtime: tbd("Reel length", "1:00") as Text,
};

export const reflections: { prompt: string; answer: Text }[] = [
  {
    prompt: "What I learned",
    // The reflections are the owner's own answers (Dec 3, 2026), tidied but kept in their words.
    answer:
      "I got better at using different tools to make what I had in mind, and what our supervisors asked of me. I also learned to communicate more: there are a lot of people in the office, and working together and joining meetings came with almost every task.",
  },
  {
    prompt: "My biggest challenge",
    answer:
      "Talking with people I had only just met. I'm an introvert, so socializing could tire me out, but over time we grew close and became like a family at work. Deadlines were the other one: our supervisors weren't strict about them, but I set my own, because I wanted every system, website and task given to me to turn out the way they needed.",
  },
  {
    prompt: "What I'm proudest of",
    answer:
      "Getting past my fear of socializing, and picking up new skills. I was an IT/Marketing intern, so besides IT work I did office and marketing tasks, and I acted in five or six marketing video shoots (some aren't posted yet). Acting was new to me and I enjoyed it; it showed me I can do this too. I'm also proud of the friends I made, of the four websites I redesigned that the company uses live, and of the two systems I proposed for its daily work. And even as an IT intern, I was named Best in Listing for October: I looked for high-quality property listings, and secured the most listings of anyone in the office that month.",
  },
  {
    prompt: "Where I'm headed",
    answer:
      "It made me think about what I really want to do. I don't have a clear picture of my career yet, but the internship showed me I can take more than one path, and that I still enjoy what I did before it: designing websites and illustrating, and now acting in front of the camera too.",
  },
];

// Tentative: kept out of the site until confirmed, so no unfinished section ships.
export const tentative = {
  // Dropped (owner, Dec 3, 2026): no copies of the photoshoots, and no unedited clips.
  photoshoots: null,
  // Settled (Dec 1, 2026): APG Onboard and APG Certify are on the site with their videos, and the four ads above are
  // the ones the owner chose.
  uneditedClips: null,
};

// Footer line (permission confirmed by the team, Dec 1, 2026).
export const permissionNotice: Text = "Company names, websites and marketing materials appear with permission from Alpha Premier Group.";

// External resources, credited in the footer (Privacy & Ethics criterion).
export const credits = [
  "Typefaces: Bricolage Grotesque, Instrument Serif, Geist and Geist Mono (SIL Open Font License), self-hosted via Fontsource",
  "Built with React, Vite, Tailwind CSS, Framer Motion, Lenis and Radix UI. Icons: Lucide (ISC License)",
  "Liquid-glass buttons: quickLiquid by Amarnath (MIT License)",
];

// The calling card is text and logo only (owner, Dec 3, 2026): no photo.

/** Floor 01 portrait: a mirror shot in the office, cropped to leave out the company sign and unit number. Approved by the team (Dec 1, 2026). */
export const portraitPhoto = "/ojt/portrait.webp";

export const heroLede: Text = draft(
  "486 hours inside a real estate and virtual office group: brand websites redesigned and built, an admin console tested, attendance system releases shipped, and lead roles in the company's ads.",
);

/**
 * The internship in photos (owner, Dec 3, 2026), on the experience floor, grouped by theme. Each photo is
 * `/ojt/journey/<file>.webp` (up to 1800px, metadata stripped) with a "-720" copy for the small sizes.
 * The coworkers in them said yes. Left out: a photo with a readable cheque. One shows the office unit number, blurred.
 * No captions on the page (owner, Dec 3, 2026): `alt` is for screen readers only, written from what each photo shows.
 */
export type JourneyPhoto = { file: string; alt: string; portrait?: boolean };
/** `short` names the theme where the full title doesn't fit (phones and tablets). */
export type JourneyTheme = { id: string; title: string; short: string; blurb: string; photos: JourneyPhoto[] };

export const journey: JourneyTheme[] = [
  {
    id: "shoots",
    title: "Behind the camera",
    short: "Shoots",
    blurb: draft("Acting in and helping on the company's ad shoots."),
    photos: [
      { file: "shoots-01", alt: draft("A lounge scene for a company ad, between takes."), portrait: true },
      { file: "shoots-02", alt: draft("The crew lighting and filming in the lounge.") },
      { file: "shoots-03", alt: draft("On the lounge set, under the softbox.") },
      { file: "shoots-04", alt: draft("A reception scene in front of the company sign.") },
      // The unit number on the wall behind is blurred (owner, Dec 3, 2026).
      { file: "shoots-05", alt: draft("Going over my lines before a take.") },
      { file: "shoots-06", alt: draft("Filming a boardroom scene through the glass.") },
      { file: "shoots-07", alt: draft("In frame: a boardroom scene on the camera's screen."), portrait: true },
      { file: "shoots-08", alt: draft("Under the lights for a scene in the office.") },
      { file: "shoots-09", alt: draft("Blocking a scene for a promo ad shoot, November 10.") },
      { file: "shoots-10", alt: draft("Setting up a room for a shoot, ladder and all.") },
    ],
  },
  {
    id: "desk",
    title: "At my desk",
    short: "Desk",
    blurb: draft("Design, code, printouts and the front desk."),
    photos: [
      { file: "desk-01", alt: draft("Going over designs at the intern desks.") },
      { file: "desk-02", alt: draft("Cutting printouts while covering the front desk.") },
      { file: "desk-03", alt: draft("At the front desk.") },
      { file: "desk-04", alt: draft("Getting the front desk ready.") },
      { file: "desk-05", alt: draft("Working on a design at my desk.") },
      { file: "desk-06", alt: draft("Editing at my workstation.") },
      { file: "desk-07", alt: draft("Taking notes at my desk.") },
      { file: "desk-08", alt: draft("Writing code at my workstation.") },
      { file: "desk-09", alt: draft("Checking a website on my laptop.") },
      { file: "desk-10", alt: draft("Cutting printed materials with a fellow intern.") },
    ],
  },
  {
    id: "meetings",
    title: "Meetings and read-throughs",
    short: "Meetings",
    blurb: draft("Team meetings, presentations and script read-throughs in the boardroom."),
    photos: [
      { file: "meetings-01", alt: draft("A team meeting in the boardroom.") },
      { file: "meetings-02", alt: draft("Showing work on the boardroom screen."), portrait: true },
      { file: "meetings-03", alt: draft("A presentation in the boardroom.") },
      { file: "meetings-04", alt: draft("Reading through a script before a video shoot.") },
    ],
  },
  {
    id: "fixing",
    title: "Fixing things",
    short: "Fixing",
    blurb: draft("The IT side: printers and laptops."),
    photos: [
      { file: "fixing-01", alt: draft("Fixing the office printer.") },
      { file: "fixing-02", alt: draft("Opening up a laptop to repair it.") },
    ],
  },
  {
    id: "milestones",
    title: "Milestones",
    short: "Milestones",
    blurb: draft("An award, a birthday and the Halloween party."),
    photos: [
      { file: "milestones-01", alt: draft("Best in Listing for October, under the company sign.") },
      { file: "milestones-02", alt: draft("A shared birthday cake with Sir Deign.") },
      { file: "milestones-03", alt: draft("A group selfie at the Halloween party, October 29.") },
      { file: "milestones-04", alt: draft("In costume at the Halloween party.") },
      { file: "milestones-05", alt: draft("Everyone together at the Halloween party.") },
    ],
  },
];
