import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  BarChart3,
  ChevronDown,
  Coins,
  Headphones,
  Share2,
  SkipForward,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import PeekRating from "@/components/bits/PeekRating";
import { StrandsPlayButton } from "@/components/bits/StrandsPlayButton";
import { compact, formatPi, parseYouTubeId, type Track } from "@/lib/hype-data";
import { useHype } from "@/lib/hype-store";
import { cn } from "@/lib/utils";
import { ApprovalBar } from "./approval-bar";
import { CoverArt } from "./cover-art";

interface PlayerContextValue {
  track: Track | null;
  featuredTrack: Track | null;
  displayTrack: Track | null;
  queue: Track[];
  playing: boolean;
  position: number;
  duration: number;
  expanded: boolean;
  hasVideo: boolean;
  hostRef: RefObject<HTMLDivElement | null>;
  setFeaturedTrack: (track: Track | null, queue?: Track[]) => void;
  setCardSlot: (el: HTMLElement | null) => void;
  setStatsSlot: (el: HTMLElement | null) => void;
  cardSlotEl: HTMLElement | null;
  statsSlotEl: HTMLElement | null;
  play: (track: Track, queue?: Track[], expand?: boolean) => void;
  select: (track: Track, queue?: Track[]) => void;
  toggle: () => void;
  next: () => void;
  open: (track?: Track, queue?: Track[]) => void;
  close: () => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

function postToVideo(host: HTMLDivElement | null, func: string, args: unknown[] = []) {
  const frame = host?.querySelector("iframe");
  frame?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");
}

function canStream(track: Track | null | undefined) {
  return Boolean(parseYouTubeId(track?.youtubeUrl));
}

export function TrackCopyPanel({
  track,
  compactMode = false,
}: {
  track: Track;
  compactMode?: boolean;
}) {
  const [copyTab, setCopyTab] = useState<"description" | "lyrics">("description");
  const hasRealLyrics = Boolean(
    track.lyrics && track.lyrics !== "No lyrics were written in the video description.",
  );

  useEffect(() => {
    setCopyTab("description");
  }, [track.id]);

  return (
    <div className="space-y-2 sm:space-y-2.5">
      <div role="tablist" aria-label="Track details" className="grid grid-cols-2 rounded-xl bg-surface p-1 sm:rounded-2xl">
        {(
          [
            ["description", "Description"],
            ["lyrics", "Lyrics"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={copyTab === id}
            onClick={() => setCopyTab(id)}
            className={cn(
              "h-8 whitespace-nowrap rounded-lg px-2 text-[11px] font-semibold transition-colors sm:h-9 sm:rounded-xl sm:text-xs",
              copyTab === id ? "bg-surface-2 text-gold" : "text-muted hover:text-fg",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        className={cn(
          "rounded-xl border border-line bg-surface/65 p-2.5 sm:rounded-2xl sm:p-3.5",
          compactMode && "max-h-28 overflow-y-auto sm:max-h-40",
        )}
      >
        {copyTab === "description" ? (
          <p className="type-body select-text whitespace-pre-wrap text-[13px] leading-snug text-fg/90 sm:text-sm sm:leading-relaxed">
            {track.description || "The video page did not include a description."}
          </p>
        ) : hasRealLyrics ? (
          <div className="type-lyrics space-y-1.5 text-fg/92">
            {(track.lyrics ?? "").split("\n").map((line, i) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={i} className="h-2.5" aria-hidden />;
              const isMarker = /^\[[^\]]+\]$/.test(trimmed);
              return (
                <p
                  key={i}
                  className={cn(isMarker && "pt-2 text-xs font-semibold tracking-wide text-gold")}
                >
                  {trimmed}
                </p>
              );
            })}
          </div>
        ) : (
          <div className="space-y-1.5">
            <p className="type-body text-sm text-muted">No lyrics were included in this video description.</p>
            <p className="type-meta text-muted/85">
              Hype4Pi displays only explicit lyrics provided by the uploader and does not invent text.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { registerPlay, registerView } = useHype();
  const [track, setTrack] = useState<Track | null>(null);
  const [featuredTrack, setFeaturedState] = useState<Track | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [cardSlotEl, setCardSlotEl] = useState<HTMLElement | null>(null);
  const [statsSlotEl, setStatsSlotEl] = useState<HTMLElement | null>(null);

  const hostRef = useRef<HTMLDivElement | null>(null);
  const nextRef = useRef<() => void>(() => {});
  const pendingAutoPlayRef = useRef(false);
  const trackRef = useRef<Track | null>(null);
  const featuredRef = useRef<Track | null>(null);
  const playedSessionRef = useRef<string | null>(null);
  const playingRef = useRef(false);

  trackRef.current = track;
  featuredRef.current = featuredTrack;
  playingRef.current = playing;

  const displayTrack = track ?? featuredTrack;
  const ytId = parseYouTubeId(displayTrack?.youtubeUrl);

  const setFeaturedTrack = useCallback((t: Track | null, q?: Track[]) => {
    setFeaturedState((cur) => (cur?.id === t?.id ? cur : t));
    if (q && q.length > 0) {
      setQueue((cur) => (cur.length > 0 ? cur : q));
    }
  }, []);

  const setCardSlot = useCallback((el: HTMLElement | null) => {
    setCardSlotEl((cur) => (cur === el ? cur : el));
  }, []);

  const setStatsSlot = useCallback((el: HTMLElement | null) => {
    setStatsSlotEl((cur) => (cur === el ? cur : el));
  }, []);

  const next = useCallback(() => {
    const active = trackRef.current ?? featuredRef.current;
    if (!active || queue.length === 0) return;
    const i = queue.findIndex((t) => t.id === active.id);
    const target = queue[(i + 1) % queue.length];
    const stream = canStream(target);
    const sameVideo = parseYouTubeId(active.youtubeUrl) === parseYouTubeId(target.youtubeUrl);
    pendingAutoPlayRef.current = stream;
    playedSessionRef.current = stream ? target.id : null;
    setTrack(target);
    setPlaying(stream);
    if (stream) {
      registerPlay(target.id);
      if (sameVideo) postToVideo(hostRef.current, "playVideo");
    } else {
      postToVideo(hostRef.current, "pauseVideo");
    }
  }, [queue, registerPlay]);
  nextRef.current = next;

  const select = useCallback((t: Track, q?: Track[]) => {
    const curId = parseYouTubeId(displayTrack?.youtubeUrl);
    const nextId = parseYouTubeId(t.youtubeUrl);
    if (curId !== nextId) pendingAutoPlayRef.current = false;
    setTrack(t);
    if (q) setQueue(q);
    else setQueue((cur) => (cur.some((x) => x.id === t.id) ? cur : [t]));
  }, [displayTrack?.youtubeUrl]);

  const play = useCallback(
    (t: Track, q?: Track[], expand?: boolean) => {
      const curId = parseYouTubeId((trackRef.current ?? featuredRef.current)?.youtubeUrl);
      const nextId = parseYouTubeId(t.youtubeUrl);
      const stream = canStream(t);

      setTrack(t);
      if (q) setQueue(q);
      else setQueue((cur) => (cur.some((x) => x.id === t.id) ? cur : [t]));

      if (stream) {
        pendingAutoPlayRef.current = true;
        playedSessionRef.current = t.id;
        setPlaying(true);
        registerPlay(t.id);
        if (curId && curId === nextId) {
          postToVideo(hostRef.current, "playVideo");
        }
      } else {
        pendingAutoPlayRef.current = false;
        setPlaying(false);
        postToVideo(hostRef.current, "pauseVideo");
        toast("Streaming is the YouTube video. This track has no link.");
      }

      if (expand) {
        setExpanded(true);
        registerView();
      }
    },
    [registerPlay, registerView],
  );

  const toggle = useCallback(() => {
    const active = trackRef.current ?? featuredRef.current;
    if (!active) return;
    if (!canStream(active)) {
      toast("Streaming is the YouTube video. This track has no link.");
      return;
    }
    if (!trackRef.current) setTrack(active);
    const nextPlaying = !playingRef.current;
    pendingAutoPlayRef.current = nextPlaying;
    setPlaying(nextPlaying);
    if (nextPlaying && playedSessionRef.current !== active.id) {
      playedSessionRef.current = active.id;
      registerPlay(active.id);
    }
    postToVideo(hostRef.current, nextPlaying ? "playVideo" : "pauseVideo");
  }, [registerPlay]);

  const open = useCallback(
    (t?: Track, q?: Track[]) => {
      const target = t ?? trackRef.current ?? featuredRef.current;
      if (target) {
        setTrack((cur) => (t ? t : cur ?? target));
        if (q) setQueue(q);
        else setQueue((cur) => (cur.some((x) => x.id === target.id) ? cur : [target]));
      }
      setExpanded(true);
      registerView();
    },
    [registerView],
  );

  const close = useCallback(() => setExpanded(false), []);

  useEffect(() => {
    setPosition(0);
    setDuration(displayTrack?.duration ?? 0);
  }, [displayTrack?.id, displayTrack?.duration, ytId]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const origin = String(event.origin);
      if (!origin.endsWith("youtube.com") && !origin.endsWith("youtube-nocookie.com")) return;
      let data: { event?: string; info?: { currentTime?: number; duration?: number; playerState?: number } } | null = null;
      try {
        data = typeof event.data === "string" ? JSON.parse(event.data) : (event.data as typeof data);
      } catch {
        return;
      }
      if (!data || data.event !== "infoDelivery" || !data.info) return;
      if (typeof data.info.currentTime === "number") setPosition(data.info.currentTime);
      if (typeof data.info.duration === "number" && data.info.duration > 0) setDuration(data.info.duration);
      if (data.info.playerState === 1) {
        const active = trackRef.current ?? featuredRef.current;
        if (active && !trackRef.current) setTrack(active);
        setPlaying(true);
        if (active && playedSessionRef.current !== active.id) {
          playedSessionRef.current = active.id;
          registerPlay(active.id);
        }
      } else if (data.info.playerState === 2) {
        setPlaying(false);
      } else if (data.info.playerState === 0) {
        nextRef.current();
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [registerPlay]);

  // Keep a ref accessible for iframe onLoad without triggering iframe reloads
  const autoPlayOnLoad = () => {
    const frame = hostRef.current?.querySelector("iframe")?.contentWindow;
    if (!frame) return;
    frame.postMessage(JSON.stringify({ event: "listening" }), "*");
    if (pendingAutoPlayRef.current) {
      frame.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: [] }), "*");
    }
  };

  // Expose helper via context
  const value = useMemo<PlayerContextValue>(
    () => ({
      track,
      featuredTrack,
      displayTrack,
      queue,
      playing,
      position,
      duration,
      expanded,
      hasVideo: Boolean(ytId),
      hostRef,
      setFeaturedTrack,
      setCardSlot,
      setStatsSlot,
      cardSlotEl,
      statsSlotEl,
      play,
      select,
      toggle,
      next,
      open,
      close,
    }),
    [
      track,
      featuredTrack,
      displayTrack,
      queue,
      playing,
      position,
      duration,
      expanded,
      ytId,
      setFeaturedTrack,
      setCardSlot,
      setStatsSlot,
      cardSlotEl,
      statsSlotEl,
      play,
      select,
      toggle,
      next,
      open,
      close,
    ],
  );

  // Store callback on window-free ref via data attribute? Better: render iframe right in PersistentVideoLayer using a tiny helper prop
  void autoPlayOnLoad;

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
}

/**
 * Single persistent YouTube iframe mounted once in AppShell so exiting the card,
 * opening Statistics, or switching tabs NEVER unmounts or stops playback.
 */
export function PersistentVideoLayer() {
  const p = usePlayer();
  const shellRef = useRef<HTMLDivElement | null>(null);
  const ytId = parseYouTubeId(p.displayTrack?.youtubeUrl);
  const activeSlotEl = p.expanded ? p.statsSlotEl : p.cardSlotEl;
  const isDocked = Boolean(ytId && activeSlotEl);
  const isCardMode = isDocked && !p.expanded;

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    if (!ytId || !activeSlotEl) {
      shell.style.transform = "translate3d(0, 0, 0)";
      shell.style.width = "1px";
      shell.style.height = "1px";
      shell.style.opacity = "0.001";
      shell.style.borderRadius = "0px";
      shell.style.pointerEvents = "none";
      shell.style.zIndex = "-1";
      return;
    }

    const sync = () => {
      const rect = activeSlotEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        shell.style.opacity = "0.001";
        shell.style.pointerEvents = "none";
        return;
      }
      shell.style.transform = `translate3d(${Math.round(rect.left)}px, ${Math.round(rect.top)}px, 0)`;
      shell.style.width = `${Math.round(rect.width)}px`;
      shell.style.height = `${Math.round(rect.height)}px`;
      shell.style.opacity = "1";
      shell.style.borderRadius = getComputedStyle(activeSlotEl).borderRadius || "14px";
      shell.style.pointerEvents = "auto";
      shell.style.zIndex = p.expanded ? "55" : "20";
    };

    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(activeSlotEl);
    window.addEventListener("scroll", sync, { passive: true, capture: true });
    window.addEventListener("resize", sync, { passive: true });
    let rafId = 0;
    const deadline = performance.now() + 400;
    const trackTransition = () => {
      sync();
      if (performance.now() < deadline) {
        rafId = requestAnimationFrame(trackTransition);
      }
    };
    rafId = requestAnimationFrame(trackTransition);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("scroll", sync, true);
      window.removeEventListener("resize", sync);
    };
  }, [activeSlotEl, ytId, p.expanded]);

  if (!ytId || !p.displayTrack) return null;

  return (
    <div
      ref={shellRef}
      aria-hidden={!isDocked}
      className="fixed top-0 left-0 overflow-hidden bg-surface"
      style={{
        width: 1,
        height: 1,
        opacity: 0.001,
        pointerEvents: "none",
        zIndex: -1,
        willChange: "transform, width, height",
      }}
    >
      {p.displayTrack.art && (
        <img
          src={p.displayTrack.art}
          alt=""
          className="pointer-events-none absolute inset-0 size-full object-cover"
          referrerPolicy="no-referrer"
        />
      )}
      <div ref={p.hostRef} className="absolute inset-0 z-10">
        <iframe
          key={ytId}
          title={`${p.displayTrack.title} on YouTube`}
          src={`https://www.youtube.com/embed/${ytId}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1${typeof window === "undefined" ? "" : `&origin=${encodeURIComponent(window.location.origin)}`}`}
          className="size-full border-0"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          onLoad={(e) => {
            const frame = e.currentTarget.contentWindow;
            frame?.postMessage(JSON.stringify({ event: "listening" }), "*");
            if (p.playing) {
              frame?.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: [] }), "*");
            }
          }}
        />
      </div>
      {isCardMode && (
        <>
          <div
            aria-hidden="true"
            className="holo-video-glare pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
          />
          <div
            aria-hidden="true"
            className="holo-video-rim pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
          />
        </>
      )}
    </div>
  );
}

