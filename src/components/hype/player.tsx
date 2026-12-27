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
import { ChevronDown, Share2, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";
import { formatTime, parseYouTubeId, type Track } from "@/lib/hype-data";
import { useHype } from "@/lib/hype-store";
import { cn } from "@/lib/utils";
import { StrandsPlayButton } from "@/components/bits/StrandsPlayButton";
import { CoverArt } from "./cover-art";

interface PlayerContextValue {
  track: Track | null;
  queue: Track[];
  playing: boolean;
  position: number;
  duration: number;
  volume: number;
  expanded: boolean;
  hasVideo: boolean;
  hostRef: RefObject<HTMLDivElement | null>;
  play: (track: Track, queue?: Track[], expand?: boolean) => void;
  toggle: () => void;
  seek: (seconds: number) => void;
  next: () => void;
  prev: () => void;
  setVolume: (v: number) => void;
  open: () => void;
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

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { registerPlay, registerView } = useHype();
  const [track, setTrack] = useState<Track | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const [expanded, setExpanded] = useState(false);

  const hostRef = useRef<HTMLDivElement | null>(null);
  const nextRef = useRef<() => void>(() => {});

  const ytId = parseYouTubeId(track?.youtubeUrl);

  const next = useCallback(() => {
    if (!track || queue.length === 0) return;
    const i = queue.findIndex((t) => t.id === track.id);
    const target = queue[(i + 1) % queue.length];
    setTrack(target);
    setPlaying(canStream(target));
    if (canStream(target)) registerPlay(target.id);
  }, [track, queue, registerPlay]);
  nextRef.current = next;

  const prev = useCallback(() => {
    if (!track || queue.length === 0) return;
    if (position > 4) {
      setPosition(0);
      postToVideo(hostRef.current, "seekTo", [0, true]);
      return;
    }
    const i = queue.findIndex((t) => t.id === track.id);
    const target = queue[(i - 1 + queue.length) % queue.length];
    setTrack(target);
    setPlaying(canStream(target));
    if (canStream(target)) registerPlay(target.id);
  }, [track, queue, position, registerPlay]);

  const play = useCallback(
    (t: Track, q?: Track[], expand?: boolean) => {
      setTrack(t);
      if (q) setQueue(q);
      else setQueue((cur) => (cur.some((x) => x.id === t.id) ? cur : [t]));
      const stream = canStream(t);
      setPlaying(stream);
      if (stream) registerPlay(t.id);
      if (expand) {
        setExpanded(true);
        registerView();
      }
      if (!stream) toast("Streaming is the YouTube video. This track has no link.");
    },
    [registerPlay, registerView],
  );

  const toggle = useCallback(() => setPlaying((p) => !p), []);
  const seek = useCallback((s: number) => {
    setPosition(s);
    postToVideo(hostRef.current, "seekTo", [s, true]);
  }, []);
  const setVolume = useCallback((v: number) => setVolumeState(v), []);
  const open = useCallback(() => {
    setExpanded(true);
    registerView();
  }, [registerView]);
  const close = useCallback(() => setExpanded(false), []);

  useEffect(() => {
    setPosition(0);
    setDuration(track?.duration ?? 0);
  }, [track, ytId]);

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
      if (data.info.playerState === 0) nextRef.current();
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (!ytId) return;
    postToVideo(hostRef.current, playing ? "playVideo" : "pauseVideo");
  }, [playing, ytId]);

  useEffect(() => {
    postToVideo(hostRef.current, "setVolume", [Math.round(volume * 100)]);
  }, [volume, ytId]);

  const value = useMemo<PlayerContextValue>(
    () => ({
      track,
      queue,
      playing,
      position,
      duration,
      volume,
      expanded,
      hasVideo: !!ytId,
      hostRef,
      play,
      toggle,
      seek,
      next,
      prev,
      setVolume,
      open,
      close,
    }),
    [track, queue, playing, position, duration, volume, expanded, ytId, play, toggle, seek, next, prev, setVolume, open, close],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
}

