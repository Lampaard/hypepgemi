import { t as createServerRpc } from "./createServerRpc-DAydqu_B.mjs";
import { n as createServerFn } from "./ssr.mjs";
import { a as record, c as unknown, i as object, o as string, r as number, t as boolean } from "../_libs/zod.mjs";
import { n as PI_DEFAULTS } from "./pi-config-BciuIYQK.mjs";
// node_modules/.nitro/vite/services/ssr/assets/pi-server-D9cbBJEN.js
var _0001_pi_base_default = "-- Hype4Pi — Base Postgres schema for Pi Wallets, Payments (U2A / A2U), NFT Editions & Voting\n-- Compatible with PostgreSQL / Neon and embedded PGLite (auto-applied by src/lib/db.ts).\n-- Safe to run repeatedly (IF NOT EXISTS).\n\ncreate table if not exists pi_users (\n  uid text primary key,\n  username text not null,\n  wallet_address text,\n  role text not null default 'pioneer' check (role in ('pioneer', 'artist', 'council', 'admin')),\n  vote_weight_bonus integer not null default 0,\n  created_at timestamptz not null default now(),\n  updated_at timestamptz not null default now()\n);\n\ncreate index if not exists idx_pi_users_username on pi_users (username);\n\ncreate table if not exists pi_wallets (\n  id text primary key,\n  user_uid text not null references pi_users (uid) on delete cascade,\n  address text not null unique,\n  label text not null default 'Primary Pi Wallet',\n  network text not null default 'testnet' check (network in ('testnet', 'mainnet')),\n  is_multisig boolean not null default false,\n  signer_role text,\n  verified_at timestamptz,\n  created_at timestamptz not null default now(),\n  updated_at timestamptz not null default now()\n);\n\ncreate index if not exists idx_pi_wallets_user on pi_wallets (user_uid);\n\ncreate table if not exists nft_editions (\n  id text primary key,\n  track_id text not null unique,\n  title text not null,\n  artist text not null,\n  artist_uid text references pi_users (uid) on delete set null,\n  youtube_url text not null,\n  metadata_uri text,\n  cover_url text,\n  license text not null default 'PiOS-1.0',\n  kind text not null default 'Human' check (kind in ('AI', 'Human')),\n  status text not null default 'voting' check (status in ('voting', 'minted', 'archived')),\n  pool_bps integer not null default 6000 check (pool_bps between 0 and 10000),\n  artist_bps integer not null default 2500 check (artist_bps between 0 and 10000),\n  platform_bps integer not null default 1000 check (platform_bps between 0 and 10000),\n  council_bps integer not null default 500 check (council_bps between 0 and 10000),\n  yes_weight integer not null default 0,\n  total_weight integer not null default 0,\n  total_pool_pi numeric(18, 7) not null default 0,\n  mint_txid text,\n  minted_at timestamptz,\n  created_at timestamptz not null default now(),\n  updated_at timestamptz not null default now(),\n  constraint chk_edition_bps_sum check (pool_bps + artist_bps + platform_bps + council_bps = 10000)\n);\n\ncreate index if not exists idx_nft_editions_status on nft_editions (status);\n\ncreate table if not exists nft_holdings (\n  id text primary key,\n  edition_id text not null references nft_editions (id) on delete cascade,\n  owner_uid text not null references pi_users (uid) on delete cascade,\n  share_bps integer not null default 100 check (share_bps between 1 and 10000),\n  source text not null default 'cosign' check (source in ('founding_vote', 'artist', 'cosign', 'transfer')),\n  txid text,\n  acquired_at timestamptz not null default now(),\n  constraint uq_nft_holding unique (edition_id, owner_uid)\n);\n\ncreate index if not exists idx_nft_holdings_owner on nft_holdings (owner_uid);\ncreate index if not exists idx_nft_holdings_edition on nft_holdings (edition_id);\n\ncreate table if not exists pi_payments (\n  payment_id text primary key,\n  user_uid text references pi_users (uid) on delete set null,\n  edition_id text references nft_editions (id) on delete set null,\n  direction text not null default 'U2A' check (direction in ('U2A', 'A2U')),\n  purpose text not null default 'pool_cosign' check (purpose in ('pool_cosign', 'edition_mint', 'pool_payout', 'tip')),\n  amount_pi numeric(18, 7) not null check (amount_pi > 0),\n  memo text not null,\n  metadata jsonb not null default '{}'::jsonb,\n  status text not null default 'created' check (status in ('created', 'approved', 'completed', 'cancelled', 'failed')),\n  txid text,\n  network text not null default 'testnet' check (network in ('testnet', 'mainnet')),\n  created_at timestamptz not null default now(),\n  updated_at timestamptz not null default now()\n);\n\ncreate index if not exists idx_pi_payments_user on pi_payments (user_uid, created_at desc);\ncreate index if not exists idx_pi_payments_status on pi_payments (status);\n\ncreate table if not exists pi_votes (\n  id text primary key,\n  edition_id text not null references nft_editions (id) on delete cascade,\n  voter_uid text not null references pi_users (uid) on delete cascade,\n  direction text not null check (direction in ('up', 'down')),\n  weight integer not null check (weight > 0),\n  created_at timestamptz not null default now(),\n  constraint uq_pi_vote unique (edition_id, voter_uid)\n);\n\ncreate index if not exists idx_pi_votes_edition on pi_votes (edition_id);\n\ncreate table if not exists pool_payouts (\n  id text primary key,\n  edition_id text not null references nft_editions (id) on delete cascade,\n  recipient_uid text references pi_users (uid) on delete set null,\n  recipient_wallet text not null,\n  amount_pi numeric(18, 7) not null check (amount_pi > 0),\n  approvals_count integer not null default 0,\n  required_approvals integer not null default 3,\n  payment_id text references pi_payments (payment_id) on delete set null,\n  status text not null default 'pending' check (status in ('pending', 'signed', 'sent', 'completed', 'failed')),\n  txid text,\n  created_at timestamptz not null default now(),\n  updated_at timestamptz not null default now()\n);\n\ncreate index if not exists idx_pool_payouts_edition on pool_payouts (edition_id);\n\ncreate table if not exists pi_ledger_events (\n  id text primary key,\n  actor_uid text references pi_users (uid) on delete set null,\n  edition_id text references nft_editions (id) on delete set null,\n  kind text not null,\n  title text not null,\n  detail text not null,\n  ref_id text,\n  created_at timestamptz not null default now()\n);\n\ncreate index if not exists idx_pi_ledger_created on pi_ledger_events (created_at desc);\n";
/**
* Migration bookkeeping shared by the two appliers — `scripts/migrate.mjs`
* (deploy, `readdir`) and `src/lib/db.ts` (PGLite preview, `import.meta.glob`).
*
* Applied files are keyed by BASENAME, so the same file applies once no matter
* which directory it is globbed from. That is what makes the auth schema safe to
* copy from `migrations/auth/` into `migrations/` when an app turns sign-in on:
* a database that already has `0001_auth.sql` will not re-run it.
*
* Neither applier descends into subdirectories, so `migrations/auth/*.sql` is
* out of scope for both until it is copied up.
*/
/**
* The `_migrations` key for a migration path (or bare filename).
* @param {string} path
* @returns {string}
*/
function migrationName(path) {
	return path.split("/").pop() ?? path;
}
/**
* @param {string} path
* @returns {boolean}
*/
function isMigrationFile(path) {
	return path.endsWith(".sql");
}
/**
* Migrations in `paths` that are not yet in `applied`, in apply order.
* Non-`.sql` entries (a `readdir` also yields `migrations/auth/`) are dropped.
* @param {Iterable<string>} paths
* @param {Iterable<string>} applied
* @returns {Array<{ name: string, path: string }>}
*/
function pendingMigrations(paths, applied) {
	const done = new Set(applied);
	return [...paths].filter(isMigrationFile).map((path) => ({
		name: migrationName(path),
		path
	})).sort((a, b) => a.name.localeCompare(b.name)).filter(({ name }) => !done.has(name));
}
var rawDatabaseUrl = typeof process !== "undefined" ? process.env.DATABASE_URL : void 0;
var databaseUrl = rawDatabaseUrl && rawDatabaseUrl.trim() ? rawDatabaseUrl : void 0;
/**
* Active backend: real **Neon** when `DATABASE_URL` is set (deployed / configured
* sandbox), otherwise a local embedded **PGLite** (Postgres compiled to WASM) so
* the app has a working database even with nothing configured — the live preview
* included. Swap in Neon later by just setting `DATABASE_URL`; no code changes.
*/
var dbSource = databaseUrl ? "neon" : "pglite";
/**
* Init state lives on globalThis as promises: dev HMR creates new instances of
* this module, and two instances racing module-level state would open a second
* pool or run two concurrent PGLite migration passes (whose duplicate
* `_migrations` insert rejects — and would get memoized, poisoning every later
* `getSql()`). A failed init clears its slot so the next call retries.
*/
var globalRef = globalThis;
/**
* Result-type parity: Postgres sends every value as text plus a type OID — the
* JS value is the DRIVER's parsing choice, and pg and PGLite disagree (pg:
* int8 -> string, date -> local-midnight Date; PGLite: int8 -> BigInt, which
* JSON.stringify rejects, date -> UTC Date). Normalize both so preview and
* production return identical, JSON-safe shapes:
*   int8/bigint (incl. count(*)) -> number (past 2^53 loses precision — cast
*                                   `::text` if you ever need huge integers)
*   date                         -> 'YYYY-MM-DD' string
*   interval                     -> Postgres interval text
* numeric already comes back as a string on both (arbitrary precision).
*/
var OID_INT8 = 20;
var OID_DATE = 1082;
var OID_INTERVAL = 1186;
var identity = (v) => v;
/** Wrap a query runner in the tagged-template + `.query()` `Sql` surface. */
function toSql(run) {
	const sql = (async (strings, ...values) => {
		let text = strings[0];
		for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
		return run(text, values);
	});
	sql.query = (text, params = []) => run(text, params);
	return sql;
}
function createNeonSql() {
	globalRef.__pgSqlPromise__ ??= (async () => {
		try {
			const { Pool, types } = await import("../_libs/pg.mjs");
			types.setTypeParser(OID_INT8, Number);
			types.setTypeParser(OID_DATE, identity);
			types.setTypeParser(OID_INTERVAL, identity);
			const pool = new Pool({ connectionString: databaseUrl });
			return toSql(async (text, params) => {
				return (await pool.query(text, params)).rows;
			});
		} catch {
			console.warn("[AI Studio] Database not connected — mock active");
			return toSql(async () => []);
		}
	})().catch((err) => {
		globalRef.__pgSqlPromise__ = void 0;
		throw err;
	});
	return globalRef.__pgSqlPromise__;
}
async function createPgliteSql() {
	globalRef.__pgliteInstance__ ??= (async () => {
		const { PGlite } = await import("../_libs/electric-sql__pglite.mjs").then((n) => n.t);
		const pg = new PGlite({ parsers: {
			[OID_INT8]: Number,
			[OID_DATE]: identity,
			[OID_INTERVAL]: identity
		} });
		await pg.waitReady;
		await pg.exec("create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())");
		return pg;
	})().catch((err) => {
		globalRef.__pgliteInstance__ = void 0;
		throw err;
	});
	const pg = await globalRef.__pgliteInstance__;
	const migrate = async () => {
		const migrations = /* #__PURE__ */ Object.assign({ "/migrations/0001_pi_base.sql": _0001_pi_base_default });
		const done = (await pg.query("select name from _migrations")).rows.map((r) => r.name);
		for (const { name, path } of pendingMigrations(Object.keys(migrations), done)) await pg.transaction(async (tx) => {
			await tx.exec(migrations[path]);
			await tx.query("insert into _migrations (name) values ($1)", [name]);
		});
	};
	const pass = (globalRef.__pgliteMigrateChain__ ?? Promise.resolve()).catch(() => void 0).then(migrate);
	globalRef.__pgliteMigrateChain__ = pass;
	await pass;
	return toSql(async (text, params) => {
		return (await pg.query(text, params)).rows;
	});
}
var sqlPromise = null;
async function createSql() {
	if (typeof window !== "undefined") throw new Error("@/lib/db is server-only — call getSql() from a createServerFn handler or a server route loader, never from client code.");
	return dbSource === "neon" ? createNeonSql() : createPgliteSql();
}
/**
* Get the shared, **server-only** SQL client. Neon when `DATABASE_URL` is set,
* otherwise the local PGLite fallback. Memoized — safe to call per request.
*
* Schema comes from `migrations/*.sql`, auto-applied before the first query on
* both backends — define tables there, never inline in server functions.
*/
function getSql() {
	sqlPromise ??= createSql().catch((err) => {
		sqlPromise = null;
		throw err;
	});
	return sqlPromise;
}
/**
* Finish DB bootstrap before the server handles traffic.
*
* - **PGLite** (preview / no `DATABASE_URL`): open the in-memory DB and apply
*   `migrations/*.sql`. Idempotent — concurrent callers share one promise.
* - **Neon**: no-op (pool is created lazily on first query).
*
* Vite `configureServer` awaits this at dev startup; production imports of this
* module kick it off immediately (see bottom of file).
*/
function ensureDbReady() {
	if (dbSource !== "pglite") return Promise.resolve();
	return getSql().then(() => void 0);
}
var globalBoot = globalThis;
if (typeof window === "undefined" && dbSource === "pglite") globalBoot.__pgBootstrapPromise__ ??= ensureDbReady().catch((err) => {
	globalBoot.__pgBootstrapPromise__ = void 0;
	console.error("[db] PGLite bootstrap failed:", err);
	throw err;
});
var DEFAULT_PI_API_URL = "https://api.minepi.com/v2";
var APP_STUDIO_LOGIN_URL = "https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login";
var ALLOWED_PI_HOSTS = /* @__PURE__ */ new Set(["api.minepi.com"]);
var appStudioLoginResponseSchema = object({
	sessionToken: string().min(1),
	user: object({
		uid: string().min(1),
		username: string().min(1)
	})
});
function readEnv(key) {
	return (typeof process !== "undefined" ? process.env[key]?.trim() : void 0) || void 0;
}
function readIntEnv(key, fallback, min, max) {
	const raw = readEnv(key);
	if (!raw) return fallback;
	const n = Number.parseInt(raw, 10);
	return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
}
function readFloatEnv(key, fallback, min, max) {
	const raw = readEnv(key);
	if (!raw) return fallback;
	const n = Number.parseFloat(raw);
	return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
}
/** Resolves PI_API_URL safely, restricting outbound calls to official Pi HTTPS hosts and normalizing /v2. */
function resolvePiApiUrl() {
	const candidate = readEnv("PI_API_URL") ?? DEFAULT_PI_API_URL;
	try {
		const parsed = new URL(candidate);
		if (parsed.protocol !== "https:" || !ALLOWED_PI_HOSTS.has(parsed.hostname)) return DEFAULT_PI_API_URL;
		const clean = parsed.toString().replace(/\/+$/, "");
		return clean.endsWith("/v2") ? clean : `${clean}/v2`;
	} catch {
		return DEFAULT_PI_API_URL;
	}
}
function resolveNetwork() {
	return (readEnv("VITE_PI_NETWORK") ?? PI_DEFAULTS.network).toLowerCase() === "mainnet" ? "mainnet" : "testnet";
}
function resolveAuthorizedCosignAmount() {
	return readFloatEnv("PI_DEFAULT_COSIGN_AMOUNT", readFloatEnv("VITE_PI_DEFAULT_COSIGN_AMOUNT", PI_DEFAULTS.defaultCosignAmount, 1e-4, 1e5), 1e-4, 1e5);
}
function resolveRoyaltySplitBps() {
	const pool = readIntEnv("PI_EDITION_ROYALTY_POOL_BPS", PI_DEFAULTS.royaltySplitBps.pool, 0, 1e4);
	const artist = readIntEnv("PI_EDITION_ARTIST_BPS", PI_DEFAULTS.royaltySplitBps.artist, 0, 1e4);
	const platform = readIntEnv("PI_EDITION_PLATFORM_BPS", PI_DEFAULTS.royaltySplitBps.platform, 0, 1e4);
	const council = readIntEnv("PI_EDITION_COUNCIL_BPS", PI_DEFAULTS.royaltySplitBps.council, 0, 1e4);
	if (pool + artist + platform + council !== 1e4) return PI_DEFAULTS.royaltySplitBps;
	return {
		pool,
		artist,
		platform,
		council
	};
}
var piPlatformPaymentSchema = object({
	identifier: string().min(4),
	user_uid: string().min(1),
	amount: number().finite().positive(),
	memo: string(),
	direction: string().optional(),
	metadata: record(string(), unknown()).optional(),
	status: object({
		developer_approved: boolean().optional(),
		transaction_verified: boolean().optional(),
		developer_completed: boolean().optional(),
		cancelled: boolean().optional(),
		user_cancelled: boolean().optional()
	}).optional(),
	transaction: object({
		txid: string().min(1),
		verified: boolean().optional()
	}).nullable().optional()
});
/**
* Exchanges a Pi accessToken with App Studio backend (never calls Pi /v2/me directly).
* Only the returned uid and username may be trusted as the caller's identity.
*/
async function exchangePiAccessToken(accessToken) {
	const res = await fetch(APP_STUDIO_LOGIN_URL, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Accept: "application/json"
		},
		body: JSON.stringify({ accessToken }),
		signal: AbortSignal.timeout(8e3)
	});
	if (!res.ok) throw new Error("Pi sign-in could not be verified by App Studio.");
	const parsed = appStudioLoginResponseSchema.safeParse(await res.json());
	if (!parsed.success) throw new Error("App Studio returned an invalid authentication response.");
	return parsed.data;
}
function readPiApiKey() {
	return readEnv("PI_NETWORK_API_KEY") ?? readEnv("PI_API_KEY");
}
function requirePiApiKey() {
	const apiKey = readPiApiKey();
	if (!apiKey) throw new Error("PI_NETWORK_API_KEY is not configured on the server yet.");
	return apiKey;
}
/** Retrieves authoritative payment state from Pi Platform API (GET /v2/payments/:id). */
async function fetchPiPayment(apiUrl, apiKey, paymentId) {
	const res = await fetch(`${apiUrl}/payments/${encodeURIComponent(paymentId)}`, {
		method: "GET",
		headers: {
			Authorization: `Key ${apiKey}`,
			Accept: "application/json"
		},
		signal: AbortSignal.timeout(1e4)
	});
	if (!res.ok) throw new Error(`Could not retrieve payment from Pi Platform API (${res.status}).`);
	const parsed = piPlatformPaymentSchema.safeParse(await res.json());
	if (!parsed.success) throw new Error("Pi Platform API returned an unexpected payment payload.");
	return parsed.data;
}
/** Validates that a Pi-reported payment matches server-owned U2A offer rules and caller identity. */
function validateU2APayment(remote, expectedUserUid, expectedTrackId) {
	if (remote.direction && remote.direction !== "user_to_app") throw new Error("Only user_to_app payments are accepted by this endpoint.");
	if (remote.user_uid !== expectedUserUid) throw new Error("Payment does not belong to the verified pioneer.");
	const expectedAmount = resolveAuthorizedCosignAmount();
	if (Math.abs(remote.amount - expectedAmount) > 1e-6) throw new Error(`Unexpected payment amount; expected ${expectedAmount} Pi.`);
	const meta = remote.metadata ?? {};
	const metaApp = typeof meta.app === "string" ? meta.app : void 0;
	const metaPurpose = typeof meta.purpose === "string" ? meta.purpose : void 0;
	const metaTrackId = typeof meta.trackId === "string" ? meta.trackId : void 0;
	if (metaApp && metaApp !== "hype4pi") throw new Error("Payment metadata app mismatch.");
	if (metaPurpose && metaPurpose !== "pool_cosign") throw new Error("Unsupported payment purpose.");
	if (expectedTrackId && metaTrackId && metaTrackId !== expectedTrackId) throw new Error("Payment metadata track mismatch.");
	return {
		trackId: metaTrackId ?? expectedTrackId,
		purpose: "pool_cosign",
		amount: expectedAmount
	};
}
async function upsertVerifiedUser(user) {
	await (await getSql())`
    insert into pi_users (uid, username, updated_at)
    values (${user.uid}, ${user.username}, now())
    on conflict (uid) do update
      set username = excluded.username,
          updated_at = now()
  `;
}
async function resolveEditionId(sql, trackId) {
	if (!trackId) return null;
	return (await sql`select id from nft_editions where track_id = ${trackId} limit 1`)[0]?.id ?? null;
}
/**
* Atomically marks a verified payment completed and grants pool credit + holding exactly once.
* Concurrent retries cannot double-fulfill because the conditional UPDATE only returns a row once.
*/
async function fulfillVerifiedPaymentOnce(sql, paymentId, userUid, txid) {
	const row = (await sql`
    update pi_payments
    set status = ${"completed"}, txid = ${txid}, updated_at = now()
    where payment_id = ${paymentId}
      and user_uid = ${userUid}
      and status <> ${"completed"}
    returning edition_id, amount_pi::text
  `)[0];
	if (!row) return false;
	if (row.edition_id) {
		const amount = Number(row.amount_pi);
		if (Number.isFinite(amount) && amount > 0) await sql`
        update nft_editions
        set total_pool_pi = total_pool_pi + ${amount}, updated_at = now()
        where id = ${row.edition_id}
      `;
		await sql`
      insert into nft_holdings (id, edition_id, owner_uid, share_bps, source, txid)
      values (${`h-${row.edition_id}-${userUid}`}, ${row.edition_id}, ${userUid}, ${100}, ${"cosign"}, ${txid})
      on conflict (edition_id, owner_uid) do nothing
    `;
	}
	await sql`
    insert into pi_ledger_events (id, actor_uid, edition_id, kind, title, detail, ref_id)
    values (${`ev-${paymentId}-done`}, ${userUid}, ${row.edition_id ?? null}, ${"payment"}, ${"Pi payment completed"}, ${`Confirmed tx ${txid.slice(0, 12)}…`}, ${paymentId})
    on conflict (id) do nothing
  `;
	return true;
}
var getPiServerStatus_createServerFn_handler = createServerRpc({
	id: "8483e7aab4ea02e70cda55c6ca712585094a7b9086a6fb7e64713bb32ab83eb6",
	name: "getPiServerStatus",
	filename: "src/lib/pi-server.ts"
}, (opts) => getPiServerStatus.__executeServer(opts));
var getPiServerStatus = createServerFn({ method: "GET" }).handler(getPiServerStatus_createServerFn_handler, async () => {
	const sandboxRaw = readEnv("VITE_PI_SANDBOX");
	const sandbox = sandboxRaw === void 0 ? PI_DEFAULTS.sandbox : sandboxRaw.toLowerCase() === "true" || sandboxRaw === "1";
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
			total: readIntEnv("PI_MULTISIG_TOTAL", PI_DEFAULTS.multisig.total, 1, 15)
		},
		royaltySplitBps: resolveRoyaltySplitBps(),
		mintRules: {
			approvalThreshold: readFloatEnv("PI_MINT_APPROVAL_THRESHOLD", PI_DEFAULTS.mintRules.approvalThreshold, .5, 1),
			quorumWeight: readIntEnv("PI_MINT_QUORUM_WEIGHT", PI_DEFAULTS.mintRules.quorumWeight, 1, 1e5)
		}
	};
});
var verifySessionSchema = object({ accessToken: string().min(10).max(4096) });
/** Exchanges the Pi accessToken with App Studio backend and stores only the verified uid and username. */
var verifyPiSession_createServerFn_handler = createServerRpc({
	id: "23f313a9ac6c69d5007ed55651c3c0e11ebedf5bfb13864bf3eb8627c36711dd",
	name: "verifyPiSession",
	filename: "src/lib/pi-server.ts"
}, (opts) => verifyPiSession.__executeServer(opts));
var verifyPiSession = createServerFn({ method: "POST" }).validator((input) => verifySessionSchema.parse(input)).handler(verifyPiSession_createServerFn_handler, async ({ data }) => {
	const session = await exchangePiAccessToken(data.accessToken);
	try {
		await upsertVerifiedUser(session.user);
	} catch {}
	return {
		sessionToken: session.sessionToken,
		user: {
			uid: session.user.uid,
			username: session.user.username
		},
		network: resolveNetwork()
	};
});
var approvePaymentSchema = object({
	accessToken: string().min(10).max(4096),
	paymentId: string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/),
	trackId: string().min(1).max(120).optional()
});
/** Step 2 of U2A payment: retrieves & validates the payment from Pi, persists it, and approves via POST /v2/payments/:id/approve. */
var approvePiPayment_createServerFn_handler = createServerRpc({
	id: "ae46df49404c14d843363de5516f9305076eb89646915480f3d90f0be2773fcd",
	name: "approvePiPayment",
	filename: "src/lib/pi-server.ts"
}, (opts) => approvePiPayment.__executeServer(opts));
var approvePiPayment = createServerFn({ method: "POST" }).validator((input) => approvePaymentSchema.parse(input)).handler(approvePiPayment_createServerFn_handler, async ({ data }) => {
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
		userUid: user.uid
	};
	await sql`
      insert into pi_payments (payment_id, user_uid, edition_id, direction, purpose, amount_pi, memo, metadata, status, network, updated_at)
      values (${data.paymentId}, ${user.uid}, ${editionId}, ${"U2A"}, ${validated.purpose}, ${validated.amount}, ${remote.memo.slice(0, 100)}, ${JSON.stringify(metadata)}::jsonb, ${"created"}, ${network}, now())
      on conflict (payment_id) do nothing
    `;
	if (remote.status?.developer_approved || remote.status?.developer_completed) {
		const nextStatus = remote.status.developer_completed ? "completed" : "approved";
		await sql`
        update pi_payments
        set status = case when status = ${"completed"} then status else ${nextStatus} end,
            updated_at = now()
        where payment_id = ${data.paymentId} and user_uid = ${user.uid}
      `;
		return {
			ok: true,
			paymentId: data.paymentId,
			status: nextStatus
		};
	}
	const res = await fetch(`${apiUrl}/payments/${encodeURIComponent(data.paymentId)}/approve`, {
		method: "POST",
		headers: {
			Authorization: `Key ${apiKey}`,
			Accept: "application/json"
		},
		signal: AbortSignal.timeout(1e4)
	});
	if (!res.ok) throw new Error(`Pi Platform API rejected approval (${res.status}).`);
	await sql`
      update pi_payments
      set status = case when status = ${"completed"} then status else ${"approved"} end,
          updated_at = now()
      where payment_id = ${data.paymentId} and user_uid = ${user.uid}
    `;
	return {
		ok: true,
		paymentId: data.paymentId,
		status: "approved"
	};
});
var completePaymentSchema = object({
	accessToken: string().min(10).max(4096),
	paymentId: string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/),
	txid: string().min(8).max(128).regex(/^[A-Za-z0-9]+$/)
});
/** Step 3 of U2A payment: retrieves & validates the payment + txid, calls POST /v2/payments/:id/complete, and fulfills exactly once. */
var completePiPayment_createServerFn_handler = createServerRpc({
	id: "7a8433642b2a5359291ff2245282a3e6885b1c57df81eab595f571129436556d",
	name: "completePiPayment",
	filename: "src/lib/pi-server.ts"
}, (opts) => completePiPayment.__executeServer(opts));
var completePiPayment = createServerFn({ method: "POST" }).validator((input) => completePaymentSchema.parse(input)).handler(completePiPayment_createServerFn_handler, async ({ data }) => {
	const apiKey = requirePiApiKey();
	const { user } = await exchangePiAccessToken(data.accessToken);
	const apiUrl = resolvePiApiUrl();
	const remote = await fetchPiPayment(apiUrl, apiKey, data.paymentId);
	const validated = validateU2APayment(remote, user.uid);
	if (remote.transaction?.txid && remote.transaction.txid !== data.txid) throw new Error("Transaction ID does not match Pi Platform record.");
	const verifiedTxid = remote.transaction?.txid ?? data.txid;
	const sql = await getSql();
	const editionId = await resolveEditionId(sql, validated.trackId);
	const network = resolveNetwork();
	await sql`
      insert into pi_payments (payment_id, user_uid, edition_id, direction, purpose, amount_pi, memo, metadata, status, network, updated_at)
      values (${data.paymentId}, ${user.uid}, ${editionId}, ${"U2A"}, ${validated.purpose}, ${validated.amount}, ${remote.memo.slice(0, 100)}, ${JSON.stringify({
		app: "hype4pi",
		purpose: validated.purpose,
		trackId: validated.trackId ?? null,
		userUid: user.uid
	})}::jsonb, ${"approved"}, ${network}, now())
      on conflict (payment_id) do nothing
    `;
	if (!remote.status?.developer_completed) {
		const res = await fetch(`${apiUrl}/payments/${encodeURIComponent(data.paymentId)}/complete`, {
			method: "POST",
			headers: {
				Authorization: `Key ${apiKey}`,
				"Content-Type": "application/json",
				Accept: "application/json"
			},
			body: JSON.stringify({ txid: verifiedTxid }),
			signal: AbortSignal.timeout(1e4)
		});
		if (!res.ok) throw new Error(`Pi Platform API rejected completion (${res.status}).`);
	}
	await fulfillVerifiedPaymentOnce(sql, data.paymentId, user.uid, verifiedTxid);
	return {
		ok: true,
		paymentId: data.paymentId,
		txid: verifiedTxid,
		status: "completed"
	};
});
var incompletePaymentSchema = object({
	accessToken: string().min(10).max(4096),
	paymentId: string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/)
});
/** Resumes an incomplete U2A payment reported by Pi.authenticate using authoritative Pi Platform state. */
var resumeIncompletePiPayment_createServerFn_handler = createServerRpc({
	id: "1d978f5d853c72759270bb5b3b39b0e0458daae44b6ad2dac945c59501fb8c2e",
	name: "resumeIncompletePiPayment",
	filename: "src/lib/pi-server.ts"
}, (opts) => resumeIncompletePiPayment.__executeServer(opts));
var resumeIncompletePiPayment = createServerFn({ method: "POST" }).validator((input) => incompletePaymentSchema.parse(input)).handler(resumeIncompletePiPayment_createServerFn_handler, async ({ data }) => {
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
      values (${data.paymentId}, ${user.uid}, ${editionId}, ${"U2A"}, ${validated.purpose}, ${validated.amount}, ${remote.memo.slice(0, 100)}, ${JSON.stringify({
		app: "hype4pi",
		purpose: validated.purpose,
		trackId: validated.trackId ?? null,
		userUid: user.uid
	})}::jsonb, ${"created"}, ${network}, now())
      on conflict (payment_id) do nothing
    `;
	if (remote.status?.cancelled || remote.status?.user_cancelled) {
		await sql`
        update pi_payments set status = ${"cancelled"}, updated_at = now()
        where payment_id = ${data.paymentId} and user_uid = ${user.uid} and status <> ${"completed"}
      `;
		return {
			ok: true,
			paymentId: data.paymentId,
			action: "cancelled"
		};
	}
	if (remote.status?.developer_completed && remote.transaction?.txid) {
		await fulfillVerifiedPaymentOnce(sql, data.paymentId, user.uid, remote.transaction.txid);
		return {
			ok: true,
			paymentId: data.paymentId,
			action: "completed",
			txid: remote.transaction.txid
		};
	}
	if (!remote.status?.developer_approved) {
		const approveRes = await fetch(`${apiUrl}/payments/${encodeURIComponent(data.paymentId)}/approve`, {
			method: "POST",
			headers: {
				Authorization: `Key ${apiKey}`,
				Accept: "application/json"
			},
			signal: AbortSignal.timeout(1e4)
		});
		if (!approveRes.ok) throw new Error(`Could not approve incomplete payment (${approveRes.status}).`);
		await sql`
        update pi_payments set status = ${"approved"}, updated_at = now()
        where payment_id = ${data.paymentId} and user_uid = ${user.uid} and status <> ${"completed"}
      `;
		if (!remote.transaction?.txid) return {
			ok: true,
			paymentId: data.paymentId,
			action: "approved"
		};
	}
	if (remote.transaction?.txid) {
		const completeRes = await fetch(`${apiUrl}/payments/${encodeURIComponent(data.paymentId)}/complete`, {
			method: "POST",
			headers: {
				Authorization: `Key ${apiKey}`,
				"Content-Type": "application/json",
				Accept: "application/json"
			},
			body: JSON.stringify({ txid: remote.transaction.txid }),
			signal: AbortSignal.timeout(1e4)
		});
		if (!completeRes.ok) throw new Error(`Could not complete incomplete payment (${completeRes.status}).`);
		await fulfillVerifiedPaymentOnce(sql, data.paymentId, user.uid, remote.transaction.txid);
		return {
			ok: true,
			paymentId: data.paymentId,
			action: "completed",
			txid: remote.transaction.txid
		};
	}
	return {
		ok: true,
		paymentId: data.paymentId,
		action: "pending"
	};
});
var cancelPaymentSchema = object({
	accessToken: string().min(10).max(4096),
	paymentId: string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/)
});
/** Cancels an interrupted or rejected U2A payment via POST /v2/payments/:id/cancel. */
var cancelPiPayment_createServerFn_handler = createServerRpc({
	id: "302cecb9d9168425f85a10cc7b5d1cce2c24a7916e950d513d10f650a21bd374",
	name: "cancelPiPayment",
	filename: "src/lib/pi-server.ts"
}, (opts) => cancelPiPayment.__executeServer(opts));
var cancelPiPayment = createServerFn({ method: "POST" }).validator((input) => cancelPaymentSchema.parse(input)).handler(cancelPiPayment_createServerFn_handler, async ({ data }) => {
	const apiKey = requirePiApiKey();
	const { user } = await exchangePiAccessToken(data.accessToken);
	const sql = await getSql();
	const rows = await sql`
      select user_uid from pi_payments where payment_id = ${data.paymentId} limit 1
    `;
	if (rows[0]?.user_uid && rows[0].user_uid !== user.uid) throw new Error("Payment does not belong to this pioneer.");
	const apiUrl = resolvePiApiUrl();
	const res = await fetch(`${apiUrl}/payments/${encodeURIComponent(data.paymentId)}/cancel`, {
		method: "POST",
		headers: {
			Authorization: `Key ${apiKey}`,
			Accept: "application/json"
		},
		signal: AbortSignal.timeout(1e4)
	});
	if (!res.ok) throw new Error(`Pi Platform API rejected cancellation (${res.status}).`);
	await sql`
      update pi_payments
      set status = ${"cancelled"}, updated_at = now()
      where payment_id = ${data.paymentId} and user_uid = ${user.uid} and status <> ${"completed"}
    `;
	return {
		ok: true,
		paymentId: data.paymentId,
		status: "cancelled"
	};
});
var walletOverviewSchema = object({ accessToken: string().min(10).max(4096) });
/** Returns the verified pioneer's wallet records, NFT holdings, and recent payments. */
var getWalletOverview_createServerFn_handler = createServerRpc({
	id: "0fbdddb7e039c504b1f86b492bb7d0ef1d74014d736a5e88b894cb6483a65017",
	name: "getWalletOverview",
	filename: "src/lib/pi-server.ts"
}, (opts) => getWalletOverview.__executeServer(opts));
var getWalletOverview = createServerFn({ method: "POST" }).validator((input) => walletOverviewSchema.parse(input)).handler(getWalletOverview_createServerFn_handler, async ({ data }) => {
	const { user } = await exchangePiAccessToken(data.accessToken);
	const sql = await getSql();
	const [wallets, holdings, payments] = await Promise.all([
		sql`
        select id, address, label, network
        from pi_wallets
        where user_uid = ${user.uid}
        order by created_at desc
      `,
		sql`
        select edition_id, share_bps, source, txid
        from nft_holdings
        where owner_uid = ${user.uid}
        order by acquired_at desc
      `,
		sql`
        select payment_id, amount_pi::text, status, purpose, txid
        from pi_payments
        where user_uid = ${user.uid}
        order by created_at desc
        limit 20
      `
	]);
	return {
		user: {
			uid: user.uid,
			username: user.username
		},
		wallets,
		holdings,
		payments
	};
});
export { approvePiPayment_createServerFn_handler, cancelPiPayment_createServerFn_handler, completePiPayment_createServerFn_handler, getPiServerStatus_createServerFn_handler, getWalletOverview_createServerFn_handler, resumeIncompletePiPayment_createServerFn_handler, verifyPiSession_createServerFn_handler };
