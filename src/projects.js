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
    type: "Indie game store",
    headline: "A storefront for indie studios.",
    summary:
      "Foundry lets players try free games in their browser and save them to a personal library. Studios submit games for review and set revenue shares for their team.",
    detail:
      "I built the publishing workflow so a studio can prepare a store page, design collectible case artwork and track its submission. Games stay private until approval.",
    tools: "React, Next.js, TypeScript, PostgreSQL",
    url: "https://foundry-production-b51a.up.railway.app/",
    alt: "Foundry storefront with featured game, release feed, and game shelf",
  },
  {
    id: "goodneighbor",
    name: "Goodneighbor",
    Icon: HandHeart,
    type: "Donation directory",
    headline: "Where to donate everyday essentials.",
    summary:
      "Goodneighbor helps donors find organizations that need items like towels or diapers. Each listing links to the organization’s own wish list and delivery instructions.",
    detail:
      "I combined four organizations’ wish lists into one searchable catalog. Neighbors can also post their own requests, split a donation across several people and arrange handoffs privately.",
    tools: "JavaScript, Node.js, SQLite",
    alt: "Goodneighbor directory of requested household essentials",
  },
  {
    id: "satforge",
    name: "Satforge",
    Icon: Cpu,
    type: "Bitcoin mining",
    headline: "Mining funded by creator fees.",
    summary:
      "Satforge uses a token creator’s Pump.fun fees as the budget for renting Bitcoin mining power. The goal is to share any net proceeds with eligible holders as xBTC on Solana.",
    detail:
      "I built a public ledger so holders can follow the money from fee collection through mining orders. They can compare the cost of renting equipment with the Bitcoin credited by the mining pool.",
    tools: "Next.js, Node.js, TypeScript, PostgreSQL",
    url: "https://hashfund.tech/",
    alt: "Satforge product page with a mining unit and a three-part navigation sequence",
  },
  {
    id: "arbor",
    name: "Arbor",
    Icon: Network,
    type: "Token launchpad",
    headline: "Who signed this token launch?",
    summary:
      "Arbor lets creators sign the details of a Pump.fun token launch. Anyone can check in their browser that the token’s address, name, ticker and image match what the creator signed.",
    detail:
      "I visualized 256 one-time signing keys as leaves on a tree. Creators can see which keys they’ve used, and visitors can trace a signature back to the creator’s public identity.",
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
    type: "Solana staking",
    headline: "How staking rewards are split.",
    summary:
      "EquityFi lets EQT holders track staked tokens and withdrawal requests. Its calculator shows how much of a funded SPYon reward pool each person would receive based on their stake.",
    detail:
      "EquityFi holds deposited tokens. Rewards depend on pool funding and can be zero. I kept the account ledger separate from the public Solana feed so network activity can’t be mistaken for customer payouts. The screenshot shows new deposits closed.",
    tools: "Next.js, TypeScript, Solana",
    url: "https://equityfi.live/",
    alt: "EquityFi dashboard with network activity and a withdrawals-only status",
  },
  {
    id: "horizon",
    name: "Horizon",
    fullName: "Horizon Media Group",
    Icon: Sunset,
    type: "Marketing agency",
    headline: "From campaign gallery to client brief.",
    summary:
      "Horizon Media Group showcases branding, film and web projects. Prospective clients can browse campaigns, select services and send the agency a brief with their goals and budget.",
    detail:
      "I built a gallery that scrolls sideways on desktop and supports swipes on mobile. The inquiry form saves each brief to the team’s private inbox before sending an email alert, so a missed email doesn’t lose the request.",
    tools: "JavaScript, Node.js, PostgreSQL",
    alt: "Horizon Media Group homepage with an animated sunset",
    gallery: [
      ["horizon-work", "Horizontal gallery of selected work"],
      ["horizon-inquiry", "Project brief with service and budget options"],
    ],
  },
];
