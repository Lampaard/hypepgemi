export const THRESHOLD = 0.7;
export const QUORUM = 100;
export const POOL_SHARE = 0.6;
export const ARTIST_SHARE = 0.25;
export const PLATFORM_SHARE = 0.1;
export const COUNCIL_SHARE = 0.05;
/** Modeled π per stream, standing in for a blended YouTube + Spotify rate. */
export const REVENUE_PER_STREAM = 0.004;

export const RATES = { stream: 2, view: 0.5, share: 5, referral: 50 } as const;

export const SIGNERS = [
  { role: "Artist", seat: "Work key", note: "Signs releases of their own edition" },
  { role: "Treasury", seat: "App wallet", note: "Platform operating seat" },
  { role: "Council", seat: "Pioneer seat", note: "Elected community signer" },
  { role: "Auditor", seat: "Receipt key", note: "Checks pool math before a send" },
  { role: "Reserve", seat: "Cold key", note: "Break-glass only, never daily ops" },
] as const;

export type TrackKind = "AI" | "Human";

export interface Track {
  id: string;
  title: string;
  artist: string;
  description: string;
  lyrics?: string;
  piosNotice?: string;
  kind: TrackKind;
  youtubeUrl?: string;
  art?: string;
  hue: number;
  hue2: number;
  duration: number;
  listens: number;
  shares: number;
  yes: number;
  total: number;
  minted: boolean;
  holders: number;
  user?: boolean;
  createdAt: number;
}

export interface Reward {
  id: string;
  trackId: string;
  amount: number;
  note: string;
  at: number;
}

export interface LedgerEvent {
  id: string;
  kind: "vote" | "mint" | "upload" | "reward" | "share" | "intent";
  title: string;
  detail: string;
  at: number;
}

export interface Profile {
  votes: Record<string, { dir: "up" | "down"; w: number }>;
  owned: string[];
  plays: Record<string, number>;
  views: number;
  shares: number;
  referrals: number;
  redeemed: boolean;
  forceMinted: string[];
  removed: string[];
  rewards: Reward[];
  ledger: LedgerEvent[];
}

export const EMPTY_PROFILE: Profile = {
  votes: {},
  owned: [],
  plays: {},
  views: 0,
  shares: 0,
  referrals: 0,
  redeemed: false,
  forceMinted: [],
  removed: [],
  rewards: [],
  ledger: [],
};

const base = {
  youtubeUrl: undefined,
  user: false,
  createdAt: 0,
} as const;

export interface VideoCopy {
  description: string;
  lyrics: string;
  piosNotice: string;
}

const MISSING_COPY: VideoCopy = {
  description: "The video page did not include a description.",
  lyrics: "No lyrics were written in the video description.",
  piosNotice: "No PiOS notice was included on the video.",
};

