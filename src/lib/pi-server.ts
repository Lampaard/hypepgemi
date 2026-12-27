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

/** Resolves PI_API_URL safely, restricting outbound calls to official Pi HTTPS hosts and normalizing /v2. */
function resolvePiApiUrl(): string {
  const candidate = readEnv("PI_API_URL") ?? DEFAULT_PI_API_URL;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" || !ALLOWED_PI_HOSTS.has(parsed.hostname)) {
      return DEFAULT_PI_API_URL;
    }
    const clean = parsed.toString().replace(/\/+$/, "");
    return clean.endsWith("/v2") ? clean : `${clean}/v2`;
  } catch {
    return DEFAULT_PI_API_URL;
  }
}

function resolveNetwork(): PiNetwork {
  const raw = (readEnv("VITE_PI_NETWORK") ?? PI_DEFAULTS.network).toLowerCase();
  return raw === "mainnet" ? "mainnet" : "testnet";
}

function resolveAuthorizedCosignAmount(): number {
  return readFloatEnv(
    "PI_DEFAULT_COSIGN_AMOUNT",
    readFloatEnv("VITE_PI_DEFAULT_COSIGN_AMOUNT", PI_DEFAULTS.defaultCosignAmount, 0.0001, 100000),
    0.0001,
    100000,
  );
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

const piPlatformPaymentSchema = z.object({
  identifier: z.string().min(4),
  user_uid: z.string().min(1),
  amount: z.number().finite().positive(),
  memo: z.string(),
  direction: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  status: z
    .object({
      developer_approved: z.boolean().optional(),
      transaction_verified: z.boolean().optional(),
      developer_completed: z.boolean().optional(),
      cancelled: z.boolean().optional(),
      user_cancelled: z.boolean().optional(),
    })
    .optional(),
  transaction: z
    .object({
      txid: z.string().min(1),
      verified: z.boolean().optional(),
    })
    .nullable()
    .optional(),
});

type PiPlatformPayment = z.infer<typeof piPlatformPaymentSchema>;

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

function readPiApiKey(): string | undefined {
  return readEnv("PI_NETWORK_API_KEY") ?? readEnv("PI_API_KEY");
}

function requirePiApiKey(): string {
  const apiKey = readPiApiKey();
  if (!apiKey) {
    throw new Error("PI_NETWORK_API_KEY is not configured on the server yet.");
  }
  return apiKey;
}

/** Retrieves authoritative payment state from Pi Platform API (GET /v2/payments/:id). */
async function fetchPiPayment(apiUrl: string, apiKey: string, paymentId: string): Promise<PiPlatformPayment> {
  const res = await fetch(`${apiUrl}/payments/${encodeURIComponent(paymentId)}`, {
    method: "GET",
    headers: {
      Authorization: `Key ${apiKey}`,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    throw new Error(`Could not retrieve payment from Pi Platform API (${res.status}).`);
  }
  const parsed = piPlatformPaymentSchema.safeParse(await res.json());
  if (!parsed.success) {
    throw new Error("Pi Platform API returned an unexpected payment payload.");
  }
  return parsed.data;
}

/** Validates that a Pi-reported payment matches server-owned U2A offer rules and caller identity. */
function validateU2APayment(
  remote: PiPlatformPayment,
  expectedUserUid: string,
  expectedTrackId?: string,
): { trackId: string | undefined; purpose: "pool_cosign"; amount: number } {
  if (remote.direction && remote.direction !== "user_to_app") {
    throw new Error("Only user_to_app payments are accepted by this endpoint.");
  }
  if (remote.user_uid !== expectedUserUid) {
    throw new Error("Payment does not belong to the verified pioneer.");
  }
  const expectedAmount = resolveAuthorizedCosignAmount();
  if (Math.abs(remote.amount - expectedAmount) > 1e-6) {
    throw new Error(`Unexpected payment amount; expected ${expectedAmount} Pi.`);
  }
  const meta = remote.metadata ?? {};
  const metaApp = typeof meta.app === "string" ? meta.app : undefined;
  const metaPurpose = typeof meta.purpose === "string" ? meta.purpose : undefined;
  const metaTrackId = typeof meta.trackId === "string" ? meta.trackId : undefined;
  if (metaApp && metaApp !== "hype4pi") {
    throw new Error("Payment metadata app mismatch.");
  }
  if (metaPurpose && metaPurpose !== "pool_cosign") {
    throw new Error("Unsupported payment purpose.");
  }
  if (expectedTrackId && metaTrackId && metaTrackId !== expectedTrackId) {
    throw new Error("Payment metadata track mismatch.");
  }
  return { trackId: metaTrackId ?? expectedTrackId, purpose: "pool_cosign", amount: expectedAmount };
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

async function resolveEditionId(sql: Awaited<ReturnType<typeof getSql>>, trackId?: string): Promise<string | null> {
  if (!trackId) return null;
  const editionRows = await sql<{ id: string }>`select id from nft_editions where track_id = ${trackId} limit 1`;
  return editionRows[0]?.id ?? null;
}

/**
 * Atomically marks a verified payment completed and grants pool credit + holding exactly once.
 * Concurrent retries cannot double-fulfill because the conditional UPDATE only returns a row once.
 */
async function fulfillVerifiedPaymentOnce(
  sql: Awaited<ReturnType<typeof getSql>>,
  paymentId: string,
  userUid: string,
  txid: string,
) {
  const updated = await sql<{
    edition_id: string | null;
    amount_pi: string;
  }>`
    update pi_payments
    set status = ${"completed"}, txid = ${txid}, updated_at = now()
    where payment_id = ${paymentId}
      and user_uid = ${userUid}
      and status <> ${"completed"}
    returning edition_id, amount_pi::text
  `;
  const row = updated[0];
  if (!row) return false;

  if (row.edition_id) {
    const amount = Number(row.amount_pi);
    if (Number.isFinite(amount) && amount > 0) {
      await sql`
        update nft_editions
        set total_pool_pi = total_pool_pi + ${amount}, updated_at = now()
        where id = ${row.edition_id}
      `;
    }
    const holdingId = `h-${row.edition_id}-${userUid}`;
    await sql`
      insert into nft_holdings (id, edition_id, owner_uid, share_bps, source, txid)
      values (${holdingId}, ${row.edition_id}, ${userUid}, ${100}, ${"cosign"}, ${txid})
      on conflict (edition_id, owner_uid) do nothing
    `;
  }

  const eventId = `ev-${paymentId}-done`;
  await sql`
    insert into pi_ledger_events (id, actor_uid, edition_id, kind, title, detail, ref_id)
    values (${eventId}, ${userUid}, ${row.edition_id ?? null}, ${"payment"}, ${"Pi payment completed"}, ${`Confirmed tx ${txid.slice(0, 12)}…`}, ${paymentId})
    on conflict (id) do nothing
  `;
  return true;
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
    apiConfigured: Boolean(readPiApiKey()),
    walletConfigured: Boolean(readEnv("PI_WALLET_ADDRESS")),
    a2uConfigured: Boolean(readEnv("PI_WALLET_SECRET") ?? readEnv("PI_WALLET_SEED")),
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
  trackId: z.string().min(1).max(120).optional(),
});

/** Step 2 of U2A payment: retrieves & validates the payment from Pi, persists it, and approves via POST /v2/payments/:id/approve. */
export const approvePiPayment = createServerFn({ method: "POST" })
  .validator((input: unknown) => approvePaymentSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = requirePiApiKey();
    const { user } = await exchangePiAccessToken(data.accessToken);
    await upsertVerifiedUser(user);

    const apiUrl = resolvePiApiUrl();
    const remote = await fetchPiPayment(apiUrl, apiKey, data.paymentId);
    const validated = validateU2APayment(remote, user.uid, data.trackId);

    const network = resolveNetwork();
    const sql = await getSql();
    const editionId = await resolveEditionId(sql, validated.trackId);
    const metadata = {
      app: "hype4pi",
      purpose: validated.purpose,
      trackId: validated.trackId ?? null,
      userUid: user.uid,
    };

    // Persist Pi payment identifier before calling external approve endpoint
    await sql`
      insert into pi_payments (payment_id, user_uid, edition_id, direction, purpose, amount_pi, memo, metadata, status, network, updated_at)
      values (${data.paymentId}, ${user.uid}, ${editionId}, ${"U2A"}, ${validated.purpose}, ${validated.amount}, ${remote.memo.slice(0, 100)}, ${JSON.stringify(metadata)}::jsonb, ${"created"}, ${network}, now())
      on conflict (payment_id) do nothing
    `;

    // Idempotent: if already approved or completed on Pi, sync status without double-approving
    if (remote.status?.developer_approved || remote.status?.developer_completed) {
      const nextStatus = remote.status.developer_completed ? "completed" : "approved";
      await sql`
        update pi_payments
        set status = case when status = ${"completed"} then status else ${nextStatus} end,
            updated_at = now()
        where payment_id = ${data.paymentId} and user_uid = ${user.uid}
      `;
      return { ok: true as const, paymentId: data.paymentId, status: nextStatus as "approved" | "completed" };
    }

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
      update pi_payments
      set status = case when status = ${"completed"} then status else ${"approved"} end,
          updated_at = now()
      where payment_id = ${data.paymentId} and user_uid = ${user.uid}
    `;

    return { ok: true as const, paymentId: data.paymentId, status: "approved" as const };
  });

const completePaymentSchema = z.object({
  accessToken: z.string().min(10).max(4096),
  paymentId: z.string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/),
  txid: z.string().min(8).max(128).regex(/^[A-Za-z0-9]+$/),
});

/** Step 3 of U2A payment: retrieves & validates the payment + txid, calls POST /v2/payments/:id/complete, and fulfills exactly once. */
export const completePiPayment = createServerFn({ method: "POST" })
  .validator((input: unknown) => completePaymentSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = requirePiApiKey();
    const { user } = await exchangePiAccessToken(data.accessToken);
    const apiUrl = resolvePiApiUrl();
    const remote = await fetchPiPayment(apiUrl, apiKey, data.paymentId);
    const validated = validateU2APayment(remote, user.uid);

    if (remote.transaction?.txid && remote.transaction.txid !== data.txid) {
      throw new Error("Transaction ID does not match Pi Platform record.");
    }
    const verifiedTxid = remote.transaction?.txid ?? data.txid;

    const sql = await getSql();
    const editionId = await resolveEditionId(sql, validated.trackId);
    const network = resolveNetwork();
    await sql`
      insert into pi_payments (payment_id, user_uid, edition_id, direction, purpose, amount_pi, memo, metadata, status, network, updated_at)
      values (${data.paymentId}, ${user.uid}, ${editionId}, ${"U2A"}, ${validated.purpose}, ${validated.amount}, ${remote.memo.slice(0, 100)}, ${JSON.stringify({ app: "hype4pi", purpose: validated.purpose, trackId: validated.trackId ?? null, userUid: user.uid })}::jsonb, ${"approved"}, ${network}, now())
      on conflict (payment_id) do nothing
    `;

    // Idempotent: only call /complete if Pi has not already marked developer_completed
    if (!remote.status?.developer_completed) {
      const res = await fetch(`${apiUrl}/payments/${encodeURIComponent(data.paymentId)}/complete`, {
        method: "POST",
        headers: {
          Authorization: `Key ${apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ txid: verifiedTxid }),
        signal: AbortSignal.timeout(10000),
      });

      if (!res.ok) {
        throw new Error(`Pi Platform API rejected completion (${res.status}).`);
      }
    }

    await fulfillVerifiedPaymentOnce(sql, data.paymentId, user.uid, verifiedTxid);

    return { ok: true as const, paymentId: data.paymentId, txid: verifiedTxid, status: "completed" as const };
  });

