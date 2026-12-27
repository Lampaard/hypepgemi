import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { dbSource, getSql } from "@/lib/db";
import { PI_DEFAULTS, type PiNetwork } from "@/lib/pi-config";

const DEFAULT_PI_API_URL = "https://api.minepi.com/v2";
const APP_STUDIO_LOGIN_URL = "https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login";
const ALLOWED_PI_HOSTS = new Set(["api.minepi.com"]);

const appStudioLoginResponseSchema = z.object({
  sessionToken: z.string().min(1),
  user: z.object({
    uid: z.string().min(1),
    username: z.string().min(1),
  }),
});

function readEnv(key: string): string | undefined {
  const value = typeof process !== "undefined" ? process.env[key]?.trim() : undefined;
  return value || undefined;
}

function readIntEnv(key: string, fallback: number, min: number, max: number): number {
  const raw = readEnv(key);
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
}

function readFloatEnv(key: string, fallback: number, min: number, max: number): number {
  const raw = readEnv(key);
  if (!raw) return fallback;
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
}

/** Resolves PI_API_URL safely, restricting outbound calls to official Pi HTTPS hosts. */
function resolvePiApiUrl(): string {
  const candidate = readEnv("PI_API_URL") ?? DEFAULT_PI_API_URL;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" || !ALLOWED_PI_HOSTS.has(parsed.hostname)) {
      return DEFAULT_PI_API_URL;
    }
    return parsed.toString().replace(/\/+$/, "");
  } catch {
    return DEFAULT_PI_API_URL;
  }
}

function resolveNetwork(): PiNetwork {
  const raw = (readEnv("VITE_PI_NETWORK") ?? PI_DEFAULTS.network).toLowerCase();
  return raw === "mainnet" ? "mainnet" : "testnet";
}

function resolveRoyaltySplitBps() {
  const pool = readIntEnv("PI_EDITION_ROYALTY_POOL_BPS", PI_DEFAULTS.royaltySplitBps.pool, 0, 10000);
  const artist = readIntEnv("PI_EDITION_ARTIST_BPS", PI_DEFAULTS.royaltySplitBps.artist, 0, 10000);
  const platform = readIntEnv("PI_EDITION_PLATFORM_BPS", PI_DEFAULTS.royaltySplitBps.platform, 0, 10000);
  const council = readIntEnv("PI_EDITION_COUNCIL_BPS", PI_DEFAULTS.royaltySplitBps.council, 0, 10000);
  if (pool + artist + platform + council !== 10000) return PI_DEFAULTS.royaltySplitBps;
  return { pool, artist, platform, council };
}

interface VerifiedPiSession {
  sessionToken: string;
  user: {
    uid: string;
    username: string;
  };
}

/**
 * Exchanges a Pi accessToken with App Studio backend (never calls Pi /v2/me directly).
 * Only the returned uid and username may be trusted as the caller's identity.
 */
async function exchangePiAccessToken(accessToken: string): Promise<VerifiedPiSession> {
  const res = await fetch(APP_STUDIO_LOGIN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ accessToken }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error("Pi sign-in could not be verified by App Studio.");
  }
  const parsed = appStudioLoginResponseSchema.safeParse(await res.json());
  if (!parsed.success) {
    throw new Error("App Studio returned an invalid authentication response.");
  }
  return parsed.data;
}

function requirePiApiKey(): string {
  const apiKey = readEnv("PI_API_KEY");
  if (!apiKey) {
    throw new Error("PI_API_KEY is not configured on the server yet.");
  }
  return apiKey;
}

async function upsertVerifiedUser(user: VerifiedPiSession["user"]) {
  const sql = await getSql();
  await sql`
    insert into pi_users (uid, username, updated_at)
    values (${user.uid}, ${user.username}, now())
    on conflict (uid) do update
      set username = excluded.username,
          updated_at = now()
  `;
}

export interface PiServerStatus {
  apiConfigured: boolean;
  walletConfigured: boolean;
  a2uConfigured: boolean;
  dbSource: "neon" | "pglite";
  network: PiNetwork;
  sandbox: boolean;
  license: string;
  apiUrl: string;
  multisig: { threshold: number; total: number };
  royaltySplitBps: { pool: number; artist: number; platform: number; council: number };
  mintRules: { approvalThreshold: number; quorumWeight: number };
}

