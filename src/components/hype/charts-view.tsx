import { Headphones, Pause, Play, ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import PeekRating from "@/components/bits/PeekRating";
import { compact, type Track } from "@/lib/hype-data";
import { useHype } from "@/lib/hype-store";
import { cn } from "@/lib/utils";
import { ApprovalBar } from "./approval-bar";
import { CoverArt } from "./cover-art";
import { ElectricMark } from "./motion";
import { usePlayer } from "./player";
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

function TrackRow({ track, queue, rank }: { track: Track; queue: Track[]; rank: number }) {
  const { stats } = useHype();
  const player = usePlayer();
  const active = player.track?.id === track.id;
  const isPlaying = active && player.playing;
  const s = stats(track);
  return (
    <div className={cn("glass flex items-center gap-3 rounded-2xl p-2.5", active && "border-cyan/50")}>
      <span className={cn("w-5 text-center text-sm font-semibold tabular-nums", rank === 1 ? "text-gold" : "text-muted")}>{rank}</span>
      <button type="button" onClick={() => player.play(track, queue, true)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={`Open ${track.title}`}>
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
        onClick={() => (active ? player.toggle() : player.play(track, queue))}
        aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-cyan text-cyan-ink transition-transform duration-150 active:scale-[0.96]"
      >
        {isPlaying ? <Pause className="size-5" /> : <Play className="size-5 translate-x-px" />}
      </button>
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
        <button type="button" onClick={() => player.play(track, [track], true)} aria-label={`Preview ${track.title}`} className="relative size-16 shrink-0 overflow-hidden rounded-xl">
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
          <button type="button" onClick={() => cast("up")} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-cyan font-semibold text-cyan-ink transition-transform duration-150 active:scale-[0.96]">
            <ThumbsUp className="size-4" /> Hype +{voteWeight}
          </button>
          <button type="button" onClick={() => cast("down")} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-surface-2 font-medium transition-transform duration-150 active:scale-[0.96]">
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

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-card border border-white/10 bg-bg/25">
        <div className="grid grid-cols-[7.25rem_minmax(0,1fr)] items-center gap-1 py-2 pr-3 sm:grid-cols-[11rem_minmax(0,1fr)] sm:py-3 sm:pr-5">
          <div className="h-32 sm:h-40">
            <ElectricMark />
          </div>
          <div className="relative min-w-0 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <h1 className="type-display text-fg">
                Hype<span className="glow-gold text-gold">4</span>Pi
              </h1>
              <span className="type-meta hidden items-center gap-2 text-muted sm:flex">
                <span className="font-semibold text-gold">@{pioneer.username}</span>
              </span>
            </div>
            <p className="type-body max-w-md text-fg/85">The stream is the YouTube video. 70% weighted approval mints the edition.</p>
          </div>
        </div>
      </section>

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

      <div role="tablist" aria-label="Library" className="grid grid-cols-2 rounded-2xl bg-surface p-1">
        {(
          [
            ["charts", "Charts"],
            ["vote", `Vote · ${voting.length}`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={pane === id}
            onClick={() => onPane(id)}
            className={cn("h-11 rounded-xl text-sm font-semibold transition-colors", pane === id ? "bg-surface-2 text-fg" : "text-muted")}
          >
            {label}
          </button>
        ))}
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
