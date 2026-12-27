import { t as createServerRpc } from "./createServerRpc-DAydqu_B.mjs";
import { n as createServerFn } from "./ssr.mjs";
import { a as string, i as object, r as number, t as _enum } from "../_libs/zod.mjs";
import { n as PI_DEFAULTS } from "./pi-config-Dn2xvzQN.mjs";
// node_modules/.nitro/vite/services/ssr/assets/pi-server-g1NqkG2I.js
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
var ALLOWED_PI_HOSTS = /* @__PURE__ */ new Set(["api.minepi.com"]);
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
/** Resolves PI_API_URL safely, restricting outbound calls to official Pi HTTPS hosts. */
function resolvePiApiUrl() {
	const candidate = readEnv("PI_API_URL") ?? DEFAULT_PI_API_URL;
	try {
		const parsed = new URL(candidate);
		if (parsed.protocol !== "https:" || !ALLOWED_PI_HOSTS.has(parsed.hostname)) return DEFAULT_PI_API_URL;
		return parsed.toString().replace(/\/+$/, "");
	} catch {
		return DEFAULT_PI_API_URL;
	}
}
function resolveNetwork() {
	return (readEnv("VITE_PI_NETWORK") ?? PI_DEFAULTS.network).toLowerCase() === "mainnet" ? "mainnet" : "testnet";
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
function isValidWalletAddress(address) {
	return /^G[A-Z2-7]{55}$/.test(address);
}
async function verifyAccessToken(accessToken) {
	const apiUrl = resolvePiApiUrl();
	const res = await fetch(`${apiUrl}/me`, {
		method: "GET",
		headers: {
			Authorization: `Bearer ${accessToken}`,
			Accept: "application/json"
		},
		signal: AbortSignal.timeout(8e3)
	});
	if (!res.ok) throw new Error("Pi session could not be verified with Platform API.");
	const data = await res.json();
	if (typeof data.uid !== "string" || !data.uid || typeof data.username !== "string" || !data.username) throw new Error("Pi Platform API returned an invalid user profile.");
	return {
		uid: data.uid,
		username: data.username,
		wallet_address: typeof data.wallet_address === "string" && isValidWalletAddress(data.wallet_address) ? data.wallet_address : void 0
	};
}
function requirePiApiKey() {
	const apiKey = readEnv("PI_API_KEY");
	if (!apiKey) throw new Error("PI_API_KEY is not configured on the server yet.");
	return apiKey;
}
async function upsertUserAndWallet(user, fallbackWallet) {
	const sql = await getSql();
	const network = resolveNetwork();
	const wallet = user.wallet_address ?? (fallbackWallet && isValidWalletAddress(fallbackWallet) ? fallbackWallet : void 0);
	await sql`
    insert into pi_users (uid, username, wallet_address, updated_at)
    values (${user.uid}, ${user.username}, ${wallet ?? null}, now())
    on conflict (uid) do update
      set username = excluded.username,
          wallet_address = coalesce(excluded.wallet_address, pi_users.wallet_address),
          updated_at = now()
  `;
	if (wallet) await sql`
      insert into pi_wallets (id, user_uid, address, label, network, verified_at, updated_at)
      values (${`w-${user.uid}-${network}`}, ${user.uid}, ${wallet}, ${"Primary Pi Wallet"}, ${network}, now(), now())
      on conflict (address) do update
        set user_uid = excluded.user_uid,
            network = excluded.network,
            verified_at = now(),
            updated_at = now()
    `;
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
			total: readIntEnv("PI_MULTISIG_TOTAL", PI_DEFAULTS.multisig.total, 1, 15)
		},
		royaltySplitBps: resolveRoyaltySplitBps(),
		mintRules: {
			approvalThreshold: readFloatEnv("PI_MINT_APPROVAL_THRESHOLD", PI_DEFAULTS.mintRules.approvalThreshold, .5, 1),
			quorumWeight: readIntEnv("PI_MINT_QUORUM_WEIGHT", PI_DEFAULTS.mintRules.quorumWeight, 1, 1e5)
		}
	};
});
var verifySessionSchema = object({
	accessToken: string().min(10).max(4096),
	walletAddress: string().optional()
});
/** Verifies the Pioneer access token with Pi Platform API /v2/me and syncs user + wallet rows. */
var verifyPiSession_createServerFn_handler = createServerRpc({
	id: "23f313a9ac6c69d5007ed55651c3c0e11ebedf5bfb13864bf3eb8627c36711dd",
	name: "verifyPiSession",
	filename: "src/lib/pi-server.ts"
}, (opts) => verifyPiSession.__executeServer(opts));
var verifyPiSession = createServerFn({ method: "POST" }).validator((input) => verifySessionSchema.parse(input)).handler(verifyPiSession_createServerFn_handler, async ({ data }) => {
	const user = await verifyAccessToken(data.accessToken);
	await upsertUserAndWallet(user, data.walletAddress);
	return {
		uid: user.uid,
		username: user.username,
		walletAddress: user.wallet_address ?? null,
		network: resolveNetwork()
	};
});
var approvePaymentSchema = object({
	accessToken: string().min(10).max(4096),
	paymentId: string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/),
	amount: number().finite().positive().max(1e6),
	memo: string().min(1).max(100),
	trackId: string().min(1).max(120).optional(),
	purpose: _enum([
		"pool_cosign",
		"edition_mint",
		"tip"
	]).default("pool_cosign")
});
/** Step 2 of U2A payment: approves the payment server-side via POST /v2/payments/:id/approve. */
var approvePiPayment_createServerFn_handler = createServerRpc({
	id: "ae46df49404c14d843363de5516f9305076eb89646915480f3d90f0be2773fcd",
	name: "approvePiPayment",
	filename: "src/lib/pi-server.ts"
}, (opts) => approvePiPayment.__executeServer(opts));
var approvePiPayment = createServerFn({ method: "POST" }).validator((input) => approvePaymentSchema.parse(input)).handler(approvePiPayment_createServerFn_handler, async ({ data }) => {
	const apiKey = requirePiApiKey();
	const user = await verifyAccessToken(data.accessToken);
	await upsertUserAndWallet(user);
	const apiUrl = resolvePiApiUrl();
	const network = resolveNetwork();
	const sql = await getSql();
	const editionId = (data.trackId ? await sql`select id from nft_editions where track_id = ${data.trackId} limit 1` : [])[0]?.id ?? null;
	const metadata = {
		app: "hype4pi",
		purpose: data.purpose,
		trackId: data.trackId ?? null,
		userUid: user.uid
	};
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
      insert into pi_payments (payment_id, user_uid, edition_id, direction, purpose, amount_pi, memo, metadata, status, network, updated_at)
      values (${data.paymentId}, ${user.uid}, ${editionId}, ${"U2A"}, ${data.purpose}, ${data.amount}, ${data.memo}, ${JSON.stringify(metadata)}::jsonb, ${"approved"}, ${network}, now())
      on conflict (payment_id) do update
        set status = ${"approved"},
            updated_at = now()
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
/** Step 3 of U2A payment: completes via POST /v2/payments/:id/complete and updates pool/ledger DB. */
var completePiPayment_createServerFn_handler = createServerRpc({
	id: "7a8433642b2a5359291ff2245282a3e6885b1c57df81eab595f571129436556d",
	name: "completePiPayment",
	filename: "src/lib/pi-server.ts"
}, (opts) => completePiPayment.__executeServer(opts));
var completePiPayment = createServerFn({ method: "POST" }).validator((input) => completePaymentSchema.parse(input)).handler(completePiPayment_createServerFn_handler, async ({ data }) => {
	const apiKey = requirePiApiKey();
	const user = await verifyAccessToken(data.accessToken);
	const sql = await getSql();
	const payment = (await sql`
      select payment_id, user_uid, edition_id, amount_pi::text, purpose, status
      from pi_payments
      where payment_id = ${data.paymentId}
      limit 1
    `)[0];
	if (payment && payment.user_uid && payment.user_uid !== user.uid) throw new Error("Payment does not belong to this pioneer.");
	const apiUrl = resolvePiApiUrl();
	const res = await fetch(`${apiUrl}/payments/${encodeURIComponent(data.paymentId)}/complete`, {
		method: "POST",
		headers: {
			Authorization: `Key ${apiKey}`,
			"Content-Type": "application/json",
			Accept: "application/json"
		},
		body: JSON.stringify({ txid: data.txid }),
		signal: AbortSignal.timeout(1e4)
	});
	if (!res.ok) throw new Error(`Pi Platform API rejected completion (${res.status}).`);
	await sql`
      update pi_payments
      set status = ${"completed"}, txid = ${data.txid}, updated_at = now()
      where payment_id = ${data.paymentId}
    `;
	if (payment?.edition_id && payment.status !== "completed") {
		const amount = Number(payment.amount_pi);
		if (Number.isFinite(amount) && amount > 0) await sql`
          update nft_editions
          set total_pool_pi = total_pool_pi + ${amount}, updated_at = now()
          where id = ${payment.edition_id}
        `;
		await sql`
        insert into nft_holdings (id, edition_id, owner_uid, share_bps, source, txid)
        values (${`h-${payment.edition_id}-${user.uid}`}, ${payment.edition_id}, ${user.uid}, ${100}, ${"cosign"}, ${data.txid})
        on conflict (edition_id, owner_uid) do nothing
      `;
	}
	await sql`
      insert into pi_ledger_events (id, actor_uid, edition_id, kind, title, detail, ref_id)
      values (${`ev-${data.paymentId}-done`}, ${user.uid}, ${payment?.edition_id ?? null}, ${"payment"}, ${"Pi payment completed"}, ${`Confirmed tx ${data.txid.slice(0, 12)}…`}, ${data.paymentId})
      on conflict (id) do nothing
    `;
	return {
		ok: true,
		paymentId: data.paymentId,
		txid: data.txid,
		status: "completed"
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
	const user = await verifyAccessToken(data.accessToken);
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
      where payment_id = ${data.paymentId}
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
	const user = await verifyAccessToken(data.accessToken);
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
			username: user.username,
			walletAddress: user.wallet_address ?? null
		},
		wallets,
		holdings,
		payments
	};
});
export { approvePiPayment_createServerFn_handler, cancelPiPayment_createServerFn_handler, completePiPayment_createServerFn_handler, getPiServerStatus_createServerFn_handler, getWalletOverview_createServerFn_handler, verifyPiSession_createServerFn_handler };