/** Public, non-secret status endpoint describing server readiness for Pi App Studio. */
export const getPiServerStatus = createServerFn({ method: "GET" }).handler(async (): Promise<PiServerStatus> => {
  const sandboxRaw = readEnv("VITE_PI_SANDBOX");
  const sandbox = sandboxRaw === undefined ? PI_DEFAULTS.sandbox : sandboxRaw.toLowerCase() === "true" || sandboxRaw === "1";
  return {
    apiConfigured: Boolean(readEnv("PI_API_KEY")),
    walletConfigured: Boolean(readEnv("PI_WALLET_ADDRESS")),
    a2uConfigured: Boolean(readEnv("PI_WALLET_SECRET")),
    dbSource,
    network: resolveNetwork(),
    sandbox,
    license: readEnv("PI_LICENSE_SPDX") ?? readEnv("VITE_PI_LICENSE") ?? PI_DEFAULTS.license,
    apiUrl: resolvePiApiUrl(),
    multisig: {
      threshold: readIntEnv("PI_MULTISIG_THRESHOLD", PI_DEFAULTS.multisig.threshold, 1, 9),
      total: readIntEnv("PI_MULTISIG_TOTAL", PI_DEFAULTS.multisig.total, 1, 15),
    },
    royaltySplitBps: resolveRoyaltySplitBps(),
    mintRules: {
      approvalThreshold: readFloatEnv("PI_MINT_APPROVAL_THRESHOLD", PI_DEFAULTS.mintRules.approvalThreshold, 0.5, 1),
      quorumWeight: readIntEnv("PI_MINT_QUORUM_WEIGHT", PI_DEFAULTS.mintRules.quorumWeight, 1, 100000),
    },
  };
});

const verifySessionSchema = z.object({
  accessToken: z.string().min(10).max(4096),
});

/** Exchanges the Pi accessToken with App Studio backend and stores only the verified uid and username. */
export const verifyPiSession = createServerFn({ method: "POST" })
  .validator((input: unknown) => verifySessionSchema.parse(input))
  .handler(async ({ data }) => {
    const session = await exchangePiAccessToken(data.accessToken);
    try {
      await upsertVerifiedUser(session.user);
    } catch {
      /* session remains valid even if optional DB is not yet provisioned */
    }
    return {
      sessionToken: session.sessionToken,
      user: {
        uid: session.user.uid,
        username: session.user.username,
      },
      network: resolveNetwork(),
    };
  });

const approvePaymentSchema = z.object({
  accessToken: z.string().min(10).max(4096),
  paymentId: z.string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/),
  amount: z.number().finite().positive().max(1_000_000),
  memo: z.string().min(1).max(100),
  trackId: z.string().min(1).max(120).optional(),
  purpose: z.enum(["pool_cosign", "edition_mint", "tip"]).default("pool_cosign"),
});

/** Step 2 of U2A payment: approves the payment server-side via POST /v2/payments/:id/approve. */
export const approvePiPayment = createServerFn({ method: "POST" })
  .validator((input: unknown) => approvePaymentSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = requirePiApiKey();
    const { user } = await exchangePiAccessToken(data.accessToken);
    await upsertVerifiedUser(user);

    const apiUrl = resolvePiApiUrl();
    const network = resolveNetwork();
    const sql = await getSql();

    const editionRows = data.trackId
      ? await sql<{ id: string }>`select id from nft_editions where track_id = ${data.trackId} limit 1`
      : [];
    const editionId = editionRows[0]?.id ?? null;

    const metadata = {
      app: "hype4pi",
      purpose: data.purpose,
      trackId: data.trackId ?? null,
      userUid: user.uid,
    };

    const res = await fetch(`${apiUrl}/payments/${encodeURIComponent(data.paymentId)}/approve`, {
      method: "POST",
      headers: {
        Authorization: `Key ${apiKey}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      throw new Error(`Pi Platform API rejected approval (${res.status}).`);
    }

    await sql`
      insert into pi_payments (payment_id, user_uid, edition_id, direction, purpose, amount_pi, memo, metadata, status, network, updated_at)
      values (${data.paymentId}, ${user.uid}, ${editionId}, ${"U2A"}, ${data.purpose}, ${data.amount}, ${data.memo}, ${JSON.stringify(metadata)}::jsonb, ${"approved"}, ${network}, now())
      on conflict (payment_id) do update
        set status = ${"approved"},
            updated_at = now()
    `;

    return { ok: true as const, paymentId: data.paymentId, status: "approved" as const };
  });

const completePaymentSchema = z.object({
  accessToken: z.string().min(10).max(4096),
  paymentId: z.string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/),
  txid: z.string().min(8).max(128).regex(/^[A-Za-z0-9]+$/),
});

/** Step 3 of U2A payment: completes via POST /v2/payments/:id/complete and updates pool/ledger DB. */
export const completePiPayment = createServerFn({ method: "POST" })
  .validator((input: unknown) => completePaymentSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = requirePiApiKey();
    const { user } = await exchangePiAccessToken(data.accessToken);
    const sql = await getSql();

    const rows = await sql<{
      payment_id: string;
      user_uid: string | null;
      edition_id: string | null;
      amount_pi: string;
      purpose: string;
      status: string;
    }>`
      select payment_id, user_uid, edition_id, amount_pi::text, purpose, status
      from pi_payments
      where payment_id = ${data.paymentId}
      limit 1
    `;
    const payment = rows[0];
    if (payment && payment.user_uid && payment.user_uid !== user.uid) {
      throw new Error("Payment does not belong to this pioneer.");
    }

    const apiUrl = resolvePiApiUrl();
    const res = await fetch(`${apiUrl}/payments/${encodeURIComponent(data.paymentId)}/complete`, {
      method: "POST",
      headers: {
        Authorization: `Key ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ txid: data.txid }),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      throw new Error(`Pi Platform API rejected completion (${res.status}).`);
    }

    await sql`
      update pi_payments
      set status = ${"completed"}, txid = ${data.txid}, updated_at = now()
      where payment_id = ${data.paymentId}
    `;

    if (payment?.edition_id && payment.status !== "completed") {
      const amount = Number(payment.amount_pi);
      if (Number.isFinite(amount) && amount > 0) {
        await sql`
          update nft_editions
          set total_pool_pi = total_pool_pi + ${amount}, updated_at = now()
          where id = ${payment.edition_id}
        `;
      }
      const holdingId = `h-${payment.edition_id}-${user.uid}`;
      await sql`
        insert into nft_holdings (id, edition_id, owner_uid, share_bps, source, txid)
        values (${holdingId}, ${payment.edition_id}, ${user.uid}, ${100}, ${"cosign"}, ${data.txid})
        on conflict (edition_id, owner_uid) do nothing
      `;
    }

    const eventId = `ev-${data.paymentId}-done`;
    await sql`
      insert into pi_ledger_events (id, actor_uid, edition_id, kind, title, detail, ref_id)
      values (${eventId}, ${user.uid}, ${payment?.edition_id ?? null}, ${"payment"}, ${"Pi payment completed"}, ${`Confirmed tx ${data.txid.slice(0, 12)}…`}, ${data.paymentId})
      on conflict (id) do nothing
    `;

    return { ok: true as const, paymentId: data.paymentId, txid: data.txid, status: "completed" as const };
  });