const incompletePaymentSchema = z.object({
  accessToken: z.string().min(10).max(4096),
  paymentId: z.string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/),
});

/** Resumes an incomplete U2A payment reported by Pi.authenticate using authoritative Pi Platform state. */
export const resumeIncompletePiPayment = createServerFn({ method: "POST" })
  .validator((input: unknown) => incompletePaymentSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = requirePiApiKey();
    const { user } = await exchangePiAccessToken(data.accessToken);
    await upsertVerifiedUser(user);

    const apiUrl = resolvePiApiUrl();
    const remote = await fetchPiPayment(apiUrl, apiKey, data.paymentId);
    const validated = validateU2APayment(remote, user.uid);
    const sql = await getSql();
    const editionId = await resolveEditionId(sql, validated.trackId);
    const network = resolveNetwork();

    await sql`
      insert into pi_payments (payment_id, user_uid, edition_id, direction, purpose, amount_pi, memo, metadata, status, network, updated_at)
      values (${data.paymentId}, ${user.uid}, ${editionId}, ${"U2A"}, ${validated.purpose}, ${validated.amount}, ${remote.memo.slice(0, 100)}, ${JSON.stringify({ app: "hype4pi", purpose: validated.purpose, trackId: validated.trackId ?? null, userUid: user.uid })}::jsonb, ${"created"}, ${network}, now())
      on conflict (payment_id) do nothing
    `;

    if (remote.status?.cancelled || remote.status?.user_cancelled) {
      await sql`
        update pi_payments set status = ${"cancelled"}, updated_at = now()
        where payment_id = ${data.paymentId} and user_uid = ${user.uid} and status <> ${"completed"}
      `;
      return { ok: true as const, paymentId: data.paymentId, action: "cancelled" as const };
    }

    if (remote.status?.developer_completed && remote.transaction?.txid) {
      await fulfillVerifiedPaymentOnce(sql, data.paymentId, user.uid, remote.transaction.txid);
      return { ok: true as const, paymentId: data.paymentId, action: "completed" as const, txid: remote.transaction.txid };
    }

    if (!remote.status?.developer_approved) {
      const approveRes = await fetch(`${apiUrl}/payments/${encodeURIComponent(data.paymentId)}/approve`, {
        method: "POST",
        headers: { Authorization: `Key ${apiKey}`, Accept: "application/json" },
        signal: AbortSignal.timeout(10000),
      });
      if (!approveRes.ok) {
        throw new Error(`Could not approve incomplete payment (${approveRes.status}).`);
      }
      await sql`
        update pi_payments set status = ${"approved"}, updated_at = now()
        where payment_id = ${data.paymentId} and user_uid = ${user.uid} and status <> ${"completed"}
      `;
      if (!remote.transaction?.txid) {
        return { ok: true as const, paymentId: data.paymentId, action: "approved" as const };
      }
    }

    if (remote.transaction?.txid) {
      const completeRes = await fetch(`${apiUrl}/payments/${encodeURIComponent(data.paymentId)}/complete`, {
        method: "POST",
        headers: {
          Authorization: `Key ${apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ txid: remote.transaction.txid }),
        signal: AbortSignal.timeout(10000),
      });
      if (!completeRes.ok) {
        throw new Error(`Could not complete incomplete payment (${completeRes.status}).`);
      }
      await fulfillVerifiedPaymentOnce(sql, data.paymentId, user.uid, remote.transaction.txid);
      return { ok: true as const, paymentId: data.paymentId, action: "completed" as const, txid: remote.transaction.txid };
    }

    return { ok: true as const, paymentId: data.paymentId, action: "pending" as const };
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
      where payment_id = ${data.paymentId} and user_uid = ${user.uid} and status <> ${"completed"}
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
