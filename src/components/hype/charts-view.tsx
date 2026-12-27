import { useEffect } from "react";
import { ArrowRight, BarChart3, Headphones, ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import HoloCard from "@/components/bits/HoloCard";
import PeekRating from "@/components/bits/PeekRating";
import { StrandsPlayButton } from "@/components/bits/StrandsPlayButton";
import { compact, parseYouTubeId, type Track } from "@/lib/hype-data";
import { useHype } from "@/lib/hype-store";
import { cn } from "@/lib/utils";
import { ApprovalBar } from "./approval-bar";
import { CoverArt } from "./cover-art";
import { ElectricMark } from "./motion";
import { TrackCopyPanel, usePlayer } from "./player";
import { Equalizer } from "./visualizer";

function CommunityScore({ approval, label }: { approval: number; label: string }) {
  return (
    <PeekRating
      value={Math.round(Math.min(1, Math.max(0, approval)) * 5)}
      readOnly
      showTip={false}
      shape="bolt"
      size={15}
      lift={1}
      activeColor="#f0c14a"
      idleColor="#3a3458"
      ariaLabel={label}
    />
  );
}

function FeaturedHoloCard({ queue }: { queue: Track[] }) {
  const { stats } = useHype();
  const player = usePlayer();
  const active = player.displayTrack;

  if (!active) return null;

  const s = stats(active);
  const isPlaying = player.track?.id === active.id && player.playing;
  const hasVideo = Boolean(parseYouTubeId(active.youtubeUrl));

  return (
    <section
      aria-label="Featured player"
      className="glass mx-auto w-full max-w-[360px] space-y-2.5 rounded-[18px] p-2.5 sm:max-w-[520px] sm:space-y-3.5 sm:rounded-card sm:p-3.5 lg:max-w-[620px]"
    >
      {hasVideo ? (
        <HoloCard
          overlay
          preset="rainbow"
          width="100%"
          aspectRatio={16 / 9}
          radius={14}
          tiltMax={3.5}
          hoverScale={1}
          foilColor="#d9ecff"
          glare={0.32}
          edgeSparkle={0.9}
          frame={2}
          alt={`${active.title} holographic video player`}
          className="mx-auto w-full"
        >
          <div ref={player.setCardSlot} className="size-full overflow-hidden rounded-[14px] bg-surface" />
        </HoloCard>
      ) : (
        <HoloCard
          image={active.art}
          preset="cosmos"
          width="100%"
          aspectRatio={16 / 9}
          radius={14}
          tiltMax={6}
          hoverScale={1.01}
          foilColor="#e2e6ec"
          glare={0.45}
          edgeSparkle={0.85}
          frame={2.5}
          alt={`${active.title} holographic cover`}
          className="mx-auto w-full"
        >
          {!active.art && <CoverArt track={active} />}
        </HoloCard>
      )}

      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1">
          <div className="type-meta flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-muted sm:text-xs">
            <span>{active.kind}</span>
            {s.minted && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-gold">NFT edition</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-cyan">
              <Headphones className="size-3" aria-hidden />
              {compact(s.listens)} views
            </span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <h2 className="font-display truncate text-base font-extrabold leading-tight text-fg sm:text-xl">
              {active.title}
            </h2>
            {isPlaying && <Equalizer />}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <p className="type-meta text-[11px] text-muted sm:text-xs">{active.artist}</p>
            <CommunityScore approval={s.approval} label={`${active.title} community score`} />
          </div>
        </div>
        <StrandsPlayButton
          playing={isPlaying}
          onClick={() => (player.track?.id === active.id ? player.toggle() : player.play(active, queue))}
          aria-label={isPlaying ? `Stop ${active.title}` : `Play ${active.title}`}
        />
      </div>

      <TrackCopyPanel track={active} compactMode />

      <button
        type="button"
        onClick={() => player.open(active, queue)}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-cyan/45 bg-surface-2/90 text-[13px] font-bold text-fg transition-all duration-150 hover:border-cyan hover:text-cyan active:scale-[0.98] sm:h-11 sm:text-sm"
      >
        <BarChart3 className="size-4 text-gold" aria-hidden />
        <span>Statistics</span>
        <ArrowRight className="size-4 text-cyan" aria-hidden />
      </button>
    </section>
  );
}

function TrackRow({ track, queue, rank }: { track: Track; queue: Track[]; rank: number }) {
  const { stats } = useHype();
  const player = usePlayer();
  const active = player.displayTrack?.id === track.id;
  const isPlaying = player.track?.id === track.id && player.playing;
  const s = stats(track);
  return (
    <div className={cn("glass flex items-center gap-3 rounded-2xl p-2.5", active && "border-cyan/50")}>
      <span className={cn("w-5 text-center text-sm font-semibold tabular-nums", rank === 1 ? "text-gold" : "text-muted")}>
        {rank}
      </span>
      <button
        type="button"
        onClick={() => {
          player.play(track, queue);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
        aria-label={`Load ${track.title} in HoloCard player`}
      >
        <div className="size-14 shrink-0 overflow-hidden rounded-xl">
          <CoverArt track={track} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className={cn("truncate text-sm font-semibold", active && "text-cyan")}>{track.title}</p>
            {isPlaying && <Equalizer />}
          </div>
          <p className="type-meta truncate text-muted">{track.artist}</p>
          <div className="type-meta mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-muted">
            <span>{track.kind}</span>
            <span aria-hidden="true">·</span>
            <CommunityScore approval={s.approval} label={`${track.title} community score`} />
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Headphones className="size-3" aria-hidden />
              {compact(s.listens)}
            </span>
          </div>
        </div>
      </button>
      <button
        type="button"
        onClick={() => player.open(track, queue)}
        aria-label={`Statistics for ${track.title}`}
        className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-surface-2/80 text-muted transition-colors hover:border-cyan/50 hover:text-cyan"
      >
        <BarChart3 className="size-4" />
      </button>
      <StrandsPlayButton
        playing={isPlaying}
        onClick={() => (player.track?.id === track.id ? player.toggle() : player.play(track, queue))}
        aria-label={isPlaying ? `Stop ${track.title}` : `Play ${track.title}`}
      />
    </div>
  );
}

function VoteCard({ track }: { track: Track }) {
  const { stats, vote, profile, voteWeight } = useHype();
  const player = usePlayer();
  const s = stats(track);
  const mine = profile.votes[track.id];
  const close = !track.user && s.total + voteWeight >= 100 && (s.yes + voteWeight) / (s.total + voteWeight) >= 0.7;

  function cast(dir: "up" | "down") {
    const res = vote(track.id, dir);
    if (!res) return;
    if (!res.minted) toast(dir === "up" ? "Vote counted." : "Pass recorded.");
  }

  return (
    <article className="glass space-y-3 rounded-2xl p-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => player.play(track, [track], true)}
          aria-label={`Preview ${track.title}`}
          className="relative size-16 shrink-0 overflow-hidden rounded-xl"
        >
          <CoverArt track={track} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{track.title}</p>
          <p className="truncate text-xs text-muted">{track.artist}</p>
          <p className="mt-1 line-clamp-2 text-xs text-muted">{track.description}</p>
        </div>
      </div>
      <ApprovalBar stats={s} />
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-muted">Community</span>
        <CommunityScore approval={s.approval} label={`${track.title} community score`} />
      </div>
      {track.user ? (
        <p className="text-xs text-muted">Your submission. Pioneers vote; you can’t vote on your own track.</p>
      ) : mine ? (
        <p className="text-xs font-medium text-cyan">
          You voted {mine.dir === "up" ? "to mint" : "to pass"} · weight {mine.w}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => cast("up")}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-cyan font-semibold text-cyan-ink transition-transform duration-150 active:scale-[0.96]"
          >
            <ThumbsUp className="size-4" /> Hype +{voteWeight}
          </button>
          <button
            type="button"
            onClick={() => cast("down")}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-surface-2 font-medium transition-transform duration-150 active:scale-[0.96]"
          >
            <ThumbsDown className="size-4" /> Pass
          </button>
        </div>
      )}
      {close && !mine && !track.user && (
        <p className="text-xs text-gold">A yes from you crosses quorum and the 70% line.</p>
      )}
    </article>
  );
}

export function ChartsView({ pane, onPane }: { pane: "charts" | "vote"; onPane: (p: "charts" | "vote") => void }) {
  const { minted, voting, pioneer, voteWeight } = useHype();
  const { setFeaturedTrack } = usePlayer();

  useEffect(() => {
    const hero = minted.find((t) => parseYouTubeId(t.youtubeUrl)) ?? minted[0] ?? null;
    setFeaturedTrack(hero, minted);
  }, [minted, setFeaturedTrack]);

  return (
    <div className="space-y-3.5 sm:space-y-5">
      <section className="relative overflow-hidden rounded-card border border-white/10 bg-bg/25">
        <div className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-1 py-1.5 pr-3 sm:grid-cols-[11rem_minmax(0,1fr)] sm:py-3 sm:pr-5">
          <div className="h-24 sm:h-40">
            <ElectricMark />
          </div>
          <div className="relative min-w-0 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <h1 className="type-display relative inline-flex items-baseline pb-1">
                <span className="hype-wordmark-text">Hype</span>
                <span className="hype-four-gold mx-0.5 font-extrabold">4</span>
                <span className="hype-wordmark-text">Pi</span>
                <span aria-hidden="true" className="hype-wordmark-underline" />
              </h1>
              <span className="type-meta hidden items-center gap-2 text-muted sm:flex">
                <span className="font-semibold text-gold">@{pioneer.username}</span>
              </span>
            </div>
            <p className="font-display max-w-md bg-gradient-to-r from-cyan via-fg to-gold-soft bg-clip-text text-sm leading-snug font-semibold tracking-[0.015em] text-transparent sm:text-[0.95rem]">
              Stream YouTube drops. Vote with Pi weight. Mint the next edition.
            </p>
          </div>
        </div>
      </section>

      <FeaturedHoloCard queue={minted} />

      <dl className="grid grid-cols-3 gap-2 text-center">
        {[
          ["70%", "to mint"],
          ["60%", "to holders"],
          [`+${voteWeight}`, "your weight"],
        ].map(([k, v], idx) => (
          <div key={v} className="glass rounded-2xl px-2 py-3">
            <dt className={cn("font-display text-xl font-bold tabular-nums", idx === 1 ? "text-gold" : "text-cyan")}>{k}</dt>
            <dd className="type-meta text-muted">{v}</dd>
          </div>
        ))}
      </dl>

      <div role="tablist" aria-label="Library" className="grid grid-cols-2 gap-2.5 rounded-2xl border border-white/8 bg-bg/55 p-1.5 backdrop-blur-md">
        {(
          [
            ["charts", "Charts"],
            ["vote", `Vote · ${voting.length}`],
          ] as const
        ).map(([id, label]) => {
          const active = pane === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onPane(id)}
              className={cn(
                "relative flex h-12 items-center justify-center gap-2 overflow-hidden rounded-xl border text-sm font-bold tracking-wide transition-all duration-150 ease-out active:translate-y-[2px]",
                active
                  ? "border-cyan/65 bg-gradient-to-b from-cyan/24 via-surface-2 to-violet/22 text-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_3px_0_rgba(6,44,42,0.92),0_0_20px_rgba(62,240,224,0.26)] active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.45),0_1px_0_rgba(6,44,42,0.9)]"
                  : "border-white/14 bg-gradient-to-b from-surface-2/85 to-surface/95 text-muted shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_3px_0_rgba(0,0,0,0.5),0_6px_14px_rgba(0,0,0,0.28)] hover:-translate-y-px hover:border-cyan/40 hover:text-fg hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_0_rgba(0,0,0,0.52),0_0_14px_rgba(62,240,224,0.16)] active:shadow-[inset_0_2px_5px_rgba(0,0,0,0.5),0_1px_0_rgba(0,0,0,0.45)]",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full transition-all duration-150",
                  active
                    ? "bg-cyan shadow-[0_0_8px_rgba(62,240,224,0.95)]"
                    : "bg-white/25",
                )}
              />
              <span>{label}</span>
              {active && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-cyan to-transparent"
                />
              )}
            </button>
          );
        })}
      </div>

      {pane === "charts" ? (
        <div className="space-y-3">
          {minted.map((t, i) => (
            <TrackRow key={t.id} track={t} queue={minted} rank={i + 1} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted">
            A track mints when yes-weight is at least 70% and total weight reaches 100. Weight starts at 5 and grows by 3 for every edition you hold.
          </p>
          {voting.length === 0 ? (
            <p className="glass rounded-2xl p-6 text-sm text-muted">The ring is clear. Drop a track to open a new vote.</p>
          ) : (
            voting.map((t) => <VoteCard key={t.id} track={t} />)
          )}
        </div>
      )}
    </div>
  );
}
