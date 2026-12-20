import { Lock, Play, Vault } from "lucide-react";
import { toast } from "sonner";
import { formatPi, POOL_SHARE } from "@/lib/hype-data";
import { buildPaymentIntent } from "@/lib/pi-sdk";
import { useHype } from "@/lib/hype-store";
import { CoverArt } from "./cover-art";
import { GlitchTitle, PageEnter, StrandOrb } from "./motion";
import { usePlayer } from "./player";

export function VaultView({ onVote }: { onVote: () => void }) {
  const { owned, stats, pioneer, recordIntent } = useHype();
  const player = usePlayer();
  const totalShare = owned.reduce((sum, t) => sum + stats(t).poolShare, 0);

  function cosign(title: string, id: string) {
    const intent = buildPaymentIntent(title, id);
    if (pioneer.mode !== "pi") {
      recordIntent(
        `Sandbox co-sign · ${intent.amount} π`,
        `${intent.memo}. In Pi Browser this becomes Pi.createPayment, then the server approves and completes it.`,
      );
      toast.success("Co-sign recorded in your ledger. No chain payment in sandbox.");
      return;
    }
    recordIntent(
      "U2A payment prepared, not sent",
      `Pi.createPayment({ amount: ${intent.amount}, memo, metadata.trackId }) needs POST /v2/payments/:id/approve with the server API key. Not fired, so your wallet stays clear of an incomplete payment.`,
    );
    toast("Payment payload is in the chain ledger. Server approval is required before it can be sent.");
  }

  return (
    <PageEnter className="space-y-5">
      <header className="flex items-center gap-3">
        <StrandOrb />
        <div className="min-w-0">
          <GlitchTitle text="Vault" />
          <p className="text-sm text-muted">
            Editions you hold forever. {POOL_SHARE * 100}% of modeled YouTube and Spotify revenue sits in a 3-of-5 pool and splits across holders.
          </p>
        </div>
      </header>

      {owned.length > 0 && (
        <div className="glass flex items-center gap-3 rounded-2xl p-4">
          <Vault className="size-8 text-gold" aria-hidden />
          <div>
            <p className="text-xs text-muted">Your standing in the pools</p>
            <p className="font-display text-3xl font-bold tabular-nums">
              {formatPi(totalShare)} <span className="text-gold">π</span>
            </p>
          </div>
        </div>
      )}

      {owned.length === 0 ? (
        <div className="glass space-y-3 rounded-card p-6 text-center">
          <p className="font-display text-xl font-bold">No editions yet</p>
          <p className="text-sm text-muted">Hype a track that crosses 70%. “Hype for Pi” is one yes away.</p>
          <button type="button" onClick={onVote} className="h-11 rounded-full bg-cyan px-5 font-semibold text-cyan-ink">
            Open the vote ring
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {owned.map((t) => {
            const s = stats(t);
            return (
              <article key={t.id} className="glass rise overflow-hidden rounded-card">
                <div className="relative aspect-square">
                  <CoverArt track={t} />
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-gold px-2 py-1 text-xs font-bold text-cyan-ink">
                    <Lock className="size-3" /> Owned
                  </span>
                  <button
                    type="button"
                    onClick={() => player.play(t, owned, true)}
                    aria-label={`Play ${t.title}`}
                    className="absolute right-2 bottom-2 flex size-11 items-center justify-center rounded-full bg-cyan text-cyan-ink glow-cyan"
                  >
                    <Play className="size-5 translate-x-px" />
                  </button>
                </div>
                <div className="space-y-1 p-3">
                  <p className="truncate font-semibold">{t.title}</p>
                  <p className="text-xs text-muted">Permanent share · {s.holders} {s.holders === 1 ? "holder" : "holders"}</p>
                  <div className="flex justify-between border-t border-line pt-2 text-xs">
                    <span className="text-muted">Pool 60%</span>
                    <span className="font-semibold text-gold tabular-nums">{formatPi(s.pool)} π</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted">Your cut</span>
                    <span className="font-semibold tabular-nums">{formatPi(s.poolShare)} π</span>
                  </div>
                  <button type="button" onClick={() => cosign(t.title, t.id)} className="mt-2 h-10 w-full rounded-xl bg-surface-2 text-xs font-semibold">
                    Co-sign 1 π into the pool
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </PageEnter>
  );
}
