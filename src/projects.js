import {
  Sunset,
  Boxes,
  Cpu,
  Gamepad2,
  HandHeart,
  Network,
} from "lucide-react";

export const projects = [
  {
    id: "foundry",
    name: "Foundry",
    Icon: Gamepad2,
    type: "Game marketplace",
    headline: "Game discovery and publishing.",
    summary:
      "Players can filter games by genre, search by studio and open titles from their own library.",
    detail:
      "The storefront reads the public catalog and the player’s library in parallel. A separate workspace lets studios submit releases and assign contributor shares.",
    tools: "React, Next.js, TypeScript, PostgreSQL",
    url: "https://foundry-production-b51a.up.railway.app/",
    alt: "Foundry storefront with featured game, release feed, and game shelf",
  },
  {
    id: "goodneighbor",
    name: "Goodneighbor",
    Icon: HandHeart,
    type: "Community platform",
    headline: "Local donation directory.",
    summary:
      "I organized 44 requested items from four organizations into a searchable directory, with each listing linked to its source.",
    detail:
      "For community posts, I built an offer flow that reserves quantities as people respond. A confirmation counts once, so two people can help with the same request without double-counting the handoff.",
    tools: "JavaScript, Node.js, SQLite",
    alt: "Goodneighbor directory of requested household essentials",
  },
  {
    id: "satforge",
    name: "Satforge",
    Icon: Cpu,
    type: "Data infrastructure",
    headline: "Transaction reporting.",
    summary:
      "I built a dashboard that traces creator fees through currency conversion, mining orders, and allocation records.",
    detail:
      "The interface separates the current state from the history of each step. I split the backend into stages that record their work in PostgreSQL, so a retry can check what already happened. A CSV export lets people examine the underlying records.",
    tools: "Next.js, Node.js, TypeScript, PostgreSQL",
    url: "https://hashfund.tech/",
    alt: "Satforge product page with a mining unit and a three-part navigation sequence",
  },
  {
    id: "arbor",
    name: "Arbor",
    Icon: Network,
    type: "Data visualization",
    headline: "Signature verification.",
    summary:
      "I designed a tree view that shows how a set of 256 one-time keys changes with each signature.",
    detail:
      "The interface gives each key a leaf. A separate verification screen traces a signature back to the tree’s root. I used the same visual language in the overview and the detail view so someone can move between them without learning a second notation.",
    tools: "React, TypeScript, Vite, Express",
    alt: "Arbor overview with a branching diagram of a signature verification path",
    gallery: [
      ["arbor-tree", "One-time key inventory"],
      ["arbor-proof", "Signature verification screen"],
    ],
  },
  {
    id: "equityfi",
    name: "EquityFi",
    Icon: Boxes,
    type: "Financial software",
    headline: "Account dashboard.",
    summary:
      "I designed a dashboard that distinguishes network-wide activity from the state of a person’s holdings and withdrawals.",
    detail:
      "The main design decision was where to show context. The network panel labels the source of its activity, while the account controls display which actions are available. The captured interface shows the product in withdrawals-only mode.",
    tools: "Next.js, TypeScript, Solana",
    url: "https://equityfi.live/",
    alt: "EquityFi dashboard with network activity and a withdrawals-only status",
  },
  {
    id: "horizon",
    name: "Horizon",
    fullName: "Horizon Media Group",
    Icon: Sunset,
    type: "Agency website",
    headline: "Agency portfolio and inquiries.",
    summary:
      "Visitors can swipe through the agency’s work, choose services and set a budget in one project brief.",
    detail:
      "I built a Node.js API that validates each brief and saves it in PostgreSQL before sending an email alert. If delivery fails, the inquiry is still in the team’s private inbox.",
    tools: "JavaScript, Node.js, PostgreSQL",
    alt: "Horizon Media Group homepage with an animated sunset",
    gallery: [
      ["horizon-work", "Horizontal gallery of selected work"],
      ["horizon-inquiry", "Project brief with service and budget options"],
    ],
  },
];