export const SEED_TRACKS: Track[] = [
  streamTrack({
    id: "mycelial-pi",
    youtubeId: "dNQB3oYm26k",
    duration: 326,
    hue: 168,
    hue2: 280,
    listens: 28440,
    shares: 1640,
    yes: 420,
    total: 450,
    holders: 88,
    raw: `Old-school full-on psytrance celebrating Pi Network

Just like PiOS fosters unrestricted code-sharing among developers (while keeping the power inside the Pi Network), this track grows from the infinite π spiral and the mycelial underground of 60+ million Pioneers tapping, mining, and awakening the blockchain together.

About PiOS (from the official repo)
Pi Open Source (PiOS) is the license created by Pi Network to encourage community developers to open-source their applications and tools exclusively for the Pi Ecosystem. 
It promotes collaboration, code sharing, and the growth of high-quality Pi Apps — exactly like the mycelial network connecting millions of Pioneers.  

Check the official PiOS repository:
https://github.com/pi-apps/PiOS 
 
Join the movement
Mine Pi daily → https://minepi.com/plomplo (use invite code if needed)

KYC & get verified → Mainnet is coming  
#PiNetwork #PiOS #PiOpenSource #Psytrance #FullOnPsytrance #Pioneers #Mainnet #CryptoPsytrance

https://github.com/pi-apps/PiOS 
 
We are the mycelium. We are the network.

Pi Becoming.  Drop a  if you’re a Pioneer and tag your security circle below!`,
  }),
  streamTrack({
    id: "pi-abyss",
    youtubeId: "bcVkk2BSAUo",
    duration: 333,
    hue: 262,
    hue2: 320,
    listens: 25110,
    shares: 1210,
    yes: 380,
    total: 410,
    holders: 74,
    raw: `Black Metal Anthem Forged for the Pi Network Mining Horde

Tens of millions of Pioneers chained to the endless decimal spiral…
The irrational tyrant awakens. 
The circle never closes. 
The mining legion attacks from the frozen blockchain abyss.
This track is pure artistic black metal expression and a dark tribute to the global Pi Pioneer community.

PiOS – Open Source Resources (according to https://github.com/pi-apps/PiOS)
PiOS is the community-driven open-source license for Pi Network-related projects. 
The repository maintains a public registry of SDKs/libraries and applications committed to creating Open Source Applications under the PiOS license.→ PiOS Repository: https://github.com/pi-apps/PiOS → Full PiOS App & Library List (community-maintained): https://github.com/pi-apps/PiOS/blob/main/list.md  
All listed projects extend Pi functionality and are managed by their respective community maintainers.

Start mining with millions of others: https://minepi.com/plomplo 

#PiNetwork #PiOS #BlackMetal #CryptoBlackMetal #PiPioneers #BlackMetal2026

Trademark Notice:
Pi, Pi Network and the Pi logo are trademarks of the Pi Community Company. This video is an unofficial artistic tribute and is not affiliated with or endorsed by Pi Network.

Hail the Pi Abyss.
Mine. Blast. Repeat.

Subscribe for more Pi-themed music.`,
  }),
  {
    ...base,
    id: "pi-genesis",
    title: "Pi Genesis",
    artist: "Nova Pioneer",
    description: "A sweeping synth anthem for the first pioneers who mined on their phones.",
    kind: "AI",
    hue: 190,
    hue2: 265,
    duration: 204,
    listens: 18420,
    shares: 932,
    yes: 240,
    total: 250,
    minted: true,
    holders: 64,
  },
  {
    ...base,
    id: "lockup-lullaby",
    title: "Lockup Lullaby",
    artist: "Mina Vale",
    description: "A soft piano ballad about patience, lockups and long-term belief.",
    kind: "Human",
    hue: 330,
    hue2: 20,
    duration: 188,
    listens: 12760,
    shares: 641,
    yes: 160,
    total: 190,
    minted: true,
    holders: 48,
  },
  {
    ...base,
    id: "node-runner-anthem",
    title: "Node Runner Anthem",
    artist: "Cipher Kid",
    description: "Four-on-the-floor energy for everyone keeping the network alive.",
    kind: "Human",
    hue: 150,
    hue2: 85,
    duration: 226,
    listens: 15210,
    shares: 774,
    yes: 205,
    total: 230,
    minted: true,
    holders: 52,
  },
  {
    ...base,
    id: "kyc-in-the-rain",
    title: "KYC in the Rain",
    artist: "Ghost Ledger",
    description: "Moody downtempo recorded in a neon-soaked, fully imagined city.",
    kind: "AI",
    hue: 250,
    hue2: 200,
    duration: 172,
    listens: 9330,
    shares: 402,
    yes: 120,
    total: 160,
    minted: true,
    holders: 31,
  },
  {
    ...base,
    id: "mainnet-sunrise",
    title: "Mainnet Sunrise",
    artist: "Sol Aria",
    description: "An optimistic acoustic build that opens like the first day of open mainnet.",
    kind: "Human",
    hue: 45,
    hue2: 170,
    duration: 212,
    listens: 21050,
    shares: 1208,
    yes: 310,
    total: 330,
    minted: true,
    holders: 77,
  },
  {
    ...base,
    id: "hype-for-pi",
    title: "Hype for Pi",
    artist: "Pi Collective",
    description: "A crowd-sourced chant with call-and-response hooks. One more weighted vote can close it.",
    kind: "AI",
    hue: 175,
    hue2: 280,
    duration: 195,
    listens: 3120,
    shares: 150,
    yes: 78,
    total: 96,
    minted: false,
    holders: 0,
  },
  {
    ...base,
    id: "pioneer-pulse",
    title: "Pioneer Pulse",
    artist: "Volt Atlas",
    description: "Heavy bass and glitchy vocals built around a daily check-in heartbeat.",
    kind: "Human",
    hue: 320,
    hue2: 12,
    duration: 181,
    listens: 2240,
    shares: 96,
    yes: 55,
    total: 90,
    minted: false,
    holders: 0,
  },
  {
    ...base,
    id: "coin-cycle-dreams",
    title: "Coin Cycle Dreams",
    artist: "Lumen AI",
    description: "Dreamy generative pads that drift through every market season.",
    kind: "AI",
    hue: 140,
    hue2: 210,
    duration: 240,
    listens: 1480,
    shares: 61,
    yes: 30,
    total: 40,
    minted: false,
    holders: 0,
  },
];

