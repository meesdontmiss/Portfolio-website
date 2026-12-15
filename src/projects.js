import {
  AudioLines,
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
    headline: "A game store built around the shelf.",
    summary:
      "I designed a storefront where players can browse covers, search by studio, and open a game without losing their place.",
    detail:
      "A release appears in the featured carousel, the release feed, and the shelf. I connected those views to one catalog and kept the player’s library separate, so the same title can offer a different next step depending on ownership.",
    tools: "React, Next.js, TypeScript, PostgreSQL",
    url: "https://foundry-production-b51a.up.railway.app/",
    alt: "Foundry storefront with featured game, release feed, and game shelf",
  },
  {
    id: "goodneighbor",
    name: "Goodneighbor",
    Icon: HandHeart,
    type: "Community platform",
    headline: "From a wish list to a handoff.",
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
    headline: "A ledger for a multi-step process.",
    summary:
      "I built a dashboard that traces creator fees through currency conversion, mining orders, and allocation records.",
    detail:
      "The interface separates the current state from the history of each step. I split the backend into stages that record their work in PostgreSQL, so a retry can check what already happened. A CSV export lets people examine the underlying records.",
    tools: "Next.js, Node.js, TypeScript, PostgreSQL",
    url: "https://hashfund.tech/",
    alt: "Satforge product page with a mining unit and a three-part navigation sequence",
  },
  {
    id: "soundlab",
    name: "SoundLab",
    Icon: AudioLines,
    type: "Audio software",
    headline: "One sound, from first note to export.",
    summary:
      "I built a browser workstation where musicians can play a patch, adjust its parameters, and compare variations.",
    detail:
      "Live playback and offline WAV rendering share one sound definition. Try the FM Bell Keys patch below. Change brightness and play the same note again to hear the difference.",
    tools: "JavaScript, Node.js, Web Audio, MIDI",
    alt: "SoundLab workstation with waveform, patch controls, variations, and keyboard",
  },
  {
    id: "arbor",
    name: "Arbor",
    Icon: Network,
    type: "Data visualization",
    headline: "Making a signing key visible.",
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
    headline: "Separating network activity from account status.",
    summary:
      "I designed a dashboard that distinguishes network-wide activity from the state of a person’s holdings and withdrawals.",
    detail:
      "The main design decision was where to show context. The network panel labels the source of its activity, while the account controls display which actions are available. The captured interface shows the product in withdrawals-only mode.",
    tools: "Next.js, TypeScript, Solana",
    url: "https://equityfi.live/",
    alt: "EquityFi dashboard with network activity and a withdrawals-only status",
  },
];
