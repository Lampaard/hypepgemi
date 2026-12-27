import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  EMPTY_PROFILE,
  POOL_SHARE,
  QUORUM,
  REVENUE_PER_STREAM,
  RATES,
  SEED_TRACKS,
  THRESHOLD,
  type LedgerEvent,
  type Profile,
  type Track,
} from "@/lib/hype-data";
import {
  authenticatePioneer,
  resumeIncompletePayment,
  type PiPaymentDTO,
  type Pioneer,
} from "@/lib/pi-sdk";

const PROFILE_KEY = "hype4pi-profile";
const UPLOADS_KEY = "hype4pi-uploads";
const SESSION_KEY = "hype4pi-session";
const MAX_UPLOAD_BYTES = 1_500_000;

const SANDBOX: Pioneer = { uid: "sandbox-pioneer", username: "pioneer", mode: "sandbox" };

export interface TrackStats {
  yes: number;
  total: number;
  approval: number;
  minted: boolean;
  listens: number;
  revenue: number;
  pool: number;
  poolShare: number;
  holders: number;
}

export interface NewUpload {
  title: string;
  artist: string;
  description: string;
  lyrics?: string;
  piosNotice?: string;
  kind: "AI" | "Human";
  youtubeUrl: string;
  art?: string;
  duration?: number;
}

function computeStats(t: Track, p: Profile): TrackStats {
  const vote = p.votes[t.id];
  const yes = t.yes + (vote?.dir === "up" ? vote.w : 0);
  const total = t.total + (vote ? vote.w : 0);
  const approval = total > 0 ? yes / total : 0;
  const minted = t.minted || p.forceMinted.includes(t.id) || (total >= QUORUM && approval >= THRESHOLD);
  const listens = t.listens + (p.plays[t.id] ?? 0);
  const revenue = listens * REVENUE_PER_STREAM;
  const pool = revenue * POOL_SHARE;
  const holders = Math.max(1, t.holders + (p.owned.includes(t.id) ? 1 : 0));
  return { yes, total, approval, minted, listens, revenue, pool, poolShare: pool / holders, holders };
}

function stamp(kind: LedgerEvent["kind"], title: string, detail: string): LedgerEvent {
  return { id: `e-${Date.now().toString(36)}-${kind}`, kind, title, detail, at: Date.now() };
}

interface HypeContextValue {
  ready: boolean;
  pioneer: Pioneer;
  piAccessToken: string | null;
  piSessionToken: string | null;
  connecting: boolean;
  piError: string | null;
  incomplete: PiPaymentDTO | null;
  profile: Profile;
  tracks: Track[];
  removedTracks: Track[];
  minted: Track[];
  voting: Track[];
  owned: Track[];
  uploads: Track[];
  voteWeight: number;
  stats: (t: Track) => TrackStats;
  tokens: number;
  ceremony: Track | null;
  dismissCeremony: () => void;
  connectPi: () => Promise<void>;
  setSandboxName: (name: string) => void;
  vote: (id: string, dir: "up" | "down") => { minted: boolean } | null;
  addUpload: (u: NewUpload) => Track | null;
  removeTrack: (id: string) => void;
  restoreTrack: (id: string) => void;
  forceMint: (id: string) => void;
  allocateReward: (trackId: string, amount: number, note: string) => void;
  registerPlay: (id: string) => void;
  registerView: () => void;
  registerShare: () => void;
  redeemCode: (code: string) => "ok" | "self" | "bad" | "used";
  recordIntent: (title: string, detail: string) => void;
}