export function youtubeThumb(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

function findMarker(text: string, pattern: RegExp, from = 0): { index: number; length: number } | null {
  const slice = text.slice(from);
  const match = slice.match(pattern);
  if (!match || match.index === undefined) return null;
  return { index: from + match.index, length: match[0].length };
}

/** Description, lyric sheet and PiOS notice are split strictly on explicit headings so promo text is never mislabeled as lyrics. */
export function splitVideoCopy(raw: string): VideoCopy {
  const text = raw.replace(/\r/g, "").replace(/\u00a0/g, " ").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!text) return { ...MISSING_COPY };

  const sections: Array<{ kind: "lyrics" | "pios"; start: number; contentStart: number }> = [];
  const lyricHeader = findMarker(text, /(?:^|\n)\s*(?:lyrics|lời bài hát)\s*[:：]\s*/i);
  const bracketVerse = !lyricHeader
    ? findMarker(text, /(?:^|\n)\s*\[(?:intro|verse|pre-chorus|chorus|bridge|outro|hook)(?:\s+\d+)?\]/i)
    : null;
  if (lyricHeader) {
    sections.push({
      kind: "lyrics",
      start: lyricHeader.index,
      contentStart: lyricHeader.index + lyricHeader.length,
    });
  } else if (bracketVerse) {
    sections.push({
      kind: "lyrics",
      start: bracketVerse.index,
      contentStart: bracketVerse.index,
    });
  }

  const piosHeader = findMarker(text, /(?:^|\n)\s*(?:about pios\b|pios\s*[–—-])/i);
  const trademarkOnly = !piosHeader ? findMarker(text, /(?:^|\n)\s*trademark notice\s*[:：]/i) : null;
  if (piosHeader) {
    sections.push({
      kind: "pios",
      start: piosHeader.index,
      contentStart: piosHeader.index,
    });
  } else if (trademarkOnly) {
    sections.push({
      kind: "pios",
      start: trademarkOnly.index,
      contentStart: trademarkOnly.index,
    });
  }

  sections.sort((a, b) => a.start - b.start);

  const description = (sections.length > 0 ? text.slice(0, sections[0].start) : text).trim();
  let lyrics = "";
  let piosNotice = "";

  for (let i = 0; i < sections.length; i++) {
    const cur = sections[i];
    const end = i + 1 < sections.length ? sections[i + 1].start : text.length;
    const chunk = text.slice(cur.contentStart, end).trim();
    if (cur.kind === "lyrics" && !lyrics) lyrics = chunk;
    if (cur.kind === "pios" && !piosNotice) piosNotice = chunk;
  }

  // Strip trailing hashtag lines or lone URLs out of extracted lyrics while preserving the real lines.
  if (lyrics) {
    const lines = lyrics.split("\n");
    while (lines.length && (!lines[lines.length - 1].trim() || /^(?:#|https?:\/\/)/i.test(lines[lines.length - 1].trim()))) {
      lines.pop();
    }
    lyrics = lines.join("\n").trim();
  }

  return {
    description: description || MISSING_COPY.description,
    lyrics: lyrics || MISSING_COPY.lyrics,
    piosNotice: piosNotice || MISSING_COPY.piosNotice,
  };
}

function streamTrack(input: {
  id: string;
  youtubeId: string;
  duration: number;
  hue: number;
  hue2: number;
  listens: number;
  shares: number;
  yes: number;
  total: number;
  holders: number;
  raw: string;
}): Track {
  const copy = splitVideoCopy(input.raw);
  return {
    ...base,
    id: input.id,
    title: input.id === "mycelial-pi" ? "Mycelial Pi - Infinite Mainnet" : "The Pi Abyss - Eternal Decimal Legion",
    artist: "Hype4Pi",
    description: copy.description,
    lyrics: copy.lyrics,
    piosNotice: copy.piosNotice,
    kind: "Human",
    youtubeUrl: `https://www.youtube.com/watch?v=${input.youtubeId}`,
    art: youtubeThumb(input.youtubeId),
    hue: input.hue,
    hue2: input.hue2,
    duration: input.duration,
    listens: input.listens,
    shares: input.shares,
    yes: input.yes,
    total: input.total,
    minted: true,
    holders: input.holders,
  };
}

export function parseYouTubeId(url?: string): string | null {
  if (!url) return null;
  const match = url
    .trim()
    .match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function compact(n: number): string {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function formatPi(n: number): string {
  return n.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