export function MiniPlayer() {
  const p = usePlayer();
  if (!p.track) return null;
  const pct = p.duration > 0 ? Math.min(100, (p.position / p.duration) * 100) : 0;
  return (
    <div className="glass relative mx-3 mb-2 overflow-hidden rounded-2xl">
      <div className="flex items-center gap-3 p-2">
        <button
          type="button"
          onClick={() => p.open()}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
          aria-label={`Open statistics for ${p.track.title}`}
        >
          <div className={cn("size-11 shrink-0 overflow-hidden rounded-lg", p.playing && "spin-disc rounded-full")}>
            <CoverArt track={p.track} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{p.track.title}</p>
            <p className="truncate text-xs text-muted">{p.track.artist}</p>
          </div>
        </button>
        <StrandsPlayButton
          playing={p.playing}
          onClick={p.toggle}
          aria-label={p.playing ? "Stop" : "Play"}
        />
        <button
          type="button"
          onClick={p.next}
          aria-label="Next track"
          className="flex size-11 items-center justify-center rounded-full"
        >
          <SkipForward className="size-5" />
        </button>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-surface-2">
        <div
          className="sparkle-bar sparkle-bar-cyan h-full rounded-r-full transition-[width] duration-200"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function FullPlayer() {
  const p = usePlayer();
  const { registerShare, stats } = useHype();
  const t = p.track;

  async function share() {
    if (!t) return;
    const text = `Listen to “${t.title}” by ${t.artist} on Hype4Pi`;
    try {
      if (navigator.share) await navigator.share({ title: t.title, text });
      else await navigator.clipboard.writeText(text);
      registerShare();
      toast.success("Shared. +5 HYPE4PI");
    } catch {
      /* dismissed */
    }
  }

  const upNext = t ? p.queue.filter((x) => x.id !== t.id).slice(0, 4) : [];

  if (!t) return null;

  const s = stats(t);
  const approvalPct = Math.round(s.approval * 100);

  return (
    <div
      role="dialog"
      aria-label="Track statistics"
      aria-hidden={!p.expanded}
      inert={!p.expanded ? true : undefined}
      className={cn(
        "fixed inset-0 z-50 overflow-y-auto bg-bg transition-transform duration-300 ease-out",
        p.expanded ? "translate-y-0" : "pointer-events-none translate-y-full",
      )}
    >
      <div className="relative mx-auto flex min-h-full max-w-xl flex-col gap-3.5 px-3.5 pb-28 pt-3 sm:gap-5 sm:px-5 sm:pt-4">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={p.close}
            aria-label="Back to player"
            className="glass flex size-10 items-center justify-center rounded-full sm:size-11"
          >
            <ChevronDown className="size-5" />
          </button>
          <p className="type-meta inline-flex items-center gap-1.5 font-semibold text-gold">
            <BarChart3 className="size-3.5" aria-hidden />
            Statistics
          </p>
          <button
            type="button"
            onClick={share}
            aria-label="Share track"
            className="glass flex size-10 items-center justify-center rounded-full sm:size-11"
          >
            <Share2 className="size-5" />
          </button>
        </header>

        {p.hasVideo ? (
          <div
            ref={p.setStatsSlot}
            className="aspect-video w-full overflow-hidden rounded-[14px] border border-white/10 bg-surface sm:rounded-[20px]"
          />
        ) : (
          <div className="space-y-3">
            <div className="mx-auto aspect-square max-w-xs overflow-hidden rounded-card">
              <CoverArt track={t} />
            </div>
            <p className="type-meta text-center text-muted">
              No YouTube stream on this track. Playback is the video itself.
            </p>
          </div>
        )}

        <div className="space-y-1.5">
          <p className="type-meta flex items-center gap-2 text-muted">
            <span>{t.kind}</span>
            {s.minted && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-gold">NFT edition</span>
              </>
            )}
          </p>
          <h2 className="type-display text-fg">{t.title}</h2>
          <p className="type-body font-medium text-muted">{t.artist}</p>
        </div>

        <section aria-label="Track statistics" className="glass space-y-4 rounded-card p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-fg">Performance & Pool</h3>
            <PeekRating
              value={Math.round(Math.min(1, Math.max(0, s.approval)) * 5)}
              readOnly
              showTip={false}
              shape="bolt"
              size={15}
              lift={1}
              activeColor="#f0c14a"
              idleColor="#3a3458"
              ariaLabel={`${t.title} community score`}
            />
          </div>

          <ApprovalBar stats={s} />

          <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl bg-surface-2/80 p-3">
              <dt className="type-meta flex items-center gap-1.5 text-muted">
                <Headphones className="size-3.5 text-cyan" aria-hidden />
                Views
              </dt>
              <dd className="font-display mt-1 text-xl font-bold tabular-nums text-fg">
                {s.listens.toLocaleString("en")}
              </dd>
            </div>
            <div className="rounded-xl bg-surface-2/80 p-3">
              <dt className="type-meta text-muted">Approval</dt>
              <dd className="font-display mt-1 text-xl font-bold tabular-nums text-cyan">
                {approvalPct}%
              </dd>
            </div>
            <div className="rounded-xl bg-surface-2/80 p-3">
              <dt className="type-meta flex items-center gap-1.5 text-muted">
                <Users className="size-3.5 text-violet" aria-hidden />
                Holders
              </dt>
              <dd className="font-display mt-1 text-xl font-bold tabular-nums text-fg">
                {s.holders}
              </dd>
            </div>
            <div className="rounded-xl bg-surface-2/80 p-3">
              <dt className="type-meta text-muted">Quorum weight</dt>
              <dd className="font-display mt-1 text-lg font-bold tabular-nums text-fg">
                {s.yes} / {s.total}
              </dd>
            </div>
            <div className="rounded-xl bg-surface-2/80 p-3">
              <dt className="type-meta flex items-center gap-1.5 text-muted">
                <Coins className="size-3.5 text-gold" aria-hidden />
                60% Pool
              </dt>
              <dd className="font-display mt-1 text-lg font-bold tabular-nums text-gold">
                {formatPi(s.pool)} π
              </dd>
            </div>
            <div className="rounded-xl bg-surface-2/80 p-3">
              <dt className="type-meta text-muted">Per holder</dt>
              <dd className="font-display mt-1 text-lg font-bold tabular-nums text-fg">
                {formatPi(s.poolShare)} π
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
            <span className="tabular-nums">Modeled revenue: {formatPi(s.revenue)} π</span>
            <span className="tabular-nums">{compact(t.shares)} shares</span>
          </div>
        </section>

        <TrackCopyPanel track={t} />

        {upNext.length > 0 && (
          <section aria-label="Up next" className="space-y-2">
            <h3 className="text-sm font-semibold text-muted">Up next</h3>
            {upNext.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => p.play(n, p.queue)}
                className="glass flex w-full items-center gap-3 rounded-2xl p-2 text-left"
              >
                <div className="size-11 shrink-0 overflow-hidden rounded-lg">
                  <CoverArt track={n} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{n.title}</p>
                  <p className="truncate text-xs text-muted">{n.artist}</p>
                </div>
              </button>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