const HypeContext = createContext<HypeContextValue | null>(null);

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function HypeProvider({ children }: { children: ReactNode }) {
  const [pioneer, setPioneer] = useState<Pioneer>(SANDBOX);
  const [piAccessToken, setPiAccessToken] = useState<string | null>(null);
  const [piSessionToken, setPiSessionToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [uploads, setUploads] = useState<Track[]>([]);
  const [ready, setReady] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [piError, setPiError] = useState<string | null>(null);
  const [incomplete, setIncomplete] = useState<PiPaymentDTO | null>(null);
  const [ceremony, setCeremony] = useState<Track | null>(null);

  useEffect(() => {
    const session = readJson<Pioneer>(SESSION_KEY);
    if (session?.mode === "sandbox" && session.username) setPioneer(session);
    const saved = readJson<Partial<Profile>>(PROFILE_KEY);
    if (saved) setProfile({ ...EMPTY_PROFILE, ...saved, ledger: saved.ledger ?? [] });
    const ups = readJson<Track[]>(UPLOADS_KEY);
    if (ups) setUploads(ups);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || pioneer.mode === "pi") return;
    localStorage.setItem(SESSION_KEY, JSON.stringify(pioneer));
  }, [pioneer, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }, [profile, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(UPLOADS_KEY, JSON.stringify(uploads));
  }, [uploads, ready]);

  const allTracks = useMemo(() => [...uploads, ...SEED_TRACKS], [uploads]);
  const tracks = useMemo(
    () => allTracks.filter((t) => !profile.removed.includes(t.id)),
    [allTracks, profile.removed],
  );
  const removedTracks = useMemo(
    () => allTracks.filter((t) => profile.removed.includes(t.id)),
    [allTracks, profile.removed],
  );
  const stats = useCallback((t: Track) => computeStats(t, profile), [profile]);

  const minted = useMemo(
    () =>
      tracks
        .filter((t) => computeStats(t, profile).minted)
        .sort((a, b) => {
          const sa = computeStats(a, profile);
          const sb = computeStats(b, profile);
          return sb.listens + sb.yes + b.shares * 3 - (sa.listens + sa.yes + a.shares * 3);
        }),
    [tracks, profile],
  );
  const voting = useMemo(() => tracks.filter((t) => !computeStats(t, profile).minted), [tracks, profile]);
  const owned = useMemo(
    () => tracks.filter((t) => profile.owned.includes(t.id)),
    [tracks, profile.owned],
  );
  const voteWeight = 5 + 3 * profile.owned.length;

  const tokens = useMemo(() => {
    const streams = Object.values(profile.plays).reduce((a, b) => a + b, 0);
    const rewards = profile.rewards.reduce((a, r) => a + r.amount, 0);
    return (
      streams * RATES.stream +
      profile.views * RATES.view +
      profile.shares * RATES.share +
      profile.referrals * RATES.referral +
      rewards
    );
  }, [profile]);

  const pushLedger = useCallback((event: LedgerEvent, base?: Profile) => {
    const next = base ?? profile;
    return { ...next, ledger: [event, ...next.ledger].slice(0, 40) };
  }, [profile]);

  const vote = useCallback(
    (id: string, dir: "up" | "down") => {
      const t = allTracks.find((x) => x.id === id);
      if (!t || t.user || profile.votes[id]) return null;
      const before = computeStats(t, profile).minted;
      let next: Profile = {
        ...profile,
        votes: { ...profile.votes, [id]: { dir, w: voteWeight } },
      };
      const after = computeStats(t, next).minted;
      const justMinted = !before && after;
      if (justMinted && dir === "up" && !next.owned.includes(id)) {
        next.owned = [...next.owned, id];
      }
      const events = [
        stamp(
          "vote",
          dir === "up" ? `Hyped “${t.title}”` : `Passed on “${t.title}”`,
          `Weight ${voteWeight} · ${dir === "up" ? "yes" : "no"}`,
        ),
      ];
      if (justMinted) {
        events.unshift(
          stamp(
            "mint",
            `Minted “${t.title}”`,
            dir === "up"
              ? "Quorum and 70% met. Founding share granted to your wallet."
              : "Quorum and 70% met on the existing yes weight.",
          ),
        );
        if (dir === "up") setCeremony(t);
      }
      next = { ...next, ledger: [...events, ...next.ledger].slice(0, 40) };
      setProfile(next);
      return { minted: justMinted };
    },
    [allTracks, profile, voteWeight],
  );

  const addUpload = useCallback(
    (u: NewUpload) => {
      const hue = Math.floor(Math.random() * 360);
      const safeHue = hue > 255 && hue < 315 ? (hue + 70) % 360 : hue;
      const track: Track = {
        id: `up-${Date.now().toString(36)}`,
        title: u.title,
        artist: u.artist,
        description: u.description,
        lyrics: u.lyrics,
        piosNotice: u.piosNotice,
        kind: u.kind,
        youtubeUrl: u.youtubeUrl,
        art: u.art,
        hue: safeHue,
        hue2: (safeHue + 48) % 360,
        duration: u.duration && u.duration > 0 ? u.duration : 180,
        listens: 0,
        shares: 0,
        yes: 0,
        total: 0,
        minted: false,
        holders: 0,
        user: true,
        createdAt: Date.now(),
      };
      const nextItems = [track, ...uploads];
      if (JSON.stringify(nextItems).length > MAX_UPLOAD_BYTES) return null;
      setUploads(nextItems);
      setProfile((p) =>
        pushLedger(stamp("upload", `Submitted “${track.title}”`, `${track.kind} · entered the vote ring`), p),
      );
      return track;
    },
    [uploads, pushLedger],
  );

  const removeTrack = useCallback((id: string) => {
    setProfile((p) => (p.removed.includes(id) ? p : { ...p, removed: [...p.removed, id] }));
  }, []);
  const restoreTrack = useCallback((id: string) => {
    setProfile((p) => ({ ...p, removed: p.removed.filter((x) => x !== id) }));
  }, []);

  const forceMint = useCallback(
    (id: string) => {
      const t = allTracks.find((x) => x.id === id);
      if (!t) return;
      setProfile((p) => {
        if (p.forceMinted.includes(id) || computeStats(t, p).minted) return p;
        const ownsIt = Boolean(t.user) || p.votes[id]?.dir === "up";
        const owned = ownsIt && !p.owned.includes(id) ? [...p.owned, id] : p.owned;
        return pushLedger(
          stamp("mint", `Council minted “${t.title}”`, "Override. Share granted if you voted yes or you submitted it."),
          { ...p, forceMinted: [...p.forceMinted, id], owned },
        );
      });
      setCeremony(t);
    },
    [allTracks, pushLedger],
  );

  const allocateReward = useCallback(
    (trackId: string, amount: number, note: string) => {
      const t = allTracks.find((x) => x.id === trackId);
      setProfile((p) =>
        pushLedger(stamp("reward", `+${amount} HYPE4PI`, note || t?.title || "Council reward"), {
          ...p,
          rewards: [{ id: `r-${Date.now().toString(36)}`, trackId, amount, note, at: Date.now() }, ...p.rewards].slice(0, 30),
        }),
      );
    },
    [allTracks, pushLedger],
  );

  const registerPlay = useCallback((id: string) => {
    setProfile((p) => ({ ...p, plays: { ...p.plays, [id]: (p.plays[id] ?? 0) + 1 } }));
  }, []);
  const registerView = useCallback(() => {
    setProfile((p) => ({ ...p, views: p.views + 1 }));
  }, []);
  const registerShare = useCallback(() => {
    setProfile((p) =>
      pushLedger(stamp("share", "Shared a track", `+${RATES.share} HYPE4PI`), { ...p, shares: p.shares + 1 }),
    );
  }, [pushLedger]);

  const redeemCode = useCallback(
    (code: string): "ok" | "self" | "bad" | "used" => {
      const normalized = code.trim().toUpperCase();
      const mine = `H4P-${pioneer.username.toUpperCase().slice(0, 10)}`;
      if (profile.redeemed) return "used";
      if (!/^H4P-[A-Z0-9_]{2,10}$/.test(normalized)) return "bad";
      if (normalized === mine) return "self";
      setProfile((p) => ({ ...p, redeemed: true, referrals: p.referrals + 1 }));
      return "ok";
    },
    [pioneer.username, profile.redeemed],
  );

  const recordIntent = useCallback(
    (title: string, detail: string) => {
      setProfile((p) => pushLedger(stamp("intent", title, detail), p));
    },
    [pushLedger],
  );

  const connectPi = useCallback(async () => {
    setConnecting(true);
    setPiError(null);
    try {
      const { pioneer: next, accessToken, sessionToken, incompletePayments } = await authenticatePioneer((payment) =>
        setIncomplete(payment),
      );
      setPioneer(next);
      setPiAccessToken(accessToken);
      setPiSessionToken(sessionToken);

      for (const pending of incompletePayments) {
        try {
          const result = await resumeIncompletePayment(pending.identifier, accessToken);
          if (result.action === "completed" || result.action === "cancelled") {
            setIncomplete((cur) => (cur?.identifier === pending.identifier ? null : cur));
          }
        } catch (resumeErr) {
          setPiError(
            resumeErr instanceof Error
              ? resumeErr.message
              : `Incomplete payment (${pending.identifier}) could not be resumed yet.`,
          );
        }
      }
    } catch (err) {
      setPiError(err instanceof Error ? err.message : "Pi authentication failed.");
    } finally {
      setConnecting(false);
    }
  }, []);

  const setSandboxName = useCallback((name: string) => {
    const clean = name.replace(/[^a-zA-Z0-9_]/g, "").slice(0, 16);
    if (!clean || pioneer.mode === "pi") return;
    setPioneer({ ...SANDBOX, username: clean.toLowerCase() });
  }, [pioneer.mode]);

  const value: HypeContextValue = {
    ready,
    pioneer,
    piAccessToken,
    piSessionToken,
    connecting,
    piError,
    incomplete,
    profile,
    tracks,
    removedTracks,
    minted,
    voting,
    owned,
    uploads: uploads.filter((t) => !profile.removed.includes(t.id)),
    voteWeight,
    stats,
    tokens,
    ceremony,
    dismissCeremony: () => setCeremony(null),
    connectPi,
    setSandboxName,
    vote,
    addUpload,
    removeTrack,
    restoreTrack,
    forceMint,
    allocateReward,
    registerPlay,
    registerView,
    registerShare,
    redeemCode,
    recordIntent,
  };

  return <HypeContext.Provider value={value}>{children}</HypeContext.Provider>;
}

export function useHype() {
  const ctx = useContext(HypeContext);
  if (!ctx) throw new Error("useHype must be used within HypeProvider");
  return ctx;
}
