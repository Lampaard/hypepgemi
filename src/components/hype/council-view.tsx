import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { formatPi, POOL_SHARE } from "@/lib/hype-data";
import { useHype } from "@/lib/hype-store";
import { ApprovalBar } from "./approval-bar";
import { CoverArt } from "./cover-art";
import { GlitchTitle, PageEnter } from "./motion";

export function CouncilView() {
  const { tracks, removedTracks, voting, minted, stats, forceMint, removeTrack, restoreTrack, allocateReward, profile } = useHype();
  const [tab, setTab] = useState<"votes" | "revenue" | "rewards" | "moderate">("votes");
  const [trackId, setTrackId] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [pendingRemove, setPendingRemove] = useState<string | null>(null);
  const poolTotal = minted.reduce((sum, t) => sum + stats(t).pool, 0);
  const doomed = tracks.find((t) => t.id === pendingRemove);

  function reward(e: FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    const target = trackId || minted[0]?.id;
    if (!target || !Number.isFinite(value) || value <= 0 || value > 100000) {
      toast.error("Pick a minted track and an amount from 1 to 100,000.");
      return;
    }
    allocateReward(target, value, note.trim().slice(0, 80));
    toast.success(`Allocated ${value} HYPE4PI`);
    setAmount("");
    setNote("");
  }

  return (
    <PageEnter className="space-y-5">
      <header>
        <GlitchTitle text="Council" />
        <p className="mt-1 text-sm text-muted">
          Demo seat for this browser. On mainnet, mint overrides and pool sends need 3 of 5 signatures. Changes stay on this device.
        </p>
      </header>

      <div className="grid grid-cols-4 rounded-2xl bg-surface p-1 text-xs font-semibold">
        {(
          [
            ["votes", "Votes"],
            ["revenue", "Pools"],
            ["rewards", "Rewards"],
            ["moderate", "Mod"],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={`h-11 rounded-xl ${tab === id ? "bg-surface-2" : "text-muted"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "votes" && (
        <div className="space-y-3">
          {voting.length === 0 && <p className="text-sm text-muted">No open votes.</p>}
          {voting.map((t) => (
            <article key={t.id} className="glass space-y-3 rounded-2xl p-3">
              <div className="flex items-center gap-3">
                <div className="size-11 shrink-0 overflow-hidden rounded-lg">
                  <CoverArt track={t} />
                </div>
                <p className="min-w-0 flex-1 truncate font-semibold">{t.title}</p>
              </div>
              <ApprovalBar stats={stats(t)} />
              <button
                type="button"
                className="h-11 w-full rounded-xl bg-surface-2 text-sm font-semibold"
                onClick={() => {
                  forceMint(t.id);
                  toast.success(`“${t.title}” minted by council`);
                }}
              >
                Mint now
              </button>
            </article>
          ))}
        </div>
      )}

      {tab === "revenue" && (
        <div className="space-y-3">
          <div className="glass rounded-2xl p-4">
            <p className="text-xs text-muted">Holder pools ({POOL_SHARE * 100}% of modeled revenue)</p>
            <p className="font-display text-3xl font-bold text-gold tabular-nums">{formatPi(poolTotal)} π</p>
          </div>
          {minted.map((t) => {
            const s = stats(t);
            return (
              <div key={t.id} className="glass flex items-center gap-3 rounded-2xl p-3">
                <div className="size-11 shrink-0 overflow-hidden rounded-lg">
                  <CoverArt track={t} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{t.title}</p>
                  <p className="text-xs text-muted tabular-nums">{formatPi(s.revenue)} π gross</p>
                </div>
                <p className="text-sm font-bold text-gold tabular-nums">{formatPi(s.pool)} π</p>
              </div>
            );
          })}
        </div>
      )}

      {tab === "rewards" && (
        <div className="space-y-3">
          <form onSubmit={reward} className="glass space-y-3 rounded-2xl p-4">
            <label className="block space-y-2 text-sm">
              <span>Track</span>
              <select
                value={trackId || minted[0]?.id || ""}
                onChange={(e) => setTrackId(e.target.value)}
                className="h-12 w-full rounded-xl border border-line bg-surface-2 px-3"
              >
                {minted.map((t) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-2 text-sm">
              <span>HYPE4PI amount</span>
              <input value={amount} inputMode="decimal" onChange={(e) => setAmount(e.target.value)} placeholder="250" className="h-12 w-full rounded-xl border border-line bg-surface-2 px-3" />
            </label>
            <label className="block space-y-2 text-sm">
              <span>Note</span>
              <input value={note} maxLength={80} onChange={(e) => setNote(e.target.value)} placeholder="Weekly top track" className="h-12 w-full rounded-xl border border-line bg-surface-2 px-3" />
            </label>
            <button type="submit" className="h-11 w-full rounded-xl bg-cyan font-semibold text-cyan-ink">Allocate reward</button>
          </form>
          {profile.rewards.map((r) => {
            const t = tracks.find((x) => x.id === r.trackId);
            return (
              <div key={r.id} className="glass flex items-center justify-between rounded-2xl p-3 text-sm">
                <span className="min-w-0 truncate">{t?.title ?? "Track"} <span className="text-xs text-muted">{r.note}</span></span>
                <span className="font-semibold text-gold tabular-nums">+{r.amount}</span>
              </div>
            );
          })}
        </div>
      )}

      {tab === "moderate" && (
        <div className="space-y-3">
          {tracks.map((t) => (
            <div key={t.id} className="glass flex items-center gap-3 rounded-2xl p-3">
              <div className="size-11 shrink-0 overflow-hidden rounded-lg">
                <CoverArt track={t} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{t.title}</p>
                <p className="truncate text-xs text-muted">{t.artist}</p>
              </div>
              <button type="button" onClick={() => setPendingRemove(t.id)} className="h-10 rounded-lg bg-danger px-3 text-xs font-semibold text-fg">
                Remove
              </button>
            </div>
          ))}
          {removedTracks.length > 0 && <h2 className="pt-2 text-sm font-semibold text-muted">Removed</h2>}
          {removedTracks.map((t) => (
            <div key={t.id} className="glass flex items-center gap-3 rounded-2xl p-3 opacity-70">
              <div className="size-11 shrink-0 overflow-hidden rounded-lg">
                <CoverArt track={t} />
              </div>
              <p className="min-w-0 flex-1 truncate text-sm">{t.title}</p>
              <button type="button" onClick={() => restoreTrack(t.id)} className="h-10 rounded-lg bg-surface-2 px-3 text-xs font-semibold">
                Restore
              </button>
            </div>
          ))}
        </div>
      )}

      {doomed && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-bg/70 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="remove-title">
          <div className="glass w-full max-w-sm space-y-4 rounded-card p-5">
            <h2 id="remove-title" className="font-display text-xl font-bold">Remove “{doomed.title}”?</h2>
            <p className="text-sm text-muted">It leaves the charts, the ring and the player. You can restore it here.</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setPendingRemove(null)} className="h-11 rounded-xl bg-surface-2 font-semibold">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  removeTrack(doomed.id);
                  setPendingRemove(null);
                }}
                className="h-11 rounded-xl bg-danger font-semibold text-fg"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </PageEnter>
  );
}