export function MiniPlayer() {
  const p = usePlayer();
  if (!p.track) return null;
  const pct = p.duration > 0 ? (p.position / p.duration) * 100 : 0;
  return (
    <div className="glass relative mx-3 mb-2 overflow-hidden rounded-2xl">
      <div className="flex items-center gap-3 p-2">
        <button type="button" onClick={p.open} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={`Open ${p.track.title}`}>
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
        <button type="button" onClick={p.next} aria-label="Next track" className="flex size-11 items-center justify-center rounded-full">
          <SkipForward className="size-5" />
        </button>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-surface-2">
        <div className="sparkle-bar sparkle-bar-cyan h-full rounded-r-full transition-[width] duration-200" style={{ width: `${pct}%` }} />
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

  const [copyTab, setCopyTab] = useState<"description" | "lyrics" | "pios">("description");
  const upNext = t ? p.queue.filter((x) => x.id !== t.id).slice(0, 4) : [];
  const hasRealLyrics = Boolean(t?.lyrics && t.lyrics !== "No lyrics were written in the video description.");

  useEffect(() => {
    setCopyTab("description");
  }, [t?.id]);

  if (!t) return null;

  return (
    <div
      role="dialog"
      aria-label="Now playing"
      aria-hidden={!p.expanded}
      inert={!p.expanded ? true : undefined}
      className={cn(
        "fixed inset-0 z-50 overflow-y-auto bg-bg transition-transform duration-300 ease-out",
        p.expanded ? "translate-y-0" : "pointer-events-none translate-y-full",
      )}
    >
      <div className="relative mx-auto flex min-h-full max-w-xl flex-col gap-5 px-5 pb-10 pt-4">
        <header className="flex items-center justify-between">
          <button type="button" onClick={p.close} aria-label="Collapse player" className="glass flex size-11 items-center justify-center rounded-full">
            <ChevronDown className="size-5" />
          </button>
          <p className="type-meta font-semibold text-muted">Now playing</p>
          <button type="button" onClick={share} aria-label="Share track" className="glass flex size-11 items-center justify-center rounded-full">
            <Share2 className="size-5" />
          </button>
        </header>

        <div className="relative">
          <div className={cn("relative aspect-video overflow-hidden rounded-card bg-surface", !p.hasVideo && "hidden")}>
            {t.art && <img src={t.art} alt="" className="absolute inset-0 size-full object-cover" referrerPolicy="no-referrer" />}
            <div ref={p.hostRef} className="absolute inset-0">
              {p.hasVideo && (
                <iframe
                  key={parseYouTubeId(t.youtubeUrl)}
                  title={`${t.title} on YouTube`}
                  src={`https://www.youtube.com/embed/${parseYouTubeId(t.youtubeUrl)}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1${typeof window === "undefined" ? "" : `&origin=${encodeURIComponent(window.location.origin)}`}`}
                  className="size-full"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  onLoad={(e) => {
                    const frame = e.currentTarget.contentWindow;
                    frame?.postMessage(JSON.stringify({ event: "listening" }), "*");
                    frame?.postMessage(
                      JSON.stringify({ event: "command", func: p.playing ? "playVideo" : "pauseVideo", args: [] }),
                      "*",
                    );
                    frame?.postMessage(
                      JSON.stringify({ event: "command", func: "setVolume", args: [Math.round(p.volume * 100)] }),
                      "*",
                    );
                  }}
                />
              )}
            </div>
          </div>
          {!p.hasVideo && t && (
            <div className="space-y-3">
              <div className="mx-auto aspect-square max-w-xs overflow-hidden rounded-card">
                <CoverArt track={t} />
              </div>
              <p className="type-meta text-center text-muted">No YouTube stream on this track. Playback is the video itself.</p>
            </div>
          )}
        </div>

        {t && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <p className="type-meta flex items-center gap-2 text-muted">
                <span>{t.kind}</span>
                {stats(t).minted && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-gold">NFT edition</span>
                  </>
                )}
              </p>
              <h2 className="type-display text-fg">{t.title}</h2>
              <p className="type-body font-medium text-muted">{t.artist}</p>
            </div>

            <div className="space-y-3">
              <div role="tablist" aria-label="Track details" className="grid grid-cols-3 rounded-2xl bg-surface p-1">
                {(
                  [
                    ["description", "Description"],
                    ["lyrics", "Lyrics"],
                    ["pios", "PiOS notice"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={copyTab === id}
                    onClick={() => setCopyTab(id)}
                    className={cn(
                      "h-10 whitespace-nowrap rounded-xl px-2 text-xs font-semibold transition-colors",
                      copyTab === id ? "bg-surface-2 text-gold" : "text-muted hover:text-fg",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-line bg-surface/65 p-4">
                {copyTab === "description" && (
                  <div className="space-y-2">
                    <p className="type-body select-text whitespace-pre-wrap text-fg/90">{t.description}</p>
                  </div>
                )}

                {copyTab === "lyrics" && (
                  <div className="space-y-2">
                    {hasRealLyrics ? (
                      <div className="type-lyrics space-y-1.5 text-fg/92">
                        {(t.lyrics ?? "").split("\n").map((line, i) => {
                          const trimmed = line.trim();
                          if (!trimmed) return <div key={i} className="h-3" aria-hidden />;
                          const isMarker = /^\[[^\]]+\]$/.test(trimmed);
                          return (
                            <p
                              key={i}
                              className={cn(
                                isMarker && "pt-2 text-xs font-semibold tracking-wide text-gold",
                              )}
                            >
                              {trimmed}
                            </p>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="type-body text-muted">No lyrics were included in this video description.</p>
                        <p className="type-meta text-muted/85">
                          Hype4Pi displays only explicit lyrics provided by the uploader and does not substitute description text.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {copyTab === "pios" && (
                  <div className="space-y-2">
                    <p className="type-body select-text whitespace-pre-wrap text-fg/88">
                      {t.piosNotice || "No PiOS notice was included on the video."}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="relative flex h-4 items-center">
            <div className="pointer-events-none absolute inset-x-0 h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div
                className="sparkle-bar sparkle-bar-cyan h-full rounded-full"
                style={{ width: `${p.duration > 0 ? Math.min(100, (p.position / p.duration) * 100) : 0}%` }}
              />
            </div>
            <input
              aria-label="Seek"
              type="range"
              min={0}
              max={Math.max(p.duration, 1)}
              step={1}
              value={Math.min(p.position, Math.max(p.duration, 1))}
              onChange={(e) => p.seek(Number(e.target.value))}
              className="relative z-10 bg-transparent!"
            />
          </div>
          <div className="flex justify-between text-xs text-muted tabular-nums">
            <span>{formatTime(p.position)}</span>
            <span>{formatTime(p.duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6">
          <button type="button" onClick={p.prev} aria-label="Previous track" className="flex size-12 items-center justify-center rounded-full">
            <SkipBack className="size-6" />
          </button>
          <StrandsPlayButton
            variant="hero"
            playing={p.playing}
            onClick={p.toggle}
            aria-label={p.playing ? "Stop" : "Play"}
          />
          <button type="button" onClick={p.next} aria-label="Next track" className="flex size-12 items-center justify-center rounded-full">
            <SkipForward className="size-6" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button type="button" aria-label={p.volume === 0 ? "Unmute" : "Mute"} onClick={() => p.setVolume(p.volume === 0 ? 0.7 : 0)}>
            {p.volume === 0 ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
          </button>
          <input
            aria-label="Volume"
            type="range"
            min={0}
            max={100}
            value={Math.round(p.volume * 100)}
            onChange={(e) => p.setVolume(Number(e.target.value) / 100)}
          />
        </div>

        {upNext.length > 0 && (
          <section aria-label="Up next" className="space-y-2">
            <h3 className="text-sm font-semibold text-muted">Up next</h3>
            {upNext.map((n) => (
              <button key={n.id} type="button" onClick={() => p.play(n, p.queue)} className="glass flex w-full items-center gap-3 rounded-2xl p-2 text-left">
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
