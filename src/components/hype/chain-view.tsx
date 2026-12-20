import { useState } from "react";
import { Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import {
  ARTIST_SHARE,
  COUNCIL_SHARE,
  compact,
  formatPi,
  PLATFORM_SHARE,
  POOL_SHARE,
  RATES,
  SIGNERS,
} from "@/lib/hype-data";
import { useHype } from "@/lib/hype-store";
import { GlitchTitle, PageEnter, StrandOrb } from "./motion";

export function ChainView() {
  const { profile, tokens, pioneer, registerShare, redeemCode, setSandboxName, piError, connecting, connectPi, incomplete, minted, stats } =
    useHype();
  const [code, setCode] = useState("");
  const [name, setName] = useState(pioneer.username);
  const streams = Object.values(profile.plays).reduce((a, b) => a + b, 0);
  const invite = `H4P-${pioneer.username.toUpperCase().slice(0, 10)}`;
  const rewardsTotal = profile.rewards.reduce((a, r) => a + r.amount, 0);
  const poolTotal = minted.reduce((sum, t) => sum + stats(t).pool, 0);

  const rows = [
    { label: "Streams", count: streams, rate: RATES.stream },
    { label: "Full player opens", count: profile.views, rate: RATES.view },
    { label: "Shares", count: profile.shares, rate: RATES.share },
    { label: "Referrals", count: profile.referrals, rate: RATES.referral },
  ];

  async function inviteOut() {
    const text = `Join the Hype4Pi ring with code ${invite}`;
    try {
      if (navigator.share) await navigator.share({ title: "Hype4Pi", text });
      else await navigator.clipboard.writeText(text);
      registerShare();
      toast.success("Invite out. +5 HYPE4PI");
    } catch {
      /* dismissed */
    }
  }

  return (
    <PageEnter className="space-y-5">
      <header className="flex items-center gap-3">
        <StrandOrb />
        <div className="min-w-0">
          <GlitchTitle text="Chain" />
          <p className="text-sm text-muted">How a song becomes an edition, and where the π actually sits.</p>
        </div>
      </header>

      <section className="rounded-card bg-surface p-5">
        <p className="text-sm text-muted">HYPE4PI earned</p>
        <p className="font-display text-5xl font-extrabold tabular-nums">{compact(Math.round(tokens * 10) / 10)}</p>
        <p className="mt-2 text-xs text-muted">Off-chain points for listening, sharing and referrals. Not π, and not the revenue pool.</p>
      </section>

      <section className="glass space-y-3 rounded-card p-4">
        <h2 className="font-display text-lg font-bold">Settlement</h2>
        <p className="text-sm text-muted">
          Each listen is modeled at 0.004 π, a stand-in for a blended YouTube and Spotify stream. The split is fixed in the edition rules.
        </p>
        <ul className="space-y-2 text-sm">
          {[
            ["Holders, 3-of-5 pool", POOL_SHARE],
            ["Artist", ARTIST_SHARE],
            ["Platform", PLATFORM_SHARE],
            ["Council", COUNCIL_SHARE],
          ].map(([label, share]) => (
            <li key={String(label)} className="flex items-center gap-3">
              <span className="w-36 shrink-0 text-muted">{label}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                <span className="block h-full rounded-full bg-cyan" style={{ width: `${Number(share) * 100}%` }} />
              </span>
              <span className="w-10 text-right font-semibold tabular-nums">{Number(share) * 100}%</span>
            </li>
          ))}
        </ul>
        <p className="text-sm">
          Live pools across minted editions: <span className="font-semibold text-gold tabular-nums">{formatPi(poolTotal)} π</span>
        </p>
      </section>

      <section className="glass space-y-3 rounded-card p-4">
        <h2 className="font-display text-lg font-bold">Multi-sig, 3 of 5</h2>
        <p className="text-sm text-muted">
          Pi runs a Stellar-family chain. A pool withdrawal is an app-to-user payment: the server builds it at api.minepi.com/v2/payments, three of these seats sign, then it is submitted. This preview keeps the seats visible and does not move real π.
        </p>
        <ol className="space-y-2">
          {SIGNERS.map((s, i) => (
            <li key={s.role} className="flex items-start gap-3 rounded-xl bg-surface-2 px-3 py-2">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-cyan text-xs font-bold text-cyan-ink">{i + 1}</span>
              <span>
                <span className="block text-sm font-semibold">{s.role}</span>
                <span className="block text-xs text-muted">{s.seat} — {s.note}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="glass divide-y divide-line rounded-card">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between p-3.5 text-sm">
            <span>
              {r.label} <span className="text-xs text-muted">{r.count} × {r.rate}</span>
            </span>
            <span className="font-semibold tabular-nums">+{compact(r.count * r.rate)}</span>
          </div>
        ))}
        <div className="flex items-center justify-between p-3.5 text-sm">
          <span>Council rewards</span>
          <span className="font-semibold text-gold tabular-nums">+{compact(rewardsTotal)}</span>
        </div>
      </section>

      <section className="glass space-y-3 rounded-card p-4">
        <p className="text-sm font-semibold">Invite a pioneer, {RATES.referral} HYPE4PI</p>
        <div className="flex items-center justify-between rounded-xl bg-surface-2 px-3 py-2.5">
          <code className="text-sm font-semibold tracking-wider text-cyan">{invite}</code>
          <button
            type="button"
            aria-label="Copy referral code"
            onClick={() => {
              void navigator.clipboard?.writeText(invite);
              toast.success("Code copied");
            }}
          >
            <Copy className="size-4" />
          </button>
        </div>
        <button type="button" onClick={() => void inviteOut()} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-cyan font-semibold text-cyan-ink">
          <Share2 className="size-4" /> Share invite
        </button>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const res = redeemCode(code);
            toast(
              res === "ok" ? "Referral counted." : res === "self" ? "That’s your own code." : res === "used" ? "You already redeemed one." : "Codes look like H4P-NAME.",
            );
            if (res === "ok") setCode("");
          }}
        >
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Redeem a code"
            aria-label="Referral code"
            className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface-2 px-3 text-sm"
          />
          <button type="submit" className="h-11 rounded-xl bg-surface-2 px-4 text-sm font-semibold">Apply</button>
        </form>
      </section>

      <section className="glass space-y-3 rounded-card p-4">
        <h2 className="font-display text-lg font-bold">Pioneer session</h2>
        <p className="text-sm text-muted">
          {pioneer.mode === "pi"
            ? `Signed in with Pi as @${pioneer.username}. Identity came from Pi.authenticate(scopes: username, payments).`
            : "Sandbox pioneer. Inside Pi Browser, Connect uses the official SDK at sdk.minepi.com and only keeps the username."}
        </p>
        {pioneer.mode === "sandbox" && (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setSandboxName(name);
              toast.success("Name updated");
            }}
          >
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-label="Sandbox username"
              className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface-2 px-3 text-sm"
            />
            <button type="submit" className="h-11 rounded-xl bg-surface-2 px-4 text-sm font-semibold">Save</button>
          </form>
        )}
        <button
          type="button"
          disabled={connecting || pioneer.mode === "pi"}
          onClick={() => void connectPi()}
          className="h-11 w-full rounded-xl border border-cyan font-semibold text-cyan disabled:opacity-50"
        >
          {pioneer.mode === "pi" ? "Pi connected" : connecting ? "Waiting for Pi…" : "Connect with Pi"}
        </button>
        {piError && <p className="text-xs text-danger">{piError}</p>}
        {incomplete && (
          <p className="text-xs text-gold">
            Pi reported an unfinished payment ({incomplete.identifier}). Finish it in the wallet before starting another. This app will not create a new one without a server.
          </p>
        )}
      </section>

      <section aria-label="Ledger" className="space-y-2">
        <h2 className="font-display text-lg font-bold">Ledger</h2>
        {profile.ledger.length === 0 ? (
          <p className="text-sm text-muted">Votes, mints, drops and co-signs land here.</p>
        ) : (
          profile.ledger.map((e) => (
            <article key={e.id} className="glass rounded-2xl px-3 py-2.5">
              <p className="text-sm font-semibold">{e.title}</p>
              <p className="text-xs text-muted">{e.detail}</p>
            </article>
          ))
        )}
      </section>
    </PageEnter>
  );
}
