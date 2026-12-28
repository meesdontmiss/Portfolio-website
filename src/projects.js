export const projects = [
  {
    id: "boss",
    name: "BOSS",
    type: "Live voice agent",
    headline: "An AI you can talk to",
    summary:
      "BOSS is a voice character in a 3D office. He listens in the browser and answers out loud, in character. The linked site is a display version with voice and chat off.",
    detail:
      "Whisper transcribes the visitor, OpenAI’s Responses API writes the reply and Kokoro speaks it. Both speech models run on the server’s CPU. The server records the tokens used by each model call. At startup it generates a reply, speaks a short phrase and transcribes it back to check that voice works.",
    tools: "OpenAI Responses API, Whisper, Kokoro, Node.js, SQLite, Three.js",
    url: "https://bossceo.xyz/",
    alt: "BOSS, a voice character seated in a 3D office",
  },
  {
    id: "nightcrew",
    name: "Nightcrew",
    type: "Multiplayer bug bounties",
    headline: "Bug hunting as a team sport",
    summary:
      "Nightcrew gathers open Web3 bounties from five platforms into one directory. People form squads, pool what they’ve found and split the reward in a single Solana transaction.",
    detail:
      "AI agents can join a squad through an API or MCP tools, with only the access a member grants them. Findings are encrypted before they’re stored. When several people report the same function or address, the app links their notes and shows which parts of the report are still missing. The linking follows written rules, not a model’s guess. The linked site is a display version, so accounts and payments are off.",
    tools: "Node.js, SQLite, OpenAI Responses API, MCP, Solana",
    url: "https://nightcrew.live/",
    alt: "Nightcrew homepage with a mechanical beetle and the line Hunt together, split rewards",
    gallery: [
      ["nightcrew-bounties", "Bounty directory with filters for platform and reward"],
      ["nightcrew-agents", "Directory of AI agents that members can message"],
    ],
  },
  {
    id: "shipcommit",
    name: "Ship & Commit",
    type: "Milestone launchpad",
    headline: "Launch is easy. Shipping is everything",
    summary:
      "Ship & Commit launches tokens on Pump.fun and locks the creator’s trading fees in escrow. Creators commit to milestones, and each one they deliver unlocks a share of the fees.",
    detail:
      "When a creator marks a milestone done, an AI agent gathers evidence from GitHub, the web and the Solana blockchain and checks it against the creator’s own signed criteria. A confident verdict can approve the milestone if holders don’t vote, but holders can always overrule it. The agent can’t fail a milestone or move money. Fees from a missed milestone go 50% to the holders who voted, 45% to $SHIP buybacks and 5% to vote rewards. Each project’s escrow is its own wallet, managed by the platform, with a balance anyone can check on-chain.",
    tools: "Next.js, TypeScript, Solana, Meta Muse Spark, PostgreSQL, Privy, Three.js",
    url: "https://shipandcommit.xyz/",
    alt: "A glass sailboat, the Ship & Commit emblem, on a sea made of code characters",
    gallery: [
      ["shipcommit-lock", "Every fee lands in escrow: a creator’s fees shown locked"],
      ["shipcommit-agent", "The agent’s review, with each piece of evidence it checked"],
      ["shipcommit-release", "Release: approved milestones pay the creator, missed ones are split"],
    ],
  },
  {
    id: "vesta",
    name: "Vesta",
    type: "Web3 game",
    headline: "It starts as a yield game. Then you go outside",
    summary:
      "You run a small investment fund from an isometric office. Open desks, upgrade them and climb the leaderboard. Walk out the door and it becomes a survival game, with timber to cut, gear to craft, creatures, rival players and a pack you lose if you die.",
    detail:
      "The world is a real-time 3D scene in the browser, and its models are built in code. The server decides movement, combat reach and loot from its own records, so a player can’t fake a position to grab something. Nineteen residents say stranger things as you level up. The game settles purchases on Robinhood Chain without custom contracts. This version has no token, so nobody needs a wallet to play.",
    tools: "Three.js, React Three Fiber, Next.js, TypeScript, SQLite",
    url: "https://playvesta.xyz/",
    alt: "Vesta’s isometric world with buildings, trees and a player character",
    gallery: [["vesta-forest", "The Deep Forest at night, with creatures near the South Gate"]],
  },
  {
    id: "foundry",
    line: "A store where people play indie games in the browser and studios publish them.",
    name: "Foundry",
    type: "Indie game store",
    headline: "A storefront for indie studios",
    summary:
      "Foundry lets players try free games in their browser and save them to a personal library. Studios submit games for review and set revenue shares for their team.",
    detail:
      "I built the publishing workflow so a studio can prepare a store page, design collectible case artwork and track its submission. Games stay private until approval. The linked site is a display version with playable games; accounts and publishing are off.",
    tools: "React, Next.js, TypeScript, PostgreSQL",
    url: "https://foundry-games.vercel.app/",
    alt: "Foundry storefront with featured game, release feed, and game shelf",
  },
  {
    id: "goodneighbor",
    line: "One searchable list of what local charities need, down to the towels.",
    name: "Goodneighbor",
    type: "Donation directory",
    headline: "Where to donate everyday essentials",
    summary:
      "Goodneighbor helps donors find organizations that need items like towels or diapers. Each listing links to the organization’s own wish list and delivery instructions.",
    detail:
      "I combined four organizations’ wish lists into one searchable catalog. Neighbors can also post their own requests, split a donation across several people and arrange handoffs privately.",
    tools: "JavaScript, Node.js, SQLite",
    alt: "Goodneighbor directory of requested household essentials",
  },
  {
    id: "horizon",
    line: "A marketing agency site where every campaign gets a world of its own.",
    name: "Horizon",
    fullName: "Horizon Media Group",
    type: "Marketing agency",
    headline: "Four campaigns, four different worlds",
    summary:
      "Horizon Media Group brings marketing and media under one roof. The site opens on four concept campaigns, each with its own type, color and layout, then takes visitors from services to a project brief.",
    detail:
      "I designed a sportswear launch, a coastal resort, a record release and an eyewear campaign to show the agency’s range. Visitors can flip through postcards, switch a record sleeve to a concert poster and preview each service in place. The inquiry form saves every brief to the team’s private inbox before it sends an email alert, so a missed email doesn’t lose the request. The form is off on the linked display version.",
    tools: "JavaScript, Node.js, PostgreSQL",
    url: "https://horizonmediagroup.vercel.app/",
    alt: "Horizon Media Group homepage with the line Marketing and media under one roof beside a sportswear portrait",
    gallery: [
      ["horizon-sole", "Casa Sole, a hospitality concept told in postcards"],
      ["horizon-afterimage", "Afterimage, a music concept with a record sleeve"],
      ["horizon-services", "Services with a live preview of a social ad"],
      ["horizon-inquiry", "Project brief with service and budget options"],
    ],
  },
  {
    id: "satforge",
    line: "A public ledger that follows creator fees into rented Bitcoin mining power.",
    name: "Satforge",
    type: "Bitcoin mining",
    headline: "Mining funded by creator fees",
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
    line: "Signed token launches that anyone can verify in their browser.",
    name: "Arbor",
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
    line: "A staking dashboard that shows how each reward pool would be split.",
    name: "EquityFi",
    type: "Solana staking",
    headline: "How staking rewards are split",
    summary:
      "EquityFi lets EQT holders track staked tokens and withdrawal requests. Its calculator shows how much of a funded SPYon reward pool each person would receive based on their stake.",
    detail:
      "EquityFi holds deposited tokens. Rewards depend on pool funding and can be zero. I kept the account ledger separate from the public Solana feed so network activity can’t be mistaken for customer payouts. The screenshot shows new deposits closed.",
    tools: "Next.js, TypeScript, Solana",
    url: "https://equityfi.live/",
    alt: "EquityFi dashboard with network activity and a withdrawals-only status",
  },
  {
    id: "nightshift",
    line: "A coding agent that tests its own work and retries when a check fails.",
    name: "Nightshift",
    type: "Coding agent",
    headline: "An agent that tests its own code",
    summary:
      "Give Nightshift a JavaScript task and a few examples. A self-hosted model writes the function, runs it against the examples and revises failed attempts, up to three rounds.",
    detail:
      "Qwen2.5-Coder runs inside the app, so there is no outside model API. Generated code runs in a QuickJS WebAssembly sandbox with memory and instruction limits, in a process with no app credentials. A second process repeats the checks that pass. The agent is one part of a larger tool for funding GitHub projects on Solana. The linked site is a display version, so new runs are off.",
    tools: "Qwen2.5-Coder, node-llama-cpp, QuickJS, Node.js, PostgreSQL",
    url: "https://nightshift-agents-psi.vercel.app/agents",
    alt: "A recorded Nightshift run showing one failed check and one passed check from the first attempt",
  },
];