const cancelPaymentSchema = z.object({
  accessToken: z.string().min(10).max(4096),
  paymentId: z.string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/),
});

/** Cancels an interrupted or rejected U2A payment via POST /v2/payments/:id/cancel. */
export const cancelPiPayment = createServerFn({ method: "POST" })
  .validator((input: unknown) => cancelPaymentSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = requirePiApiKey();
    const { user } = await exchangePiAccessToken(data.accessToken);
    const sql = await getSql();

    const rows = await sql<{ user_uid: string | null }>`
      select user_uid from pi_payments where payment_id = ${data.paymentId} limit 1
    `;
    if (rows[0]?.user_uid && rows[0].user_uid !== user.uid) {
      throw new Error("Payment does not belong to this pioneer.");
    }

    const apiUrl = resolvePiApiUrl();
    const res = await fetch(`${apiUrl}/payments/${encodeURIComponent(data.paymentId)}/cancel`, {
      method: "POST",
      headers: {
        Authorization: `Key ${apiKey}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      throw new Error(`Pi Platform API rejected cancellation (${res.status}).`);
    }

    await sql`
      update pi_payments
      set status = ${"cancelled"}, updated_at = now()
      where payment_id = ${data.paymentId}
    `;

    return { ok: true as const, paymentId: data.paymentId, status: "cancelled" as const };
  });

const walletOverviewSchema = z.object({
  accessToken: z.string().min(10).max(4096),
});

/** Returns the verified pioneer's wallet records, NFT holdings, and recent payments. */
export const getWalletOverview = createServerFn({ method: "POST" })
  .validator((input: unknown) => walletOverviewSchema.parse(input))
  .handler(async ({ data }) => {
    const { user } = await exchangePiAccessToken(data.accessToken);
    const sql = await getSql();

    const [wallets, holdings, payments] = await Promise.all([
      sql<{ id: string; address: string; label: string; network: string }>`
        select id, address, label, network
        from pi_wallets
        where user_uid = ${user.uid}
        order by created_at desc
      `,
      sql<{ edition_id: string; share_bps: number; source: string; txid: string | null }>`
        select edition_id, share_bps, source, txid
        from nft_holdings
        where owner_uid = ${user.uid}
        order by acquired_at desc
      `,
      sql<{ payment_id: string; amount_pi: string; status: string; purpose: string; txid: string | null }>`
        select payment_id, amount_pi::text, status, purpose, txid
        from pi_payments
        where user_uid = ${user.uid}
        order by created_at desc
        limit 20
      `,
    ]);

    return {
      user: { uid: user.uid, username: user.username },
      wallets,
      holdings,
      payments,
    };
  });
