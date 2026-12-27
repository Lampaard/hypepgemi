import { useEffect, useState } from "react";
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
import { PI_DB_TABLES, PI_DEFAULTS, PI_ENV_TABLE } from "@/lib/pi-config";
import { getPiServerStatus, type PiServerStatus } from "@/lib/pi-server";
import { useHype } from "@/lib/hype-store";
import { GlitchTitle, PageEnter, StrandOrb } from "./motion";

export function ChainView() {
  const { profile, tokens, pioneer, registerShare, redeemCode, setSandboxName, piError, connecting, connectPi, incomplete, minted, stats } =
    useHype();
  const [code, setCode] = useState("");
  const [name, setName] = useState(pioneer.username);
  const [piStatus, setPiStatus] = useState<PiServerStatus | null>(null);
  const streams = Object.values(profile.plays).reduce((a, b) => a + b, 0);
  const invite = `H4P-${pioneer.username.toUpperCase().slice(0, 10)}`;
  const rewardsTotal = profile.rewards.reduce((a, r) => a + r.amount, 0);
  const poolTotal = minted.reduce((sum, t) => sum + stats(t).pool, 0);

  useEffect(() => {
    let active = true;
    getPiServerStatus()
      .then((res) => {
        if (active) setPiStatus(res);
      })
      .catch(() => {
        /* non-blocking status fetch */
      });
    return () => {
      active = false;
    };
  }, []);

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
              <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                <span
                  className={`sparkle-bar block h-full rounded-full ${Number(share) >= 0.5 ? "sparkle-bar-cyan" : "sparkle-bar-violet"}`}
                  style={{ width: `${Number(share) * 100}%` }}
                />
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
            ? `Signed in with Pi as @${pioneer.username}. Verified server-side via App Studio login exchange.`
            : `Sandbox pioneer. Inside Pi Browser, Connect calls Pi.init({ version: "2.0" }), Pi.authenticate(["username"]), and verifies the token via App Studio.`}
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
            Pi reported an unfinished payment ({incomplete.identifier}). Finish it in the wallet before starting another.
          </p>
        )}
      </section>

      <section className="glass space-y-3 rounded-card p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-bold">Pi App Defaults</h2>
          <span className="type-meta text-gold">{piStatus?.license ?? PI_DEFAULTS.license}</span>
        </div>
        <dl className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-surface-2 px-3 py-2">
            <dt className="text-muted">Network</dt>
            <dd className="font-semibold text-fg">
              {piStatus?.network ?? PI_DEFAULTS.network} · sandbox {String(piStatus?.sandbox ?? PI_DEFAULTS.sandbox)}
            </dd>
          </div>
          <div className="rounded-xl bg-surface-2 px-3 py-2">
            <dt className="text-muted">Database</dt>
            <dd className="font-semibold text-fg">{piStatus?.dbSource === "neon" ? "PostgreSQL" : "Embedded PGLite"}</dd>
          </div>
          <div className="rounded-xl bg-surface-2 px-3 py-2">
            <dt className="text-muted">Platform API key</dt>
            <dd className={piStatus?.apiConfigured ? "font-semibold text-cyan" : "font-semibold text-gold"}>
              {piStatus?.apiConfigured ? "Configured" : "Awaiting PI_API_KEY"}
            </dd>
          </div>
          <div className="rounded-xl bg-surface-2 px-3 py-2">
            <dt className="text-muted">Multi-sig default</dt>
            <dd className="font-semibold text-fg">
              {piStatus?.multisig.threshold ?? PI_DEFAULTS.multisig.threshold} of{" "}
              {piStatus?.multisig.total ?? PI_DEFAULTS.multisig.total}
            </dd>
          </div>
        </dl>

        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[30rem] border-collapse text-left text-xs">
            <thead className="bg-surface-2 text-muted">
              <tr>
                <th className="px-2.5 py-2 font-semibold">Variable</th>
                <th className="px-2.5 py-2 font-semibold">Scope</th>
                <th className="px-2.5 py-2 font-semibold">Default</th>
                <th className="px-2.5 py-2 font-semibold">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {PI_ENV_TABLE.map((row) => (
                <tr key={row.name}>
                  <td className="px-2.5 py-1.5 font-mono text-[11px] text-cyan">{row.name}</td>
                  <td className="px-2.5 py-1.5 text-muted">{row.scope}</td>
                  <td className="px-2.5 py-1.5 font-mono text-[11px] text-fg/85">{row.defaultValue}</td>
                  <td className="px-2.5 py-1.5 text-muted">{row.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="type-meta text-muted">
          Base SQL tables (<code>migrations/0001_pi_base.sql</code>): {PI_DB_TABLES.join(", ")}.
        </p>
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
