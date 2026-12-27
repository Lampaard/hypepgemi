import { o as __toESM } from "../_runtime.mjs";
import { n as require_react, t as HugeiconsIcon } from "../_libs/hugeicons__react+react.mjs";
import { p as require_jsx_runtime, s as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as Copy, a as ThumbsDown, b as ChartColumn, c as ShieldCheck, d as Play, f as Lock, g as Disc3, h as Flame, i as ThumbsUp, l as Share2, m as Headphones, n as Users, o as Square, p as Landmark, s as SkipForward, t as Vault, u as Plus, v as Coins, x as ArrowRight, y as ChevronDown } from "../_libs/lucide-react.mjs";
import { a as record, c as unknown, i as object, o as string, r as number, t as boolean } from "../_libs/zod.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { a as POOL_SHARE, c as SEED_TRACKS, d as formatPi, f as parseYouTubeId, i as PLATFORM_SHARE, l as SIGNERS, n as COUNCIL_SHARE, o as RATES, r as EMPTY_PROFILE, s as REVENUE_PER_STREAM, t as ARTIST_SHARE, u as compact } from "./hype-data-BXlDOs3v.mjs";
import { n as PI_DEFAULTS, r as PI_ENV_TABLE, t as PI_DB_TABLES } from "./pi-config-BciuIYQK.mjs";
import { n as createServerFn, r as TSS_SERVER_FUNCTION, t as getServerFnById } from "./ssr.mjs";
import { i as PageEnter, n as ElectricMark, r as GlitchTitle, t as CosmosField } from "./motion-D_s1VEVq.mjs";
import { n as FavouriteIcon, r as FlashIcon, t as StarIcon } from "../_libs/hugeicons__core-free-icons.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-dUXkqbh1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
/**
* Frosted glass button with a pointer-tracking specular rim highlight.
* When `active` is true, a continuous cyan/gold/violet specular sweep orbits the border.
*/
function SpecularButton({ active = false, children, className, onPointerMove, onPointerLeave, type = "button", ...props }) {
	const ref = import_react.useRef(null);
	function handleMove(e) {
		const el = ref.current;
		if (el) {
			const rect = el.getBoundingClientRect();
			const x = (e.clientX - rect.left) / Math.max(rect.width, 1) * 100;
			const y = (e.clientY - rect.top) / Math.max(rect.height, 1) * 100;
			el.style.setProperty("--spec-x", `${x.toFixed(1)}%`);
			el.style.setProperty("--spec-y", `${y.toFixed(1)}%`);
		}
		onPointerMove?.(e);
	}
	function handleLeave(e) {
		const el = ref.current;
		if (el) {
			el.style.setProperty("--spec-x", "50%");
			el.style.setProperty("--spec-y", "18%");
		}
		onPointerLeave?.(e);
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
		ref,
		type,
		onPointerMove: handleMove,
		onPointerLeave: handleLeave,
		"data-active": active ? "true" : "false",
		className: cn("specular-btn relative isolate flex min-h-11 min-w-14 flex-col items-center justify-center gap-0.5 overflow-hidden rounded-2xl px-2 py-1.5 text-[11px] font-semibold transition-transform duration-150 ease-out active:scale-[0.95]", active ? "specular-btn-active text-cyan" : "text-muted hover:text-fg", className),
		...props,
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				"aria-hidden": true,
				className: "specular-rim pointer-events-none absolute inset-0 rounded-[inherit]"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				"aria-hidden": true,
				className: "specular-surface pointer-events-none absolute inset-[1.25px] rounded-[calc(1rem-1px)]"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				"aria-hidden": true,
				className: "specular-sheen pointer-events-none absolute inset-[1.25px] rounded-[calc(1rem-1px)]"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "relative z-10 flex flex-col items-center justify-center gap-0.5",
				children
			})
		]
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
object({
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
/** Retrieves authoritative payment state from Pi Platform API (GET /v2/payments/:id). */
/** Validates that a Pi-reported payment matches server-owned U2A offer rules and caller identity. */
/**
* Atomically marks a verified payment completed and grants pool credit + holding exactly once.
* Concurrent retries cannot double-fulfill because the conditional UPDATE only returns a row once.
*/
/** Public, non-secret status endpoint describing server readiness for Pi App Studio. */
var getPiServerStatus = createServerFn({ method: "GET" }).handler(createSsrRpc("8483e7aab4ea02e70cda55c6ca712585094a7b9086a6fb7e64713bb32ab83eb6"));
var verifySessionSchema = object({ accessToken: string().min(10).max(4096) });
/** Exchanges the Pi accessToken with App Studio backend and stores only the verified uid and username. */
var verifyPiSession = createServerFn({ method: "POST" }).validator((input) => verifySessionSchema.parse(input)).handler(createSsrRpc("23f313a9ac6c69d5007ed55651c3c0e11ebedf5bfb13864bf3eb8627c36711dd"));
var approvePaymentSchema = object({
	accessToken: string().min(10).max(4096),
	paymentId: string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/),
	trackId: string().min(1).max(120).optional()
});
/** Step 2 of U2A payment: retrieves & validates the payment from Pi, persists it, and approves via POST /v2/payments/:id/approve. */
var approvePiPayment = createServerFn({ method: "POST" }).validator((input) => approvePaymentSchema.parse(input)).handler(createSsrRpc("ae46df49404c14d843363de5516f9305076eb89646915480f3d90f0be2773fcd"));
var completePaymentSchema = object({
	accessToken: string().min(10).max(4096),
	paymentId: string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/),
	txid: string().min(8).max(128).regex(/^[A-Za-z0-9]+$/)
});
/** Step 3 of U2A payment: retrieves & validates the payment + txid, calls POST /v2/payments/:id/complete, and fulfills exactly once. */
var completePiPayment = createServerFn({ method: "POST" }).validator((input) => completePaymentSchema.parse(input)).handler(createSsrRpc("7a8433642b2a5359291ff2245282a3e6885b1c57df81eab595f571129436556d"));
var incompletePaymentSchema = object({
	accessToken: string().min(10).max(4096),
	paymentId: string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/)
});
/** Resumes an incomplete U2A payment reported by Pi.authenticate using authoritative Pi Platform state. */
var resumeIncompletePiPayment = createServerFn({ method: "POST" }).validator((input) => incompletePaymentSchema.parse(input)).handler(createSsrRpc("1d978f5d853c72759270bb5b3b39b0e0458daae44b6ad2dac945c59501fb8c2e"));
var cancelPaymentSchema = object({
	accessToken: string().min(10).max(4096),
	paymentId: string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/)
});
/** Cancels an interrupted or rejected U2A payment via POST /v2/payments/:id/cancel. */
var cancelPiPayment = createServerFn({ method: "POST" }).validator((input) => cancelPaymentSchema.parse(input)).handler(createSsrRpc("302cecb9d9168425f85a10cc7b5d1cce2c24a7916e950d513d10f650a21bd374"));
var walletOverviewSchema = object({ accessToken: string().min(10).max(4096) });
createServerFn({ method: "POST" }).validator((input) => walletOverviewSchema.parse(input)).handler(createSsrRpc("0fbdddb7e039c504b1f86b492bb7d0ef1d74014d736a5e88b894cb6483a65017"));
/**
* Pi Apps Platform client, following official Pi developer documentation:
*   Authentication: https://developers.minepi.com/docs/authenticate-user/Authentication
*   SDK Reference:  https://developers.minepi.com/docs/api-reference/SdkReference
*   Platform API:   https://developers.minepi.com/docs/api-reference/Platform
*
* Client steps:
*   1. SDK loaded via <script src="https://sdk.minepi.com/pi-sdk.js"><\/script> in document <head>.
*   2. Await Pi.init({ version: "2.0" }) (do NOT pass sandbox; detected automatically).
*   3. Call Pi.authenticate(["username"], onIncompletePaymentFound).
*   4. Keep only accessToken; ignore browser-returned uid and username.
*   5. Exchange accessToken once on the server (src/lib/pi-server.ts) against App Studio:
*      POST https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login
*      and trust only the returned sessionToken + user.{uid, username}.
*/
var PI_SDK_URL = PI_DEFAULTS.sdkUrl;
var initPromise = null;
function loadScript() {
	if (typeof window === "undefined") return Promise.reject(/* @__PURE__ */ new Error("Pi SDK needs a browser"));
	if (window.Pi) return Promise.resolve(window.Pi);
	return new Promise((resolve, reject) => {
		const finish = () => window.Pi ? resolve(window.Pi) : reject(/* @__PURE__ */ new Error("Pi SDK loaded without window.Pi"));
		const existing = document.querySelector("script[src=\"https://sdk.minepi.com/pi-sdk.js\"]");
		if (existing) {
			existing.addEventListener("load", finish, { once: true });
			existing.addEventListener("error", () => reject(/* @__PURE__ */ new Error("Pi SDK failed to load")), { once: true });
			return;
		}
		const script = document.createElement("script");
		script.src = PI_SDK_URL;
		script.async = true;
		script.onload = finish;
		script.onerror = () => reject(/* @__PURE__ */ new Error("Could not reach sdk.minepi.com. Open Hype4Pi inside Pi Browser."));
		document.head.appendChild(script);
	});
}
async function ensurePiInit() {
	const Pi = await loadScript();
	if (!initPromise) initPromise = Promise.resolve(Pi.init({ version: "2.0" })).catch((err) => {
		initPromise = null;
		throw err;
	});
	await initPromise;
	return Pi;
}
/**
* Authenticates the Pioneer using Pi.authenticate(["username", "payments"], onIncompletePaymentFound),
* ignores browser-supplied uid/username, and exchanges accessToken on the server via App Studio.
* Returns only the App Studio-verified identity plus any incomplete payments to resume on the server.
*/
async function authenticatePioneer(onIncompletePaymentFound) {
	const Pi = await ensurePiInit();
	const incompletePayments = [];
	const accessToken = (await Pi.authenticate(["username", "payments"], (payment) => {
		incompletePayments.push(payment);
		onIncompletePaymentFound(payment);
	})).accessToken;
	const verified = await verifyPiSession({ data: { accessToken } });
	return {
		pioneer: {
			uid: verified.user.uid,
			username: verified.user.username,
			mode: "pi"
		},
		accessToken,
		sessionToken: verified.sessionToken,
		incompletePayments
	};
}
/** Resumes an incomplete payment discovered during Pi.authenticate through the authoritative backend. */
async function resumeIncompletePayment(paymentId, accessToken) {
	return resumeIncompletePiPayment({ data: {
		accessToken,
		paymentId
	} });
}
/** Shape passed to Pi.createPayment using configured defaults. */
function buildPaymentIntent(trackTitle, trackId, amount = PI_DEFAULTS.defaultCosignAmount) {
	return {
		amount,
		memo: `Hype4Pi pool co-sign — ${trackTitle}`.slice(0, 100),
		metadata: {
			trackId,
			purpose: "pool_cosign",
			app: "hype4pi"
		}
	};
}
/**
* Runs the full 3-phase U2A payment flow against src/lib/pi-server.ts.
* Only invoke when getPiServerStatus().apiConfigured is true.
*/
async function submitPiPayment(intent, accessToken, onEvent) {
	const Pi = await ensurePiInit();
	return new Promise((resolve, reject) => {
		Pi.createPayment(intent, {
			onReadyForServerApproval: async (paymentId) => {
				onEvent?.({
					phase: "approving",
					paymentId
				});
				try {
					await approvePiPayment({ data: {
						accessToken,
						paymentId,
						trackId: intent.metadata.trackId
					} });
				} catch (err) {
					const message = err instanceof Error ? err.message : "Server approval failed.";
					onEvent?.({
						phase: "error",
						message,
						paymentId
					});
					reject(new Error(message));
				}
			},
			onReadyForServerCompletion: async (paymentId, txid) => {
				onEvent?.({
					phase: "completing",
					paymentId,
					txid
				});
				try {
					await completePiPayment({ data: {
						accessToken,
						paymentId,
						txid
					} });
					onEvent?.({
						phase: "completed",
						paymentId,
						txid
					});
					resolve();
				} catch (err) {
					const message = err instanceof Error ? err.message : "Server completion failed.";
					onEvent?.({
						phase: "error",
						message,
						paymentId
					});
					reject(new Error(message));
				}
			},
			onCancel: async (paymentId) => {
				try {
					await cancelPiPayment({ data: {
						accessToken,
						paymentId
					} });
				} catch {}
				onEvent?.({
					phase: "cancelled",
					paymentId
				});
				resolve();
			},
			onError: (error, payment) => {
				const message = error?.message || "Pi payment failed.";
				onEvent?.({
					phase: "error",
					message,
					paymentId: payment?.identifier
				});
				reject(new Error(message));
			}
		});
	});
}
var PROFILE_KEY = "hype4pi-profile";
var UPLOADS_KEY = "hype4pi-uploads";
var SESSION_KEY = "hype4pi-session";
var MAX_UPLOAD_BYTES = 15e5;
var SANDBOX = {
	uid: "sandbox-pioneer",
	username: "pioneer",
	mode: "sandbox"
};
function computeStats(t, p) {
	const vote = p.votes[t.id];
	const yes = t.yes + (vote?.dir === "up" ? vote.w : 0);
	const total = t.total + (vote ? vote.w : 0);
	const approval = total > 0 ? yes / total : 0;
	const minted = t.minted || p.forceMinted.includes(t.id) || total >= 100 && approval >= .7;
	const listens = t.listens + (p.plays[t.id] ?? 0);
	const revenue = listens * REVENUE_PER_STREAM;
	const pool = revenue * POOL_SHARE;
	const holders = Math.max(1, t.holders + (p.owned.includes(t.id) ? 1 : 0));
	return {
		yes,
		total,
		approval,
		minted,
		listens,
		revenue,
		pool,
		poolShare: pool / holders,
		holders
	};
}
function stamp(kind, title, detail) {
	return {
		id: `e-${Date.now().toString(36)}-${kind}`,
		kind,
		title,
		detail,
		at: Date.now()
	};
}
var HypeContext = import_react.createContext(null);
function readJson(key) {
	try {
		const raw = localStorage.getItem(key);
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
}
function HypeProvider({ children }) {
	const [pioneer, setPioneer] = import_react.useState(SANDBOX);
	const [piAccessToken, setPiAccessToken] = import_react.useState(null);
	const [piSessionToken, setPiSessionToken] = import_react.useState(null);
	const [profile, setProfile] = import_react.useState(EMPTY_PROFILE);
	const [uploads, setUploads] = import_react.useState([]);
	const [ready, setReady] = import_react.useState(false);
	const [connecting, setConnecting] = import_react.useState(false);
	const [piError, setPiError] = import_react.useState(null);
	const [incomplete, setIncomplete] = import_react.useState(null);
	const [ceremony, setCeremony] = import_react.useState(null);
	import_react.useEffect(() => {
		const session = readJson(SESSION_KEY);
		if (session?.mode === "sandbox" && session.username) setPioneer(session);
		const saved = readJson(PROFILE_KEY);
		if (saved) setProfile({
			...EMPTY_PROFILE,
			...saved,
			ledger: saved.ledger ?? []
		});
		const ups = readJson(UPLOADS_KEY);
		if (ups) setUploads(ups);
		setReady(true);
	}, []);
	import_react.useEffect(() => {
		if (!ready || pioneer.mode === "pi") return;
		localStorage.setItem(SESSION_KEY, JSON.stringify(pioneer));
	}, [pioneer, ready]);
	import_react.useEffect(() => {
		if (!ready) return;
		localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
	}, [profile, ready]);
	import_react.useEffect(() => {
		if (!ready) return;
		localStorage.setItem(UPLOADS_KEY, JSON.stringify(uploads));
	}, [uploads, ready]);
	const allTracks = import_react.useMemo(() => [...uploads, ...SEED_TRACKS], [uploads]);
	const tracks = import_react.useMemo(() => allTracks.filter((t) => !profile.removed.includes(t.id)), [allTracks, profile.removed]);
	const removedTracks = import_react.useMemo(() => allTracks.filter((t) => profile.removed.includes(t.id)), [allTracks, profile.removed]);
	const stats = import_react.useCallback((t) => computeStats(t, profile), [profile]);
	const minted = import_react.useMemo(() => tracks.filter((t) => computeStats(t, profile).minted).sort((a, b) => {
		const sa = computeStats(a, profile);
		const sb = computeStats(b, profile);
		return sb.listens + sb.yes + b.shares * 3 - (sa.listens + sa.yes + a.shares * 3);
	}), [tracks, profile]);
	const voting = import_react.useMemo(() => tracks.filter((t) => !computeStats(t, profile).minted), [tracks, profile]);
	const owned = import_react.useMemo(() => tracks.filter((t) => profile.owned.includes(t.id)), [tracks, profile.owned]);
	const voteWeight = 5 + 3 * profile.owned.length;
	const tokens = import_react.useMemo(() => {
		const streams = Object.values(profile.plays).reduce((a, b) => a + b, 0);
		const rewards = profile.rewards.reduce((a, r) => a + r.amount, 0);
		return streams * RATES.stream + profile.views * RATES.view + profile.shares * RATES.share + profile.referrals * RATES.referral + rewards;
	}, [profile]);
	const pushLedger = import_react.useCallback((event, base) => {
		const next = base ?? profile;
		return {
			...next,
			ledger: [event, ...next.ledger].slice(0, 40)
		};
	}, [profile]);
	const vote = import_react.useCallback((id, dir) => {
		const t = allTracks.find((x) => x.id === id);
		if (!t || t.user || profile.votes[id]) return null;
		const before = computeStats(t, profile).minted;
		let next = {
			...profile,
			votes: {
				...profile.votes,
				[id]: {
					dir,
					w: voteWeight
				}
			}
		};
		const after = computeStats(t, next).minted;
		const justMinted = !before && after;
		if (justMinted && dir === "up" && !next.owned.includes(id)) next.owned = [...next.owned, id];
		const events = [stamp("vote", dir === "up" ? `Hyped “${t.title}”` : `Passed on “${t.title}”`, `Weight ${voteWeight} · ${dir === "up" ? "yes" : "no"}`)];
		if (justMinted) {
			events.unshift(stamp("mint", `Minted “${t.title}”`, dir === "up" ? "Quorum and 70% met. Founding share granted to your wallet." : "Quorum and 70% met on the existing yes weight."));
			if (dir === "up") setCeremony(t);
		}
		next = {
			...next,
			ledger: [...events, ...next.ledger].slice(0, 40)
		};
		setProfile(next);
		return { minted: justMinted };
	}, [
		allTracks,
		profile,
		voteWeight
	]);
	const addUpload = import_react.useCallback((u) => {
		const hue = Math.floor(Math.random() * 360);
		const safeHue = hue > 255 && hue < 315 ? (hue + 70) % 360 : hue;
		const track = {
			id: `up-${Date.now().toString(36)}`,
			title: u.title,
			artist: u.artist,
			description: u.description,
			lyrics: u.lyrics,
			piosNotice: u.piosNotice,
			kind: u.kind,
			youtubeUrl: u.youtubeUrl,
			art: u.art,
			hue: safeHue,
			hue2: (safeHue + 48) % 360,
			duration: u.duration && u.duration > 0 ? u.duration : 180,
			listens: 0,
			shares: 0,
			yes: 0,
			total: 0,
			minted: false,
			holders: 0,
			user: true,
			createdAt: Date.now()
		};
		const nextItems = [track, ...uploads];
		if (JSON.stringify(nextItems).length > MAX_UPLOAD_BYTES) return null;
		setUploads(nextItems);
		setProfile((p) => pushLedger(stamp("upload", `Submitted “${track.title}”`, `${track.kind} · entered the vote ring`), p));
		return track;
	}, [uploads, pushLedger]);
	const removeTrack = import_react.useCallback((id) => {
		setProfile((p) => p.removed.includes(id) ? p : {
			...p,
			removed: [...p.removed, id]
		});
	}, []);
	const restoreTrack = import_react.useCallback((id) => {
		setProfile((p) => ({
			...p,
			removed: p.removed.filter((x) => x !== id)
		}));
	}, []);
	const forceMint = import_react.useCallback((id) => {
		const t = allTracks.find((x) => x.id === id);
		if (!t) return;
		setProfile((p) => {
			if (p.forceMinted.includes(id) || computeStats(t, p).minted) return p;
			const owned = (Boolean(t.user) || p.votes[id]?.dir === "up") && !p.owned.includes(id) ? [...p.owned, id] : p.owned;
			return pushLedger(stamp("mint", `Council minted “${t.title}”`, "Override. Share granted if you voted yes or you submitted it."), {
				...p,
				forceMinted: [...p.forceMinted, id],
				owned
			});
		});
		setCeremony(t);
	}, [allTracks, pushLedger]);
	const allocateReward = import_react.useCallback((trackId, amount, note) => {
		const t = allTracks.find((x) => x.id === trackId);
		setProfile((p) => pushLedger(stamp("reward", `+${amount} HYPE4PI`, note || t?.title || "Council reward"), {
			...p,
			rewards: [{
				id: `r-${Date.now().toString(36)}`,
				trackId,
				amount,
				note,
				at: Date.now()
			}, ...p.rewards].slice(0, 30)
		}));
	}, [allTracks, pushLedger]);
	const registerPlay = import_react.useCallback((id) => {
		setProfile((p) => ({
			...p,
			plays: {
				...p.plays,
				[id]: (p.plays[id] ?? 0) + 1
			}
		}));
	}, []);
	const registerView = import_react.useCallback(() => {
		setProfile((p) => ({
			...p,
			views: p.views + 1
		}));
	}, []);
	const registerShare = import_react.useCallback(() => {
		setProfile((p) => pushLedger(stamp("share", "Shared a track", `+${RATES.share} HYPE4PI`), {
			...p,
			shares: p.shares + 1
		}));
	}, [pushLedger]);
	const redeemCode = import_react.useCallback((code) => {
		const normalized = code.trim().toUpperCase();
		const mine = `H4P-${pioneer.username.toUpperCase().slice(0, 10)}`;
		if (profile.redeemed) return "used";
		if (!/^H4P-[A-Z0-9_]{2,10}$/.test(normalized)) return "bad";
		if (normalized === mine) return "self";
		setProfile((p) => ({
			...p,
			redeemed: true,
			referrals: p.referrals + 1
		}));
		return "ok";
	}, [pioneer.username, profile.redeemed]);
	const recordIntent = import_react.useCallback((title, detail) => {
		setProfile((p) => pushLedger(stamp("intent", title, detail), p));
	}, [pushLedger]);
	const connectPi = import_react.useCallback(async () => {
		setConnecting(true);
		setPiError(null);
		try {
			const { pioneer: next, accessToken, sessionToken, incompletePayments } = await authenticatePioneer((payment) => setIncomplete(payment));
			setPioneer(next);
			setPiAccessToken(accessToken);
			setPiSessionToken(sessionToken);
			for (const pending of incompletePayments) try {
				const result = await resumeIncompletePayment(pending.identifier, accessToken);
				if (result.action === "completed" || result.action === "cancelled") setIncomplete((cur) => cur?.identifier === pending.identifier ? null : cur);
			} catch (resumeErr) {
				setPiError(resumeErr instanceof Error ? resumeErr.message : `Incomplete payment (${pending.identifier}) could not be resumed yet.`);
			}
		} catch (err) {
			setPiError(err instanceof Error ? err.message : "Pi authentication failed.");
		} finally {
			setConnecting(false);
		}
	}, []);
	const setSandboxName = import_react.useCallback((name) => {
		const clean = name.replace(/[^a-zA-Z0-9_]/g, "").slice(0, 16);
		if (!clean || pioneer.mode === "pi") return;
		setPioneer({
			...SANDBOX,
			username: clean.toLowerCase()
		});
	}, [pioneer.mode]);
	const value = {
		ready,
		pioneer,
		piAccessToken,
		piSessionToken,
		connecting,
		piError,
		incomplete,
		profile,
		tracks,
		removedTracks,
		minted,
		voting,
		owned,
		uploads: uploads.filter((t) => !profile.removed.includes(t.id)),
		voteWeight,
		stats,
		tokens,
		ceremony,
		dismissCeremony: () => setCeremony(null),
		connectPi,
		setSandboxName,
		vote,
		addUpload,
		removeTrack,
		restoreTrack,
		forceMint,
		allocateReward,
		registerPlay,
		registerView,
		registerShare,
		redeemCode,
		recordIntent
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx(HypeContext.Provider, {
		value,
		children
	});
}
function useHype() {
	const ctx = import_react.useContext(HypeContext);
	if (!ctx) throw new Error("useHype must be used within HypeProvider");
	return ctx;
}
var MAX_COLORS = 8;
var ROLES = 7;
var VERT = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;
var FRAG = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform vec3 uMotion;
uniform float uLevel;
uniform vec3 uColors[8];
uniform int uCount;
uniform float uAmplitude;
uniform float uWaviness;
uniform float uThickness;
uniform float uGlow;
uniform float uTaper;
uniform float uSpread;
uniform float uHueShift;
uniform float uIntensity;
uniform float uSaturation;
uniform float uScale;
uniform float uGlass;
uniform float uRadius;
uniform float uRefraction;
uniform float uDispersion;
uniform float uRim;
uniform vec2 uLean;
uniform float uIntro;
uniform float uPulse;
uniform float uLight;
uniform float uOpacity;

out vec4 fragColor;

const int NB = 10;
const float PI = 3.14159265;

vec3 hueRotate(vec3 c, float a) {
  const mat3 toYiq = mat3(0.299, 0.596, 0.211, 0.587, -0.274, -0.523, 0.114, -0.322, 0.312);
  const mat3 toRgb = mat3(1.0, 1.0, 1.0, 0.956, -0.272, -1.106, 0.621, -0.647, 1.703);
  vec3 yiq = toYiq * c;
  float ca = cos(a);
  float sa = sin(a);
  yiq.yz = mat2(ca, sa, -sa, ca) * yiq.yz;
  return max(toRgb * yiq, 0.0);
}

vec3 grade(vec3 c) {
  float g = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = clamp(mix(vec3(g), c, 1.5 * uSaturation), 0.0, 1.0);
  return hueRotate(c, uHueShift * 6.2831853);
}

vec3 lightInk(vec3 L, float halo, vec3 body) {
  vec3 Lg = grade(L);
  float lum = dot(Lg, vec3(0.2126, 0.7152, 0.0722));
  float cov = 1.0 - exp(-lum * 2.6);
  vec3 hue = Lg / max(max(Lg.r, max(Lg.g, Lg.b)), 1e-4);
  float white = pow(clamp(min(hue.r, min(hue.g, hue.b)), 0.0, 1.0), 1.4);
  vec3 ink = pow(hue, vec3(2.2)) * 0.88;
  float coreAmt = white * smoothstep(0.05, 2.2, lum) * 0.92;
  vec3 cream = mix(mix(uColors[3], vec3(1.0), 0.3), vec3(1.0, 0.985, 0.95), smoothstep(1.2, 3.5, lum));
  vec3 c = mix(body, vec3(0.66, 0.69, 0.76), halo * 0.32);
  c = mix(c, ink, cov * (1.0 - white));
  return mix(c, cream, clamp(coreAmt, 0.0, 1.0));
}

float sstep(float a, float b, float x) {
  float t = clamp((x - a) / (b - a), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

float erfa(float x) {
  float a = abs(x);
  float t = 1.0 / (1.0 + 0.3275911 * a);
  float y = 1.0 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * exp(-a * a);
  return x < 0.0 ? -y : y;
}

vec3 grad4(vec3 c0, vec3 c1, vec3 c2, vec3 c3, float p1, float p2, float f) {
  vec3 c = mix(c0, c1, sstep(0.0, p1, f));
  c = mix(c, c2, sstep(p1, p2, f));
  return mix(c, c3, sstep(p2, 1.0, f));
}

float smaxk(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(a, b, h) + k * h * (1.0 - h);
}

vec2 sheetW(float tt, float H, float sig, float sigB, float ridges) {
  float ew = 0.04 * uThickness;
  float res0;
  float res1;
  for (int pass = 0; pass < 2; pass++) {
    float sg = pass == 0 ? sig : sigB;
    float fill = 0.5 * (erfa(tt / sg) - erfa((tt - H) / sg)) / H;
    float se = sqrt(sg * sg + 0.25 * ew * ew * H * H);
    float de = (tt - H + 0.5 * ew * H) / se;
    float eg = exp(-de * de) / (se * 1.7724539);
    float rgw = sqrt(sg * sg + 0.0025 * H * H);
    float d1 = (tt - 0.45 * H) / rgw;
    float d2 = (tt - 0.241 * H) / rgw;
    float rid = 0.04 * (exp(-d1 * d1) * step(1.5, ridges) + 0.7 * exp(-d2 * d2) * step(2.5, ridges)) / (rgw * 1.7724539);
    float v = 0.6 * fill * (1.0 - 0.55 * uLight) + (1.6 * ew * 0.886 * eg + rid) * (1.0 + 1.3 * uLight);
    if (pass == 0) res0 = v;
    else res1 = v;
  }
  return vec2(res0, res1);
}

float axis(float x) {
  float a = uAmplitude;
  return -0.2318 + uLean.y * 0.06 + (-0.2394 + uLean.x * 0.1) * x + 0.2815 * a * x * x + 0.3368 * a * x * x * x;
}

float softp(float z) {
  return 0.03 * log(1.0 + exp(clamp(z / 0.03, -60.0, 60.0)));
}

vec3 light(vec2 u, float fp, float bend, float level, out float halo) {
  float amp = level < 0.65 ? mix(0.25, 1.0, sstep(0.0, 0.65, level)) : mix(1.0, 1.12, (level - 0.65) / 0.35);
  float grow = clamp((amp - 0.25) / 0.75, 0.0, 1.25);
  float x = u.x / uScale;
  float uy = u.y;
  float ya = axis(x);
  float taper = max(uTaper, 0.05);
  float bx = 0.0437 + uMotion.z + uLean.x * 0.08;
  float bump = exp(-pow((x - bx) / (0.6879 * taper), 2.0));
  float hW = 0.02 + softp(-0.12 + 0.5324 * uAmplitude * grow * uMotion.y * bump - 0.02);
  float k = 1.0 * uWaviness;
  float cphi = cos(0.5 * PI + k * (x + 0.0664) + uMotion.x);
  float envC = (0.0886 + 0.3 * exp(-pow((x - 0.0634) / 0.6873, 2.0))) * uSpread * grow;
  float hC = -envC * tanh(cphi / 0.6);
  float th = 0.051 * uThickness * exp(-pow(cphi / 0.5, 2.0));
  float sig = sqrt(pow(0.005 + 0.05 * bend, 2.0) + fp * fp + th * th);
  float sigB = sqrt(0.0064 * max(uGlow, 0.05) * max(uGlow, 0.05) + fp * fp + th * th);
  float mend = exp(-pow(abs((x + 0.0421) / (0.4235 * taper)), 2.2689));
  vec3 red = uColors[0];
  vec3 orange = uColors[1];
  vec3 amber = uColors[2];
  vec3 warmWhite = uColors[3];
  vec3 cyan = uColors[4];
  vec3 blue = uColors[5];
  vec3 deep = uColors[6];
  vec3 orangeEdge = orange * vec3(1.0, 0.85, 0.77);
  vec3 coolCore = mix(warmWhite, vec3(1.0, 1.0, 0.7), 0.6);
  vec3 mint = clamp(mix(cyan, warmWhite, 0.35) * vec3(0.92, 1.05, 0.95), 0.0, 1.0);
  float ridges = float(uCount);
  float glow = max(uGlow, 0.0);
  vec3 L = vec3(0.0);
  vec3 Lb = vec3(0.0);
  {
    float H = max(abs(hW), 1e-4);
    float tt = uy - ya;
    vec2 w = sheetW(tt, H, sig, sigB, ridges);
    float f = clamp(tt / H, 0.0, 1.0);
    vec3 c = grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, f);
    c = mix(c, red, sstep(0.75, 1.0, f) * sstep(0.196, 0.3376, hW));
    vec3 mean = (grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, 0.1) + grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, 0.35) + grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, 0.6) + grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, 0.9)) * 0.25;
    L += mix(c, mean, sstep(0.3, 1.2, sig / H)) * (w.x * 0.2101 * mend);
    Lb += mix(c, mean, sstep(0.3, 1.2, sigB / H)) * (w.y * 0.2101 * mend);
  }
  {
    float H = max(abs(hC), 1e-4);
    float tt = (uy - ya) * (hC >= 0.0 ? 1.0 : -1.0);
    vec2 w = sheetW(tt, H, sig, sigB, 1.0);
    float f = clamp(tt / H, 0.0, 1.0);
    vec3 c = grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, f);
    vec3 mean = (grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, 0.1) + grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, 0.35) + grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, 0.6) + grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, 0.9)) * 0.25;
    L += mix(c, mean, sstep(0.3, 1.2, sig / H)) * (w.x * 0.28 * mend);
    Lb += mix(c, mean, sstep(0.3, 1.2, sigB / H)) * (w.y * 0.28 * mend);
  }
  vec3 G = vec3(0.0);
  float wh = sqrt(0.0256 + envC * envC * cphi * cphi);
  float dg = (uy - ya) / wh;
  G += vec3(1.0, 0.97, 0.92) * (exp(-dg * dg) * 0.0315 / wh * mend * glow);
  float nx = -0.0664 - uMotion.x / k + 0.2168;
  float bxx = (x - nx) / 0.1849;
  float byy = (uy - axis(nx) - 0.0333) / (0.0544 * mix(0.7, 1.0, min(amp, 1.0)));
  G += mint * (exp(-bxx * bxx - byy * byy) * 1.4 * glow * sstep(0.0, 0.6, amp));
  float hb = (uy - ya - 0.3 * hW) / (0.07 + 0.45 * hW + 0.3 * envC);
  halo = exp(-hb * hb) * mend * smoothstep(0.0, 0.3, uIntro);
  vec3 total = L + 0.16 * glow * Lb + 1.16 * G;
  return total * 2.4 * uIntensity * smoothstep(0.0, 0.3, uIntro) * sstep(uIntro * 1.6, uIntro * 1.6 - 0.5, abs(x));
}

vec2 remap(vec2 p, float f, out float r, out float bend) {
  r = min(length(p), 0.9995);
  bend = pow(r, 5.17);
  float k = clamp(uRefraction, 0.0, 1.8);
  float sc = (1.0 - 0.278 * k * (1.0 - bend)) * (1.0 - 0.632 * k * bend) / (1.0 - 0.278 * k);
  return p * sc * f;
}

void main() {
  vec2 res = uResolution;
  vec2 p = (gl_FragCoord.xy - 0.5 * res) / min(res.x, res.y);
  float level = clamp(uLevel, 0.0, 1.0);
  float appear = smoothstep(0.0, 0.35, uIntro);

  if (uGlass > 0.5) {
    float R = uRadius * mix(0.94, 1.0, uIntro) * (1.0 + 0.03 * uPulse);
    float px = 1.0 / (min(res.x, res.y) * R);
    vec2 pc = p / R;
    float rho = length(pc);
    if (rho > 1.0 + 2.0 * px) {
      float sh = uLight * 0.07 * exp(-pow((rho - 0.985) / 0.07, 2.0)) * smoothstep(-0.6, 0.4, -pc.y) * appear * uOpacity;
      fragColor = vec4(0.0, 0.0, 0.0, sh);
      return;
    }
    float r;
    float bend;
    vec2 u = remap(pc, 1.0, r, bend);
    float fp = 0.5 * max(length(dFdx(u)), length(dFdy(u)));
    float halo;
    float skip;
    vec3 L = light(u, fp, bend, level, halo);
    float ca = 0.02 * uDispersion * bend;
    if (ca > 0.0015) {
      float r2;
      float b2;
      L.r = light(remap(pc, 1.0 - ca, r2, b2), fp, bend, level, skip).r;
      L.b = light(remap(pc, 1.0 + ca, r2, b2), fp, bend, level, skip).b;
    }
    vec3 col = 1.0 - exp(-L);
    vec2 d = pc / max(rho, 1e-6);
    float key = 0.4 * pow(max(0.0, d.x * 0.94 - d.y * 0.34), 6.0) + 0.2 * pow(max(0.0, -d.x * 0.5 + d.y * 0.87), 6.0);
    float ring = exp(-pow((r - 0.985) / 0.011, 2.0));
    float hzk = 0.25 + 0.7 * pow(max(0.0, -d.x * 0.6 + d.y * 0.8), 2.0) + pow(max(0.0, d.x * 0.8 - d.y * 0.6), 2.0);
    float haze = exp(-pow((1.0 - r) / 0.09, 2.0)) * hzk * 0.13 * uRim;
    vec3 orb;
    if (uLight > 0.5) {
      float lz = dot(d * r, vec2(-0.55, 0.83));
      vec3 body = mix(vec3(0.885, 0.893, 0.915), vec3(0.972, 0.975, 0.983), 0.5 + 0.5 * lz);
      float fres = smoothstep(0.8, 1.0, r);
      body = mix(body, vec3(0.82, 0.83, 0.86), fres * fres * 0.5);
      orb = lightInk(L, halo, body);
      float spec = exp(-pow((r - 0.955) / 0.03, 2.0)) * pow(max(0.0, dot(d, vec2(-0.55, 0.83))), 3.0);
      orb = mix(orb, vec3(1.0), clamp(spec * 0.85 * uRim + haze * 0.6, 0.0, 1.0));
      float edge = exp(-pow((1.0 - r) / (0.01 + 1.2 * px), 2.0));
      orb *= 1.0 - 0.12 * edge;
    } else {
      orb = vec3(0.04) + col * (1.0 + 0.1 * bend * uRim) + ring * key * uRim * (1.0 + 0.4 * level) + haze * vec3(1.0, 1.02, 1.04);
      orb = grade(clamp(orb, 0.0, 1.0));
    }
    float inside = clamp((1.0 - rho) / px + 0.5, 0.0, 1.0) * appear;
    vec3 rgb = orb * inside;
    fragColor = vec4(rgb, max(inside * mix(0.92, 1.0, uLight), max(max(rgb.r, rgb.g), rgb.b))) * uOpacity;
  } else {
    float span = 0.5 * res.x / min(res.x, res.y);
    vec2 u = p * (0.78 / span) + vec2(0.0, -0.15);
    float fp = 0.5 * max(length(dFdx(u)), length(dFdy(u)));
    float halo;
    float fade = sstep(0.82, 0.55, abs(u.x));
    vec3 L = light(u, fp, 0.0, level, halo) * fade;
    vec3 col = grade(1.0 - exp(-L)) * appear;
    if (uLight > 0.5) {
      vec3 c = lightInk(L, halo * fade * 0.6, vec3(1.0));
      float a = clamp(1.0 - min(c.r, min(c.g, c.b)), 0.0, 1.0) * appear;
      fragColor = vec4((c - (1.0 - a)) * appear, a) * uOpacity;
    } else {
      fragColor = vec4(col, max(max(col.r, col.g), col.b)) * uOpacity;
    }
  }
}
`;
var hexToRgb = (hex) => {
	let h = String(hex).replace("#", "").trim();
	if (h.length === 3) h = h.replace(/(.)/g, "$1$1");
	const v = parseInt(h.slice(0, 6), 16);
	if (!isFinite(v)) return [
		1,
		1,
		1
	];
	return [
		(v >> 16 & 255) / 255,
		(v >> 8 & 255) / 255,
		(v & 255) / 255
	];
};
var clamp$2 = (value, min, max) => Math.min(max, Math.max(min, value));
var compile$1 = (gl, type, source) => {
	const shader = gl.createShader(type);
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	return shader;
};
var createProgram = (gl) => {
	const program = gl.createProgram();
	gl.attachShader(program, compile$1(gl, gl.VERTEX_SHADER, VERT));
	gl.attachShader(program, compile$1(gl, gl.FRAGMENT_SHADER, FRAG));
	gl.bindAttribLocation(program, 0, "position");
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
	return program;
};
var smooth = (a, b, x) => {
	const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return k * k * (3 - 2 * k);
};
var speech = (t) => {
	const phrase = smooth(-.8, -.3, .6 * Math.sin(t * 2.7) + .5 * Math.sin(t * 1.53 + 1.2));
	const syllable = Math.max(0, Math.sin(t * 17 + 1.6 * Math.sin(t * 5.3)));
	const stress = .6 + .4 * Math.sin(t * 3.7 + .7);
	return phrase * (.35 + .65 * syllable) * (.25 + stress);
};
var DEFAULT_COLORS = [
	"#d95b56",
	"#ba5046",
	"#ffa24c",
	"#ffe0b3",
	"#93f1ff",
	"#3569fa",
	"#193d9b"
];
function Strands({ colors = DEFAULT_COLORS, count = 3, speed = 1, amplitude = 1, waviness = 1, thickness = 1, glow = 1, taper = 1, spread = 1, hueShift = 0, intensity = 1, saturation = 1, opacity = 1, scale = 1, glass = true, refraction = 1, dispersion = 1, glassSize = 1, rim = 1, energy = .65, listening = false, level, interactive = true, clickPulse = true, intro = true, lightMode = false, maxDevicePixelRatio = 2, className = "", style }) {
	const containerRef = import_react.useRef(null);
	const propsRef = import_react.useRef({});
	propsRef.current = {
		colors,
		count,
		speed,
		amplitude,
		waviness,
		thickness,
		glow,
		taper,
		spread,
		hueShift,
		intensity,
		saturation,
		opacity,
		scale,
		glass,
		refraction,
		dispersion,
		glassSize,
		rim,
		energy,
		listening,
		level,
		interactive,
		clickPulse,
		intro,
		lightMode,
		maxDevicePixelRatio
	};
	import_react.useEffect(() => {
		const container = containerRef.current;
		if (!container) return;
		const canvas = document.createElement("canvas");
		canvas.style.display = "block";
		canvas.style.width = "100%";
		canvas.style.height = "100%";
		canvas.setAttribute("aria-hidden", "true");
		const gl = canvas.getContext("webgl2", {
			alpha: true,
			premultipliedAlpha: true,
			antialias: false
		});
		if (!gl) return;
		container.appendChild(canvas);
		let program = null;
		let buffer = null;
		let loc = {};
		const names = [
			"uResolution",
			"uMotion",
			"uLevel",
			"uColors",
			"uCount",
			"uAmplitude",
			"uWaviness",
			"uThickness",
			"uGlow",
			"uTaper",
			"uSpread",
			"uHueShift",
			"uIntensity",
			"uSaturation",
			"uScale",
			"uGlass",
			"uRadius",
			"uRefraction",
			"uDispersion",
			"uRim",
			"uLean",
			"uIntro",
			"uPulse",
			"uLight",
			"uOpacity"
		];
		const setup = () => {
			const next = createProgram(gl);
			if (!next) return false;
			program = next;
			buffer = gl.createBuffer();
			gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
			gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
				-1,
				-1,
				3,
				-1,
				-1,
				3
			]), gl.STATIC_DRAW);
			gl.enableVertexAttribArray(0);
			gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
			gl.useProgram(next);
			loc = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(next, name)]));
			gl.disable(gl.BLEND);
			gl.clearColor(0, 0, 0, 0);
			return true;
		};
		if (!setup()) {
			canvas.remove();
			return;
		}
		const query = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
		const st = {
			clock: 0,
			pace: 0,
			activity: 0,
			hover: 0,
			hoverTarget: 0,
			burst: 0,
			lean: [0, 0],
			leanTarget: [0, 0],
			pulse: 0,
			pulseV: 0,
			introStart: -1,
			intro: propsRef.current.intro ? 0 : 1,
			visible: typeof IntersectionObserver === "undefined",
			lost: false,
			raf: 0,
			last: 0,
			width: 0,
			height: 0,
			speechT: 0,
			paletteKey: "",
			palette: {
				flat: /* @__PURE__ */ new Float32Array(24),
				count: 1
			}
		};
		const resize = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, Math.max(.5, propsRef.current.maxDevicePixelRatio));
			const w = Math.max(1, Math.round(container.clientWidth * dpr));
			const h = Math.max(1, Math.round(container.clientHeight * dpr));
			if (w !== st.width || h !== st.height) {
				st.width = w;
				st.height = h;
				canvas.width = w;
				canvas.height = h;
			}
		};
		const updatePalette = (list) => {
			const key = list.join(",");
			if (key === st.paletteKey) return;
			st.paletteKey = key;
			const rgb = (list.length ? list : DEFAULT_COLORS).slice(0, MAX_COLORS).map(hexToRgb);
			const flat = /* @__PURE__ */ new Float32Array(24);
			for (let i = 0; i < ROLES; i++) {
				const t = rgb.length > 1 ? i / 6 * (rgb.length - 1) : 0;
				const a = Math.floor(t);
				const b = Math.min(a + 1, rgb.length - 1);
				const f = t - a;
				flat.set(rgb[a].map((c, k) => c + (rgb[b][k] - c) * f), i * 3);
			}
			st.palette = {
				flat,
				count: ROLES
			};
		};
		const draw = () => {
			if (st.lost || !program) return;
			const p = propsRef.current;
			updatePalette(Array.isArray(p.colors) ? p.colors : []);
			gl.viewport(0, 0, st.width, st.height);
			gl.uniform2f(loc.uResolution, st.width, st.height);
			const c = st.clock;
			const sway = .75 + .45 * st.pace;
			gl.uniform3f(loc.uMotion, (.26 * Math.sin(.53 * c) + .1 * Math.sin(1.19 * c + 1.3)) * sway, 1 + (.06 * Math.sin(.71 * c) + .035 * Math.sin(1.37 * c + .4)) * sway, .06 * Math.sin(.41 * c + 2) * sway);
			gl.uniform1f(loc.uLevel, clamp$2(st.activity, 0, 1));
			gl.uniform3fv(loc.uColors, st.palette.flat);
			gl.uniform1i(loc.uCount, clamp$2(Math.round(p.count), 1, 3));
			gl.uniform1f(loc.uAmplitude, p.amplitude);
			gl.uniform1f(loc.uWaviness, p.waviness);
			gl.uniform1f(loc.uThickness, p.thickness);
			gl.uniform1f(loc.uGlow, p.glow);
			gl.uniform1f(loc.uTaper, Math.max(.05, p.taper));
			gl.uniform1f(loc.uSpread, p.spread);
			gl.uniform1f(loc.uHueShift, p.hueShift);
			gl.uniform1f(loc.uIntensity, p.intensity);
			gl.uniform1f(loc.uSaturation, p.saturation);
			gl.uniform1f(loc.uScale, Math.max(.05, p.scale));
			gl.uniform1f(loc.uGlass, p.glass ? 1 : 0);
			gl.uniform1f(loc.uRadius, .42 * p.glassSize);
			gl.uniform1f(loc.uRefraction, p.refraction);
			gl.uniform1f(loc.uDispersion, p.dispersion);
			gl.uniform1f(loc.uRim, p.rim);
			gl.uniform2f(loc.uLean, st.lean[0], st.lean[1]);
			gl.uniform1f(loc.uIntro, st.intro);
			gl.uniform1f(loc.uPulse, st.pulse);
			gl.uniform1f(loc.uLight, p.lightMode ? 1 : 0);
			gl.uniform1f(loc.uOpacity, p.opacity);
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		};
		const frame = (now) => {
			st.raf = 0;
			const p = propsRef.current;
			const dt = st.last ? clamp$2((now - st.last) / 1e3, 0, .05) : 0;
			st.last = now;
			const reduced = !!query?.matches;
			if (st.introStart < 0 && st.visible) st.introStart = now;
			if (p.intro && !reduced && st.introStart >= 0) {
				const t = clamp$2((now - st.introStart) / 1400, 0, 1);
				st.intro = 1 - Math.pow(1 - t, 3);
			} else st.intro = 1;
			st.hover += (st.hoverTarget - st.hover) * (1 - Math.exp(-dt / (st.hoverTarget > st.hover ? .25 : .6)));
			for (let i = 0; i < 2; i++) st.lean[i] += (st.leanTarget[i] - st.lean[i]) * (1 - Math.exp(-dt / .35));
			st.pulseV += (-170 * st.pulse - 14 * st.pulseV) * dt;
			st.pulse += st.pulseV * dt;
			st.burst *= Math.exp(-dt / .45);
			if (p.listening && !reduced) st.speechT += dt;
			const voice = typeof p.level === "number" ? clamp$2(p.level, 0, 1) : p.listening && !reduced ? speech(st.speechT) : 0;
			const target = Math.min(1.2, Math.max(clamp$2(p.energy, 0, 1), voice) + st.hover * .18 + st.burst);
			st.activity += (target - st.activity) * (1 - Math.exp(-dt / (target > st.activity ? .12 : .4)));
			st.pace += (Math.min(1, st.activity) - st.pace) * (1 - Math.exp(-dt / .8));
			if (!reduced) st.clock += dt * p.speed * (.6 + 1.6 * st.pace);
			draw();
			const settled = reduced && Math.abs(st.activity - target) < .001 && Math.abs(st.pulse) < .001 && Math.abs(st.pulseV) < .001 && st.burst < .001 && Math.abs(st.hover - st.hoverTarget) < .001 && Math.abs(st.lean[0] - st.leanTarget[0]) < .001 && Math.abs(st.lean[1] - st.leanTarget[1]) < .001;
			if (st.visible && !document.hidden && !st.lost && !settled) st.raf = requestAnimationFrame(frame);
		};
		const wake = () => {
			if (!st.raf && st.visible && !st.lost) {
				st.last = 0;
				st.raf = requestAnimationFrame(frame);
			}
		};
		const local = (e) => {
			const r = container.getBoundingClientRect();
			const m = Math.min(r.width, r.height) || 1;
			return [(e.clientX - r.left - r.width / 2) / (m / 2), (e.clientY - r.top - r.height / 2) / (m / 2)];
		};
		const onMove = (e) => {
			if (!propsRef.current.interactive) return;
			const [x, y] = local(e);
			st.hoverTarget = clamp$2(1.6 - Math.hypot(x, y), 0, 1);
			st.leanTarget = [clamp$2(x, -1.2, 1.2) * .8, clamp$2(-y, -1.2, 1.2) * .8];
			wake();
		};
		const onLeave = () => {
			st.hoverTarget = 0;
			st.leanTarget = [0, 0];
			wake();
		};
		const onDown = () => {
			if (!propsRef.current.clickPulse) return;
			st.pulseV += 5;
			st.burst = Math.min(1.2, st.burst + .9);
			wake();
		};
		const onLost = (e) => {
			e.preventDefault();
			st.lost = true;
			if (st.raf) cancelAnimationFrame(st.raf);
			st.raf = 0;
		};
		const onRestored = () => {
			st.lost = false;
			if (setup()) wake();
		};
		canvas.addEventListener("webglcontextlost", onLost);
		canvas.addEventListener("webglcontextrestored", onRestored);
		container.addEventListener("pointermove", onMove);
		container.addEventListener("pointerleave", onLeave);
		container.addEventListener("pointerdown", onDown);
		const resizeObserver = new ResizeObserver(() => {
			resize();
			draw();
		});
		resizeObserver.observe(container);
		resize();
		let intersection = null;
		if (typeof IntersectionObserver !== "undefined") {
			intersection = new IntersectionObserver((entries) => {
				st.visible = entries[entries.length - 1].isIntersecting;
				if (st.visible) wake();
			});
			intersection.observe(container);
		}
		const onVisibility = () => {
			if (!document.hidden) wake();
		};
		document.addEventListener("visibilitychange", onVisibility);
		wake();
		return () => {
			if (st.raf) cancelAnimationFrame(st.raf);
			canvas.removeEventListener("webglcontextlost", onLost);
			canvas.removeEventListener("webglcontextrestored", onRestored);
			container.removeEventListener("pointermove", onMove);
			container.removeEventListener("pointerleave", onLeave);
			container.removeEventListener("pointerdown", onDown);
			document.removeEventListener("visibilitychange", onVisibility);
			resizeObserver.disconnect();
			intersection?.disconnect();
			if (program) gl.deleteProgram(program);
			if (buffer) gl.deleteBuffer(buffer);
			gl.getExtension("WEBGL_lose_context")?.loseContext();
			canvas.remove();
		};
	}, []);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		ref: containerRef,
		className: `relative h-full w-full bg-transparent [-webkit-tap-highlight-color:transparent] ${className}`.trim(),
		style
	});
}
function ChainView() {
	const { profile, tokens, pioneer, registerShare, redeemCode, setSandboxName, piError, connecting, connectPi, incomplete, minted, stats } = useHype();
	const [code, setCode] = import_react.useState("");
	const [name, setName] = import_react.useState(pioneer.username);
	const [piStatus, setPiStatus] = import_react.useState(null);
	const streams = Object.values(profile.plays).reduce((a, b) => a + b, 0);
	const invite = `H4P-${pioneer.username.toUpperCase().slice(0, 10)}`;
	const rewardsTotal = profile.rewards.reduce((a, r) => a + r.amount, 0);
	const poolTotal = minted.reduce((sum, t) => sum + stats(t).pool, 0);
	import_react.useEffect(() => {
		let active = true;
		getPiServerStatus().then((res) => {
			if (active) setPiStatus(res);
		}).catch(() => {});
		return () => {
			active = false;
		};
	}, []);
	const rows = [
		{
			label: "Streams",
			count: streams,
			rate: RATES.stream
		},
		{
			label: "Full player opens",
			count: profile.views,
			rate: RATES.view
		},
		{
			label: "Shares",
			count: profile.shares,
			rate: RATES.share
		},
		{
			label: "Referrals",
			count: profile.referrals,
			rate: RATES.referral
		}
	];
	async function inviteOut() {
		const text = `Join the Hype4Pi ring with code ${invite}`;
		try {
			if (navigator.share) await navigator.share({
				title: "Hype4Pi",
				text
			});
			else await navigator.clipboard.writeText(text);
			registerShare();
			toast.success("Invite out. +5 HYPE4PI");
		} catch {}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs(PageEnter, {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
				className: "min-w-0",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(GlitchTitle, { text: "Chain" }), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-muted",
					children: "How a song becomes an edition, and where the π actually sits."
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "rounded-card bg-surface p-5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-muted",
						children: "HYPE4PI earned"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-display text-5xl font-extrabold tabular-nums",
						children: compact(Math.round(tokens * 10) / 10)
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-2 text-xs text-muted",
						children: "Off-chain points for listening, sharing and referrals. Not π, and not the revenue pool."
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "glass space-y-3 rounded-card p-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-lg font-bold",
						children: "Settlement"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-muted",
						children: "Each listen is modeled at 0.004 π, a stand-in for a blended YouTube and Spotify stream. The split is fixed in the edition rules."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
						className: "space-y-2 text-sm",
						children: [
							["Holders, 3-of-5 pool", POOL_SHARE],
							["Artist", ARTIST_SHARE],
							["Platform", PLATFORM_SHARE],
							["Council", COUNCIL_SHARE]
						].map(([label, share]) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
							className: "flex items-center gap-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "w-36 shrink-0 text-muted",
									children: label
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2",
									children: /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: `sparkle-bar block h-full rounded-full ${Number(share) >= .5 ? "sparkle-bar-cyan" : "sparkle-bar-violet"}`,
										style: { width: `${Number(share) * 100}%` }
									})
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "w-10 text-right font-semibold tabular-nums",
									children: [Number(share) * 100, "%"]
								})
							]
						}, String(label)))
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-sm",
						children: ["Live pools across minted editions: ", /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "font-semibold text-gold tabular-nums",
							children: [formatPi(poolTotal), " π"]
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "glass space-y-3 rounded-card p-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-lg font-bold",
						children: "Multi-sig, 3 of 5"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-muted",
						children: "Pi runs a Stellar-family chain. A pool withdrawal is an app-to-user payment: the server builds it at api.minepi.com/v2/payments, three of these seats sign, then it is submitted. This preview keeps the seats visible and does not move real π."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("ol", {
						className: "space-y-2",
						children: SIGNERS.map((s, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
							className: "flex items-start gap-3 rounded-xl bg-surface-2 px-3 py-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-cyan text-xs font-bold text-cyan-ink",
								children: i + 1
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "block text-sm font-semibold",
								children: s.role
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "block text-xs text-muted",
								children: [
									s.seat,
									" — ",
									s.note
								]
							})] })]
						}, s.role))
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "glass divide-y divide-line rounded-card",
				children: [rows.map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between p-3.5 text-sm",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
						r.label,
						" ",
						/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "text-xs text-muted",
							children: [
								r.count,
								" × ",
								r.rate
							]
						})
					] }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "font-semibold tabular-nums",
						children: ["+", compact(r.count * r.rate)]
					})]
				}, r.label)), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between p-3.5 text-sm",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Council rewards" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "font-semibold text-gold tabular-nums",
						children: ["+", compact(rewardsTotal)]
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "glass space-y-3 rounded-card p-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-sm font-semibold",
						children: [
							"Invite a pioneer, ",
							RATES.referral,
							" HYPE4PI"
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between rounded-xl bg-surface-2 px-3 py-2.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("code", {
							className: "text-sm font-semibold tracking-wider text-cyan",
							children: invite
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							"aria-label": "Copy referral code",
							onClick: () => {
								navigator.clipboard?.writeText(invite);
								toast.success("Code copied");
							},
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "size-4" })
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: () => void inviteOut(),
						className: "flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-cyan font-semibold text-cyan-ink",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Share2, { className: "size-4" }), " Share invite"]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						className: "flex gap-2",
						onSubmit: (e) => {
							e.preventDefault();
							const res = redeemCode(code);
							toast(res === "ok" ? "Referral counted." : res === "self" ? "That’s your own code." : res === "used" ? "You already redeemed one." : "Codes look like H4P-NAME.");
							if (res === "ok") setCode("");
						},
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							value: code,
							onChange: (e) => setCode(e.target.value),
							placeholder: "Redeem a code",
							"aria-label": "Referral code",
							className: "h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface-2 px-3 text-sm"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							className: "h-11 rounded-xl bg-surface-2 px-4 text-sm font-semibold",
							children: "Apply"
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "glass space-y-3 rounded-card p-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-lg font-bold",
						children: "Pioneer session"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-muted",
						children: pioneer.mode === "pi" ? `Signed in with Pi as @${pioneer.username}. Verified server-side via App Studio login exchange.` : `Sandbox pioneer. Inside Pi Browser, Connect calls Pi.init({ version: "2.0" }), Pi.authenticate(["username", "payments"]), and verifies the token via App Studio.`
					}),
					pioneer.mode === "sandbox" && /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						className: "flex gap-2",
						onSubmit: (e) => {
							e.preventDefault();
							setSandboxName(name);
							toast.success("Name updated");
						},
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							value: name,
							onChange: (e) => setName(e.target.value),
							"aria-label": "Sandbox username",
							className: "h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface-2 px-3 text-sm"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							className: "h-11 rounded-xl bg-surface-2 px-4 text-sm font-semibold",
							children: "Save"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						disabled: connecting || pioneer.mode === "pi",
						onClick: () => void connectPi(),
						className: "h-11 w-full rounded-xl border border-cyan font-semibold text-cyan disabled:opacity-50",
						children: pioneer.mode === "pi" ? "Pi connected" : connecting ? "Waiting for Pi…" : "Connect with Pi"
					}),
					piError && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-danger",
						children: piError
					}),
					incomplete && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs text-gold",
						children: [
							"Pi reported an unfinished payment (",
							incomplete.identifier,
							"). Finish it in the wallet before starting another."
						]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "glass space-y-3 rounded-card p-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-baseline justify-between gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "font-display text-lg font-bold",
							children: "Pi App Defaults"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "type-meta text-gold",
							children: piStatus?.license ?? PI_DEFAULTS.license
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("dl", {
						className: "grid grid-cols-2 gap-2 text-xs",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-xl bg-surface-2 px-3 py-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
									className: "text-muted",
									children: "Network"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("dd", {
									className: "font-semibold text-fg",
									children: [
										piStatus?.network ?? PI_DEFAULTS.network,
										" · sandbox ",
										String(piStatus?.sandbox ?? PI_DEFAULTS.sandbox)
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-xl bg-surface-2 px-3 py-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
									className: "text-muted",
									children: "Database"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("dd", {
									className: "font-semibold text-fg",
									children: piStatus?.dbSource === "neon" ? "PostgreSQL" : "Embedded PGLite"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-xl bg-surface-2 px-3 py-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
									className: "text-muted",
									children: "Platform API key"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("dd", {
									className: piStatus?.apiConfigured ? "font-semibold text-cyan" : "font-semibold text-gold",
									children: piStatus?.apiConfigured ? "Configured" : "Awaiting PI_API_KEY"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-xl bg-surface-2 px-3 py-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
									className: "text-muted",
									children: "Multi-sig default"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("dd", {
									className: "font-semibold text-fg",
									children: [
										piStatus?.multisig.threshold ?? PI_DEFAULTS.multisig.threshold,
										" of",
										" ",
										piStatus?.multisig.total ?? PI_DEFAULTS.multisig.total
									]
								})]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "overflow-x-auto rounded-xl border border-line",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
							className: "w-full min-w-[30rem] border-collapse text-left text-xs",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
								className: "bg-surface-2 text-muted",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-2.5 py-2 font-semibold",
										children: "Variable"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-2.5 py-2 font-semibold",
										children: "Scope"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-2.5 py-2 font-semibold",
										children: "Default"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-2.5 py-2 font-semibold",
										children: "Purpose"
									})
								] })
							}), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
								className: "divide-y divide-line",
								children: PI_ENV_TABLE.map((row) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-2.5 py-1.5 font-mono text-[11px] text-cyan",
										children: row.name
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-2.5 py-1.5 text-muted",
										children: row.scope
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-2.5 py-1.5 font-mono text-[11px] text-fg/85",
										children: row.defaultValue
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-2.5 py-1.5 text-muted",
										children: row.purpose
									})
								] }, row.name))
							})]
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "type-meta text-muted",
						children: [
							"Base SQL tables (",
							/* @__PURE__ */ import_jsx_runtime.jsx("code", { children: "migrations/0001_pi_base.sql" }),
							"): ",
							PI_DB_TABLES.join(", "),
							"."
						]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				"aria-label": "Ledger",
				className: "space-y-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "font-display text-lg font-bold",
					children: "Ledger"
				}), profile.ledger.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-muted",
					children: "Votes, mints, drops and co-signs land here."
				}) : profile.ledger.map((e) => /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
					className: "glass rounded-2xl px-3 py-2.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm font-semibold",
						children: e.title
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-muted",
						children: e.detail
					})]
				}, e.id))]
			})
		]
	});
}
var PRESETS = [
	"bursts",
	"stars",
	"shards",
	"cosmos",
	"rainbow",
	"swirl",
	"glitter",
	"gold"
];
var PERSPECTIVE = 1100;
var CARD_RATIO = 63 / 88;
var VERTEX = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;
var FRAGMENT = `#version 300 es
precision highp float;

uniform sampler2D uArt;
uniform vec2 uSize;
uniform float uAspect;
uniform vec2 uTilt;
uniform vec2 uLight;
uniform float uDistance;
uniform int uPreset;
uniform float uIntensity;
uniform float uScale;
uniform float uEdge;
uniform float uFrame;
uniform float uRadius;
uniform float uGlare;
uniform vec3 uFoil;
uniform float uReady;
uniform float uOverlay;

out vec4 outColor;

const float TAU = 6.28318530718;

struct Foil {
  float mask;
  float angle;
  float jitter;
  vec2 facet;
};

float hash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

vec2 hash2(vec2 p) {
  return vec2(hash(p), hash(p + 17.31));
}

vec3 hue(float t) {
  t = abs(fract(t * 0.5) * 2.0 - 1.0);
  vec3 c = mix(vec3(0.1, 0.25, 1.0), vec3(0.0, 0.85, 1.0), smoothstep(0.0, 0.25, t));
  c = mix(c, vec3(0.25, 1.0, 0.2), smoothstep(0.25, 0.45, t));
  c = mix(c, vec3(1.0, 0.92, 0.05), smoothstep(0.45, 0.65, t));
  c = mix(c, vec3(1.0, 0.45, 0.05), smoothstep(0.65, 0.85, t));
  return mix(c, vec3(0.95, 0.12, 0.3), smoothstep(0.85, 1.0, t));
}

Foil bursts(vec2 p) {
  vec2 q = mat2(0.7071068, 0.7071068, -0.7071068, 0.7071068) * (p - vec2(0.5, 0.5 * uAspect)) / (0.283 / uScale);
  vec2 d = fract(q) - 0.5;
  float u = length(d) / 0.49;
  float angle = atan(d.y, d.x);
  if (u < 0.12) {
    float ring = min(floor(u / 0.045 + 0.5), 2.0);
    float count = max(1.0, ring * 6.0);
    float spot = (floor(angle / TAU * count) + 0.5) / count * TAU;
    vec2 dot = vec2(cos(spot), sin(spot)) * ring * 0.045;
    float m = smoothstep(0.024, 0.012, length(d / 0.49 - dot));
    return Foil(m, angle, 0.5, vec2(0.0));
  }
  bool inner = u < 0.66;
  float slot = angle / TAU * (inner ? 56.0 : 72.0);
  bool shifted = mod(floor(slot), 2.0) > 0.5;
  vec2 band = inner ? (shifted ? vec2(0.45, 0.61) : vec2(0.33, 0.49)) : (shifted ? vec2(0.84, 0.99) : vec2(0.7, 0.85));
  float across = abs(u - (band.x + band.y) * 0.5) / ((band.y - band.x) * 0.5);
  float along = abs(fract(slot) - 0.5) * 2.0;
  float width = inner ? 0.72 : 0.6;
  float m = smoothstep(1.0, 0.78, across) * smoothstep(width, width - 0.2, along);
  return Foil(m, angle, 0.5, vec2(0.0));
}

Foil stars(vec2 p) {
  Foil best = Foil(0.0, 0.0, 0.0, vec2(0.0));
  vec2 g = p / (0.08 / uScale);
  vec2 base = floor(g);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 id = base + vec2(float(i), float(j));
      float pick = hash(id + 1.3);
      vec2 d = g - (id + 0.5 + (hash2(id) - 0.5) * 0.55);
      float m = smoothstep(0.07, 0.035, length(d));
      if (pick < 0.62) {
        float size = mix(0.16, 0.5, pow(hash(id + 9.0), 1.8));
        float sector = TAU / (pick < 0.3 ? 4.0 : 5.0);
        float k = abs(fract((atan(d.y, d.x) + hash(id + 4.0) * TAU) / sector) - 0.5) * 2.0;
        float edge = size * mix(1.0, 0.36, pow(k, 0.6));
        m = smoothstep(edge, edge * 0.8, length(d));
      }
      if (m > best.mask) best = Foil(m, hash(id + 6.0) * TAU, hash(id + 8.0), (hash2(id + 2.0) - 0.5) * 0.6);
    }
  }
  return best;
}

Foil shards(vec2 p) {
  vec2 g = p * 19.0 * uScale;
  vec2 base = floor(g);
  float best = 9.0;
  float second = 9.0;
  vec2 id = base;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 cell = base + vec2(float(i), float(j));
      float d = length(cell + 0.08 + hash2(cell) * 0.84 - g);
      if (d < best) {
        second = best;
        best = d;
        id = cell;
      } else if (d < second) {
        second = d;
      }
    }
  }
  float crack = smoothstep(0.015, 0.07, second - best);
  float shine = 0.25 + 0.75 * pow(hash(id + 7.7), 2.0);
  return Foil((0.2 + 0.8 * crack) * shine, hash(id + 3.17) * TAU, hash(id + 11.73), (hash2(id + 5.0) - 0.5) * 0.5);
}

Foil cosmos(vec2 p) {
  Foil best = Foil(0.0, 0.0, 0.0, vec2(0.0));
  vec2 g = p / (0.16 / uScale);
  vec2 base = floor(g);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 id = base + vec2(float(i), float(j));
      vec2 d = g - (id + 0.5 + (hash2(id) - 0.5) * 0.7);
      float size = mix(0.16, 0.52, hash(id + 2.0));
      float r = length(d);
      float m = max(smoothstep(0.05, 0.0, abs(r - size)), smoothstep(size, size - 0.04, r) * 0.22);
      if (m > best.mask) best = Foil(m, hash(id + 6.0) * TAU + atan(d.y, d.x) * 0.5, hash(id + 1.0), (hash2(id + 4.0) - 0.5) * 0.5);
    }
  }
  vec2 fine = p / (0.035 / uScale);
  vec2 cell = floor(fine);
  float dots = smoothstep(0.2, 0.1, length(fine - cell - 0.5 - (hash2(cell + 9.0) - 0.5) * 0.6)) * step(0.55, hash(cell + 2.0));
  if (dots > best.mask) best = Foil(dots, hash(cell) * TAU, hash(cell + 3.0), (hash2(cell + 7.0) - 0.5) * 0.6);
  return best;
}

Foil rainbow(vec2 p) {
  return Foil(0.86 + 0.14 * hash(floor(p * 700.0 * uScale)), 0.2, 0.5, vec2(0.0));
}

Foil swirl(vec2 p) {
  vec2 d = p - vec2(0.5, 0.42 * uAspect);
  float angle = atan(d.y, d.x);
  float rays = 0.55 + 0.45 * smoothstep(0.3, 0.7, abs(fract(angle / TAU * 60.0 * uScale) - 0.5) * 2.0);
  return Foil(rays, angle, length(d), vec2(0.0));
}

Foil glitter(vec2 p) {
  vec2 g = p * 72.0 * uScale;
  vec2 cell = floor(g);
  float size = mix(0.18, 0.4, hash(cell + 3.0));
  float m = smoothstep(size, size * 0.55, length(fract(g) - 0.5 - (hash2(cell) - 0.5) * 0.5)) * step(0.25, hash(cell + 5.0));
  return Foil(m, hash(cell + 7.0) * TAU, hash(cell + 9.0), (hash2(cell + 11.0) - 0.5) * 0.9);
}

Foil gold(vec2 p) {
  Foil flake = glitter(p * 0.8);
  if (flake.mask > 0.5) return flake;
  float etch = 0.55 + 0.45 * smoothstep(0.2, 0.8, abs(fract((p.x * 0.6 + p.y) * 140.0 * uScale) - 0.5) * 2.0);
  return Foil(etch, 0.9, 0.4, vec2(0.0));
}

vec3 sparkles(vec2 p, vec3 halfway, vec2 sweep, float awake) {
  vec2 g = p * 62.0;
  vec2 cell = floor(g);
  vec2 d = fract(g) - 0.5 - (hash2(cell) - 0.5) * 0.36;
  float spin = hash(cell + 3.0) * TAU;
  d = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * d;
  vec2 a = abs(d);
  float hexagon = max(a.x * 0.866 + a.y * 0.5, a.y);
  float size = mix(0.22, 0.38, hash(cell + 2.0));
  float piece = smoothstep(size, size - 0.07, hexagon) * step(0.42, hash(cell + 4.0));
  vec3 facet = normalize(vec3((hash2(cell + 6.0) - 0.5) * 0.9, 1.0));
  float flash = pow(max(dot(facet, halfway), 0.0), 6.0);
  vec3 tint = hue(dot(sweep, vec2(cos(spin), sin(spin))) * 1.2 + dot(sweep, vec2(0.8, 0.6)) * 0.8 + hash(cell + 8.0) * 0.5);
  vec3 color = piece * tint * (0.3 + 1.6 * flash) * awake;
  vec2 fine = p * 210.0;
  vec2 speckCell = floor(fine);
  float speck = smoothstep(0.24, 0.0, length(fract(fine) - 0.5 - (hash2(speckCell) - 0.5) * 0.5)) * step(0.72, hash(speckCell + 1.0));
  float speckFlash = pow(max(dot(normalize(vec3((hash2(speckCell + 2.0) - 0.5) * 0.9, 1.0)), halfway), 0.0), 10.0);
  return color + vec3(1.2) * speck * speckFlash * (1.0 - piece);
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x / uSize.x, 1.0 - gl_FragCoord.y / uSize.y);
  vec2 p = vec2(uv.x, uv.y * uAspect);
  vec2 center = vec2(0.5, 0.5 * uAspect);
  vec2 q = abs(p - center) - center + uRadius;
  float outside = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float pixel = 1.0 / uSize.x;
  float alpha = clamp(0.5 - outside / pixel, 0.0, 1.0);
  vec4 sampled = texture(uArt, uv);
  if (uReady > 0.5 && uOverlay < 0.5) alpha *= sampled.a;
  if (alpha <= 0.0) {
    outColor = vec4(0.0);
    return;
  }

  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cos(uTilt.x), sin(uTilt.x), 0.0, -sin(uTilt.x), cos(uTilt.x));
  mat3 ry = mat3(cos(uTilt.y), 0.0, -sin(uTilt.y), 0.0, 1.0, 0.0, sin(uTilt.y), 0.0, cos(uTilt.y));
  mat3 turn = rx * ry;
  vec3 world = turn * vec3(p - center, 0.0);
  vec3 view = normalize(transpose(turn) * (vec3(0.0, 0.0, uDistance) - world));
  vec3 lamp = vec3((uLight - 0.5) * vec2(1.1, 1.1 * uAspect), 0.9);
  vec3 light = normalize(transpose(turn) * (lamp - world));
  vec3 halfway = normalize(light + view);
  vec2 sweep = light.xy + view.xy;
  float sheen = pow(max(halfway.z, 0.0), 10.0);
  float shine = pow(max(halfway.z, 0.0), 80.0);
  float frame = 1.0 - smoothstep(uFrame - pixel, uFrame + pixel, -outside);

  Foil f;
  if (uPreset == 0) f = bursts(p);
  else if (uPreset == 1) f = stars(p);
  else if (uPreset == 2) f = shards(p);
  else if (uPreset == 3) f = cosmos(p);
  else if (uPreset == 4) f = rainbow(p);
  else if (uPreset == 5) f = swirl(p);
  else if (uPreset == 6) f = glitter(p);
  else f = gold(p);

  vec3 metal = uPreset == 7 ? vec3(1.0, 0.74, 0.38) * dot(uFoil, vec3(0.3333)) * 1.15 : uFoil;
  vec4 look = uPreset == 0 ? vec4(0.25, 1.9, 0.12, 1.0)
    : uPreset == 1 ? vec4(0.6, 1.4, 0.3, 1.0)
    : uPreset == 2 ? vec4(0.9, 0.9, 0.6, 0.5)
    : uPreset == 3 ? vec4(0.7, 1.2, 0.35, 0.85)
    : uPreset == 4 ? vec4(0.0, 2.2, 0.0, 0.45)
    : uPreset == 5 ? vec4(1.6, 0.3, 0.0, 0.4)
    : uPreset == 6 ? vec4(0.9, 1.0, 0.6, 1.0)
    : vec4(0.3, 1.0, 0.2, 0.95);
  vec2 dir = vec2(cos(f.angle), sin(f.angle));
  float phase = dot(sweep, dir) * look.x + dot(sweep, vec2(0.8, 0.6)) * look.y + f.jitter * look.z;
  float spoke = 1.0;
  if (uPreset == 5) {
    float facing = dot(normalize(sweep + 0.0001), dir);
    phase = f.jitter * 2.4 + facing * 0.6 + length(sweep) * 0.8;
    spoke = 0.3 + 0.7 * smoothstep(0.25, 0.95, abs(facing));
  }
  vec3 tint = hue(phase);
  if (uPreset == 7) tint = mix(tint, metal, 0.65);
  float glint = pow(max(dot(normalize(vec3(f.facet, 1.0)), halfway), 0.0), 24.0) * step(0.001, length(f.facet));
  bool layered = uPreset == 2 || uPreset == 4 || uPreset == 5 || uPreset == 7;
  vec3 foil = (layered ? tint : mix(tint, vec3(1.0), 0.12)) * (1.15 + 0.3 * sheen) + metal * glint * 1.2;
  float tilted = smoothstep(0.02, 0.21, length(sin(uTilt)));
  float awake = mix(0.25, 1.0, tilted);
  float band = uPreset == 5 ? spoke : layered ? 0.25 + 0.75 * smoothstep(0.3, 0.95, 0.5 + 0.5 * cos(phase * TAU * 0.5 + 1.3)) : 1.0;
  vec3 spark = sparkles(p, halfway, sweep, mix(0.6, 1.0, tilted)) * uEdge * frame;

  if (uOverlay > 0.5) {
    vec3 rimBase = mix(uFoil * (0.28 + 0.22 * sheen), foil * 0.55, 0.45) * frame;
    vec3 color = rimBase + spark + vec3(sheen * 0.04 + shine * 0.14) * uGlare;
    float edgeAlpha = frame * 0.92;
    float centerSheen = (sheen * 0.05 + shine * 0.16) * uGlare * (1.0 - frame);
    float outAlpha = clamp(edgeAlpha + centerSheen + length(spark) * 0.35, 0.0, 1.0) * alpha;
    color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
    outColor = vec4(color * outAlpha, outAlpha);
    return;
  }

  vec3 art = uReady > 0.5 ? pow(sampled.rgb, vec3(2.2)) : vec3(0.09, 0.08, 0.15);
  float strength = uIntensity * f.mask * (1.0 - frame) * awake;
  vec3 color = layered
    ? 1.0 - (1.0 - art) * (1.0 - clamp(foil * look.w * band * strength, 0.0, 1.0))
    : mix(art, foil, clamp(strength * look.w, 0.0, 1.0));
  color += spark;
  color += uFoil * sheen * 0.12 * frame;
  color += vec3(sheen * 0.07 + shine * 0.3) * uGlare;
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(color * alpha, alpha);
}
`;
var clamp$1 = (value, min, max) => Math.min(max, Math.max(min, value));
var parseColor = (value) => {
	const fallback = [
		.78,
		.8,
		.84
	];
	if (typeof document === "undefined") return fallback;
	const ctx = document.createElement("canvas").getContext("2d");
	if (!ctx) return fallback;
	ctx.fillStyle = "#000000";
	ctx.fillStyle = value;
	const resolved = ctx.fillStyle;
	if (!resolved.startsWith("#") || resolved.length !== 7) return fallback;
	return [
		Math.pow(parseInt(resolved.slice(1, 3), 16) / 255, 2.2),
		Math.pow(parseInt(resolved.slice(3, 5), 16) / 255, 2.2),
		Math.pow(parseInt(resolved.slice(5, 7), 16) / 255, 2.2)
	];
};
var compile = (gl, type, source) => {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
	gl.deleteShader(shader);
	return null;
};
function HoloCard({ image, backImage, alt = "", preset = "bursts", intensity = .85, scale = 1, edgeSparkle = .8, frame = 4, glare = .5, foilColor = "#e2e6ec", width = 320, aspectRatio, radius = 18, tiltMax = 14, hoverScale = 1.04, idle = true, shadow = true, overlay = false, className = "", style, children }) {
	const rootRef = import_react.useRef(null);
	const rotorRef = import_react.useRef(null);
	const shadowRef = import_react.useRef(null);
	const canvasRef = import_react.useRef(null);
	const settingsRef = import_react.useRef(null);
	const pointerRef = import_react.useRef({
		x: .5,
		y: .5,
		inside: false
	});
	const wakeRef = import_react.useRef(null);
	const loadRef = import_react.useRef(null);
	const flipRef = import_react.useRef(false);
	const [ratio, setRatio] = import_react.useState(aspectRatio ?? CARD_RATIO);
	const [ready, setReady] = import_react.useState(overlay);
	const [fallback, setFallback] = import_react.useState(false);
	const [flipped, setFlipped] = import_react.useState(false);
	const flippable = Boolean(backImage);
	import_react.useEffect(() => {
		if (aspectRatio && Number.isFinite(aspectRatio)) setRatio(aspectRatio);
	}, [aspectRatio]);
	settingsRef.current = {
		preset: Math.max(0, PRESETS.indexOf(preset)),
		intensity: clamp$1(intensity, 0, 1),
		scale: clamp$1(scale, .25, 4),
		edgeSparkle: clamp$1(edgeSparkle, 0, 1),
		frame: clamp$1(frame, 0, 20) / 100,
		glare: clamp$1(glare, 0, 1),
		foil: parseColor(foilColor),
		radius: Math.max(0, radius),
		tiltMax: clamp$1(tiltMax, 0, 45),
		hoverScale: clamp$1(hoverScale, .8, 1.3),
		idle,
		overlay
	};
	flipRef.current = flippable && flipped;
	import_react.useEffect(() => {
		wakeRef.current?.();
	});
	import_react.useEffect(() => {
		loadRef.current?.(image);
	}, [image, overlay]);
	import_react.useEffect(() => {
		const root = rootRef.current;
		const rotor = rotorRef.current;
		const canvas = canvasRef.current;
		if (!root || !rotor || !canvas) return void 0;
		const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
		let gl = null;
		try {
			gl = canvas.getContext("webgl2", {
				alpha: true,
				premultipliedAlpha: true,
				antialias: false
			});
		} catch {
			gl = null;
		}
		let program = null;
		let texture = null;
		let buffer = null;
		const uniforms = {};
		let textureReady = false;
		let contextLost = false;
		const onContextLost = (event) => {
			event.preventDefault();
			contextLost = true;
			setFallback(true);
		};
		canvas.addEventListener("webglcontextlost", onContextLost, false);
		if (gl) try {
			const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
			const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
			if (vertex && fragment) {
				program = gl.createProgram();
				if (program) {
					gl.attachShader(program, vertex);
					gl.attachShader(program, fragment);
					gl.bindAttribLocation(program, 0, "position");
					gl.linkProgram(program);
					gl.deleteShader(vertex);
					gl.deleteShader(fragment);
					if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
						gl.deleteProgram(program);
						program = null;
					}
				}
			}
			if (program) {
				buffer = gl.createBuffer();
				gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
				gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
					-1,
					-1,
					3,
					-1,
					-1,
					3
				]), gl.STATIC_DRAW);
				gl.enableVertexAttribArray(0);
				gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
				texture = gl.createTexture();
				gl.bindTexture(gl.TEXTURE_2D, texture);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
				gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([
					0,
					0,
					0,
					0
				]));
				for (const name of [
					"uArt",
					"uSize",
					"uAspect",
					"uTilt",
					"uLight",
					"uDistance",
					"uPreset",
					"uIntensity",
					"uScale",
					"uEdge",
					"uFrame",
					"uRadius",
					"uGlare",
					"uFoil",
					"uReady",
					"uOverlay"
				]) uniforms[name] = gl.getUniformLocation(program, name);
			} else setFallback(true);
		} catch {
			program = null;
			setFallback(true);
		}
		else setFallback(true);
		const state = {
			tiltX: 0,
			tiltY: 0,
			tiltVX: 0,
			tiltVY: 0,
			lightX: .36,
			lightY: .26,
			lightVX: 0,
			lightVY: 0,
			lift: 1,
			liftV: 0,
			turn: 0,
			turnV: 0,
			clock: Math.random() * 40
		};
		let raf = 0;
		let last = 0;
		let visible = true;
		let alive = true;
		let calm = 0;
		const draw = () => {
			if (!gl || !program || contextLost || !settingsRef.current) return;
			const s = settingsRef.current;
			const w = canvas.width;
			const h = canvas.height;
			if (!w || !h) return;
			try {
				gl.viewport(0, 0, w, h);
				gl.clearColor(0, 0, 0, 0);
				gl.clear(gl.COLOR_BUFFER_BIT);
				gl.useProgram(program);
				gl.activeTexture(gl.TEXTURE0);
				gl.bindTexture(gl.TEXTURE_2D, texture);
				gl.uniform1i(uniforms.uArt, 0);
				gl.uniform2f(uniforms.uSize, w, h);
				gl.uniform1f(uniforms.uAspect, h / w);
				gl.uniform2f(uniforms.uTilt, state.tiltX * Math.PI / 180, (state.tiltY + state.turn) * Math.PI / 180);
				gl.uniform2f(uniforms.uLight, state.lightX, state.lightY);
				gl.uniform1f(uniforms.uDistance, PERSPECTIVE / Math.max(1, canvas.clientWidth));
				gl.uniform1i(uniforms.uPreset, s.preset);
				gl.uniform1f(uniforms.uIntensity, s.intensity);
				gl.uniform1f(uniforms.uScale, s.scale);
				gl.uniform1f(uniforms.uEdge, s.edgeSparkle);
				gl.uniform1f(uniforms.uFrame, s.frame);
				gl.uniform1f(uniforms.uRadius, s.radius / Math.max(1, canvas.clientWidth));
				gl.uniform1f(uniforms.uGlare, s.glare);
				gl.uniform3f(uniforms.uFoil, s.foil[0], s.foil[1], s.foil[2]);
				gl.uniform1f(uniforms.uReady, textureReady ? 1 : 0);
				gl.uniform1f(uniforms.uOverlay, s.overlay ? 1 : 0);
				gl.drawArrays(gl.TRIANGLES, 0, 3);
			} catch {
				contextLost = true;
				setFallback(true);
			}
		};
		const spring = (value, velocity, target, stiffness, damping, dt) => {
			const next = velocity + ((target - value) * stiffness - velocity * damping) * dt;
			return [value + next * dt, next];
		};
		const tick = (now) => {
			raf = 0;
			if (!alive || !settingsRef.current) return;
			const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1e3));
			last = now;
			const s = settingsRef.current;
			const pointer = pointerRef.current;
			let targetX = 0;
			let targetY = 0;
			let lightX = .36;
			let lightY = .26;
			let lift = 1;
			const drifting = s.idle && !reduce && !pointer.inside;
			if (pointer.inside && !reduce) {
				targetX = (.5 - pointer.y) * 2 * s.tiltMax;
				targetY = (pointer.x - .5) * 2 * s.tiltMax;
				lightX = pointer.x;
				lightY = pointer.y;
				lift = s.hoverScale;
			} else if (drifting) {
				state.clock += dt;
				const t = state.clock;
				targetX = Math.sin(t * .7) * s.tiltMax * .28;
				targetY = Math.sin(t * .53 + 1.2) * s.tiltMax * .4;
				lightX = .5 + Math.sin(t * .41) * .42;
				lightY = .38 + Math.sin(t * .33 + .6) * .3;
			}
			const steps = Math.ceil(dt / (1 / 240));
			const h = dt / steps;
			for (let i = 0; i < steps; i++) {
				[state.tiltX, state.tiltVX] = spring(state.tiltX, state.tiltVX, targetX, 150, 16, h);
				[state.tiltY, state.tiltVY] = spring(state.tiltY, state.tiltVY, targetY, 150, 16, h);
				[state.lightX, state.lightVX] = spring(state.lightX, state.lightVX, lightX, 220, 30, h);
				[state.lightY, state.lightVY] = spring(state.lightY, state.lightVY, lightY, 220, 30, h);
				[state.lift, state.liftV] = spring(state.lift, state.liftV, lift, 320, 30, h);
				[state.turn, state.turnV] = reduce ? [flipRef.current ? 180 : 0, 0] : spring(state.turn, state.turnV, flipRef.current ? 180 : 0, 170, 20, h);
			}
			if (!s.overlay) rotor.style.transform = `perspective(${PERSPECTIVE}px) scale(${state.lift}) rotateX(${state.tiltX}deg) rotateY(${state.tiltY + state.turn}deg)`;
			else rotor.style.transform = `perspective(${PERSPECTIVE}px) rotateX(${state.tiltX * .35}deg) rotateY(${state.tiltY * .35}deg)`;
			if (shadowRef.current) shadowRef.current.style.transform = `translate(${-state.tiltY * .7}px, ${state.tiltX * .7}px) scale(${.9 + (state.lift - 1) * 1.5})`;
			if (Math.cos((state.tiltY + state.turn) * Math.PI / 180) > -.05) draw();
			calm = Math.abs(state.tiltVX) + Math.abs(state.tiltVY) + Math.abs(state.liftV) * 40 + Math.abs(state.turnV) + (Math.abs(state.lightVX) + Math.abs(state.lightVY)) * 60 + Math.abs(state.tiltX - targetX) + Math.abs(state.tiltY - targetY) > .02 ? 0 : calm + dt;
			if (!visible || !drifting && !pointer.inside && calm > .3) return;
			raf = requestAnimationFrame(tick);
		};
		const wake = () => {
			if (raf || !alive) return;
			calm = 0;
			last = performance.now();
			raf = requestAnimationFrame(tick);
		};
		wakeRef.current = wake;
		const resize = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
			const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
			if (canvas.width !== w || canvas.height !== h) {
				canvas.width = w;
				canvas.height = h;
			}
			draw();
			wake();
		};
		loadRef.current = (src) => {
			if (settingsRef.current?.overlay) {
				textureReady = false;
				setReady(Boolean(gl && program && !contextLost));
				draw();
				wake();
				return;
			}
			textureReady = false;
			setReady(false);
			if (!src) return;
			const img = new Image();
			img.crossOrigin = "anonymous";
			img.decoding = "async";
			img.onload = () => {
				if (!alive) return;
				if (!aspectRatio && img.naturalWidth && img.naturalHeight) setRatio(img.naturalWidth / img.naturalHeight);
				if (!gl || !program || contextLost) return;
				try {
					gl.bindTexture(gl.TEXTURE_2D, texture);
					gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
					gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
					gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
					gl.generateMipmap(gl.TEXTURE_2D);
					textureReady = true;
					setReady(true);
					draw();
					wake();
				} catch {
					textureReady = false;
					setReady(true);
				}
			};
			img.onerror = () => {
				if (!alive) return;
				textureReady = false;
				setReady(false);
			};
			img.src = src;
		};
		loadRef.current(image);
		const resizeObserver = new ResizeObserver(resize);
		resizeObserver.observe(canvas);
		const visibility = new IntersectionObserver((entries) => {
			visible = entries.some((entry) => entry.isIntersecting);
			if (visible) wake();
		});
		visibility.observe(root);
		resize();
		return () => {
			alive = false;
			cancelAnimationFrame(raf);
			wakeRef.current = null;
			loadRef.current = null;
			resizeObserver.disconnect();
			visibility.disconnect();
			canvas.removeEventListener("webglcontextlost", onContextLost);
			if (gl && !contextLost) {
				if (texture) gl.deleteTexture(texture);
				if (buffer) gl.deleteBuffer(buffer);
				if (program) gl.deleteProgram(program);
			}
		};
	}, []);
	const trackPointer = (e) => {
		if (e.pointerType === "touch" && e.type === "pointermove" && !e.buttons) return;
		const rect = e.currentTarget.getBoundingClientRect();
		pointerRef.current = {
			x: clamp$1((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1),
			y: clamp$1((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1),
			inside: true
		};
		wakeRef.current?.();
	};
	const leave = () => {
		pointerRef.current = {
			...pointerRef.current,
			inside: false
		};
		wakeRef.current?.();
	};
	const toggle = () => {
		if (flippable) setFlipped((value) => !value);
	};
	const widthCss = typeof width === "number" ? `${width}px` : width;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		ref: rootRef,
		className: `holo-card${className ? ` ${className}` : ""}`,
		role: flippable ? "button" : void 0,
		tabIndex: flippable ? 0 : void 0,
		"aria-label": alt || void 0,
		"aria-pressed": flippable ? flipped : void 0,
		"data-ready": ready ? "" : void 0,
		"data-overlay": overlay ? "" : void 0,
		"data-fallback": fallback ? "" : void 0,
		"data-flippable": flippable ? "" : void 0,
		onPointerEnter: trackPointer,
		onPointerMove: trackPointer,
		onPointerDown: trackPointer,
		onPointerLeave: leave,
		onPointerCancel: leave,
		onClick: flippable ? toggle : void 0,
		onKeyDown: (e) => {
			if (!flippable || e.key !== "Enter" && e.key !== " ") return;
			e.preventDefault();
			if (!e.repeat) toggle();
		},
		style: {
			"--hc-w": widthCss,
			"--hc-ratio": ratio,
			"--hc-radius": `${radius}px`,
			...style
		},
		children: [shadow ? /* @__PURE__ */ import_jsx_runtime.jsx("span", {
			ref: shadowRef,
			className: "holo-card__shadow",
			"aria-hidden": "true"
		}) : null, /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			ref: rotorRef,
			className: "holo-card__rotor",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "holo-card__face holo-card__face--front",
				children: [
					image ? /* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: image,
						alt: "",
						draggable: false
					}) : null,
					children ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "holo-card__media",
						children
					}) : null,
					/* @__PURE__ */ import_jsx_runtime.jsx("canvas", {
						ref: canvasRef,
						className: overlay ? "pointer-events-none" : void 0,
						"aria-hidden": "true"
					})
				]
			}), flippable ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "holo-card__face holo-card__face--back",
				children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
					src: backImage,
					alt: "",
					draggable: false
				})
			}) : null]
		})]
	});
}
var EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
var SHAPES = {
	star: StarIcon,
	heart: FavouriteIcon,
	bolt: FlashIcon
};
var clamp = (value, min, max) => Math.min(max, Math.max(min, value));
var reducedMotion = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
var PeekRating = ({ value: valueProp, defaultValue = 0, onChange, onPreview, count = 5, shape = "star", icon, labels = [], activeColor = "#ffb627", idleColor = "#52525b", tipColor = "#202023", tipTextColor = "#f5f5f5", size = 28, lift = 6, magnify = 1.15, riseDuration = 320, popScale = 1.3, showTip = true, allowClear = true, readOnly = false, disabled = false, ariaLabel = "Rating", className = "" }) => {
	const [inner, setInner] = import_react.useState(defaultValue);
	const value = clamp(valueProp ?? inner, 0, count);
	const interactive = !readOnly && !disabled;
	const rootRef = import_react.useRef(null);
	const rowRef = import_react.useRef(null);
	const tipEl = import_react.useRef(null);
	const starEls = import_react.useRef([]);
	const liftEls = import_react.useRef([]);
	const glyphEls = import_react.useRef([]);
	const st = import_react.useRef({
		hover: null,
		pressing: false,
		pointerId: null,
		settled: false,
		rect: null,
		rtl: false
	});
	const paint = () => {
		const { hover, settled, rtl } = st.current;
		const previewing = hover !== null && !settled;
		const shown = previewing ? hover + 1 : value;
		const still = reducedMotion();
		for (let i = 0; i < count; i++) {
			const liftEl = liftEls.current[i];
			const glyphEl = glyphEls.current[i];
			if (!liftEl || !glyphEl) continue;
			const lifted = previewing && !still && i <= hover;
			liftEl.style.transform = lifted ? `translateY(${-lift * Math.max(.25, 1 - (hover - i) * .22)}px) scale(${i === hover ? magnify : 1})` : "translateY(0px) scale(1)";
			glyphEl.dataset.lit = String(i < shown);
		}
		const tip = tipEl.current;
		if (!tip) return;
		if (previewing && showTip) {
			const row = rowRef.current;
			const slot = row ? row.clientWidth / count : size;
			const visual = rtl ? count - 1 - hover : hover;
			const wasHidden = tip.dataset.show !== "true";
			if (wasHidden) tip.style.transition = "none";
			tip.textContent = labels[hover] ?? String(hover + 1);
			tip.style.transform = `translate(calc(${slot * (visual + .5)}px - 50%), 0)`;
			if (wasHidden) {
				tip.offsetWidth;
				tip.style.transition = "";
			}
			tip.dataset.show = "true";
		} else tip.dataset.show = "false";
	};
	import_react.useLayoutEffect(paint);
	const setHover = (index) => {
		if (index === st.current.hover) return;
		st.current.hover = index;
		if (index !== null) st.current.settled = false;
		paint();
		onPreview?.(index === null ? null : index + 1);
	};
	const setHoverRef = import_react.useRef(setHover);
	setHoverRef.current = setHover;
	const measure = () => {
		const row = rowRef.current;
		if (!row) return;
		st.current.rect = row.getBoundingClientRect();
		st.current.rtl = getComputedStyle(row).direction === "rtl";
	};
	const indexAt = (x, y) => {
		const { rect, pressing, rtl } = st.current;
		if (!rect || !rect.width) return null;
		if (pressing && (y < rect.top - size || y > rect.bottom + size)) return null;
		const index = clamp(Math.floor((x - rect.left) / rect.width * count), 0, count - 1);
		return rtl ? count - 1 - index : index;
	};
	const commit = (next, pop = true) => {
		if (valueProp === void 0) setInner(next);
		onChange?.(next);
		st.current.settled = true;
		paint();
		const glyph = glyphEls.current[next - 1];
		if (pop && next > 0 && popScale > 1 && glyph && typeof glyph.animate === "function" && !reducedMotion()) {
			glyph.getAnimations().forEach((animation) => animation.cancel());
			glyph.animate([
				{
					transform: "scale(1)",
					easing: EASE_OUT
				},
				{
					transform: `scale(${popScale})`,
					offset: .35,
					easing: EASE_OUT
				},
				{ transform: "scale(1)" }
			], { duration: 300 });
		}
	};
	const handlePointerEnter = (e) => {
		if (!interactive || e.pointerType !== "mouse") return;
		rootRef.current?.removeAttribute("data-instant");
		measure();
	};
	const handlePointerDown = (e) => {
		if (!interactive || e.button !== 0 || st.current.pointerId !== null) return;
		rootRef.current?.removeAttribute("data-instant");
		try {
			e.currentTarget.setPointerCapture(e.pointerId);
		} catch {}
		st.current.pointerId = e.pointerId;
		st.current.pressing = true;
		measure();
		setHover(indexAt(e.clientX, e.clientY));
	};
	const handlePointerMove = (e) => {
		if (!interactive) return;
		const { pressing, pointerId } = st.current;
		if (e.pointerType !== "mouse" && !pressing) return;
		if (pressing && e.pointerId !== pointerId) return;
		if (!pressing && !st.current.rect) measure();
		setHover(indexAt(e.clientX, e.clientY));
	};
	const endPress = (e) => {
		const { pressing, pointerId, hover } = st.current;
		if (!pressing || e.pointerId !== pointerId) return;
		st.current.pressing = false;
		st.current.pointerId = null;
		if (e.type === "pointerup" && hover !== null) {
			const next = hover + 1;
			commit(allowClear && next === value ? 0 : next);
		}
		if (e.type !== "pointerup" || e.pointerType !== "mouse") setHover(null);
	};
	const handlePointerLeave = () => {
		if (!st.current.pressing) setHover(null);
	};
	const handleKeyDown = (e) => {
		if (!interactive) return;
		const min = allowClear ? 0 : 1;
		let next;
		switch (e.key) {
			case "ArrowRight":
			case "ArrowLeft": {
				const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
				next = clamp(value + (e.key === "ArrowRight" !== rtl ? 1 : -1), min, count);
				break;
			}
			case "ArrowUp":
				next = clamp(value + 1, min, count);
				break;
			case "ArrowDown":
				next = clamp(value - 1, min, count);
				break;
			case "Home":
				next = 1;
				break;
			case "End":
				next = count;
				break;
			case "Backspace":
			case "Delete":
				if (!allowClear) return;
				next = 0;
				break;
			case " ":
			case "Enter": {
				const index = starEls.current.indexOf(e.target);
				if (index === -1) return;
				next = allowClear && index + 1 === value ? 0 : index + 1;
				break;
			}
			default: return;
		}
		e.preventDefault();
		rootRef.current?.setAttribute("data-instant", "true");
		st.current.hover = null;
		commit(next, false);
		starEls.current[Math.max(next, 1) - 1]?.focus();
	};
	import_react.useEffect(() => {
		const reset = () => {
			st.current.pressing = false;
			st.current.pointerId = null;
			setHoverRef.current(null);
		};
		const onVisibility = () => {
			if (document.hidden) reset();
		};
		document.addEventListener("visibilitychange", onVisibility);
		window.addEventListener("blur", reset);
		return () => {
			document.removeEventListener("visibilitychange", onVisibility);
			window.removeEventListener("blur", reset);
		};
	}, []);
	const Star = readOnly ? "span" : "button";
	const shapeIcon = SHAPES[shape] || SHAPES.star;
	const tipHeight = clamp(Math.round(size * .72), 25, 34);
	const tipRoom = interactive && showTip ? tipHeight + Math.max(0, magnify - 1) * size + 5 : 0;
	const cssVars = {
		"--pr-active": activeColor,
		"--pr-idle": idleColor,
		"--pr-tip": tipColor,
		"--pr-tip-height": tipHeight + "px",
		"--pr-tip-text": tipTextColor,
		"--pr-size": `${size}px`,
		"--pr-gap": `${Math.round(size * .22)}px`,
		"--pr-room": `${lift + tipRoom}px`,
		"--pr-rise": `${riseDuration}ms`,
		"--pr-ease-out": EASE_OUT
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		ref: rootRef,
		role: readOnly ? "img" : "radiogroup",
		"aria-label": readOnly ? `${ariaLabel}: ${value} of ${count}` : ariaLabel,
		"aria-disabled": disabled || void 0,
		className: `group inline-flex font-[inherit] text-inherit aria-disabled:pointer-events-none aria-disabled:opacity-50 ${className}`,
		style: cssVars,
		onKeyDown: readOnly ? void 0 : handleKeyDown,
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			ref: rowRef,
			className: "relative inline-flex touch-pan-y select-none items-end pt-[var(--pr-room)] [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]",
			onPointerEnter: handlePointerEnter,
			onPointerDown: handlePointerDown,
			onPointerMove: handlePointerMove,
			onPointerUp: endPress,
			onPointerCancel: endPress,
			onLostPointerCapture: endPress,
			onPointerLeave: handlePointerLeave,
			children: [interactive && showTip ? /* @__PURE__ */ import_jsx_runtime.jsx("span", {
				ref: tipEl,
				className: "pointer-events-none absolute left-0 top-0 inline-flex h-[var(--pr-tip-height)] items-center whitespace-nowrap rounded-[9px] px-2.5 text-[length:clamp(12px,var(--pr-size)*0.38,14px)] font-medium leading-none tracking-[-0.015em] opacity-0 [box-shadow:inset_0_0_0_1px_light-dark(color-mix(in_srgb,currentColor_8%,transparent),transparent),0_2px_3px_#00000014,0_5px_12px_-3px_#00000026] [background:var(--pr-tip)] [color:var(--pr-tip-text)] [transition:transform_var(--pr-rise)_var(--pr-ease-out),opacity_180ms_ease] data-[show=true]:opacity-100 group-data-[instant=true]:[transition-duration:0ms] motion-reduce:[transition:opacity_180ms_ease]",
				"aria-hidden": "true"
			}) : null, Array.from({ length: count }, (_, i) => {
				const checked = value === i + 1;
				const label = labels[i] ? `${i + 1} of ${count}, ${labels[i]}` : `${i + 1} of ${count}`;
				return /* @__PURE__ */ import_jsx_runtime.jsx(Star, {
					ref: (el) => {
						starEls.current[i] = el;
					},
					type: readOnly ? void 0 : "button",
					className: `m-0 grid h-[calc(var(--pr-size)_+_8px)] w-[calc(var(--pr-size)_+_var(--pr-gap))] touch-manipulation place-items-center border-0 bg-transparent p-0 font-[inherit] text-inherit outline-none [@media(hover:hover)_and_(pointer:fine)]:cursor-pointer focus-visible:rounded-md focus-visible:outline-offset-2 focus-visible:[outline:1.5px_solid_color-mix(in_srgb,currentColor_45%,transparent)]${interactive ? " [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11" : ""}`,
					role: readOnly ? void 0 : "radio",
					"aria-checked": readOnly ? void 0 : checked,
					onClick: (e) => {
						if (interactive && e.detail === 0) commit(allowClear && checked ? 0 : i + 1, false);
					},
					"aria-label": readOnly ? void 0 : label,
					"aria-hidden": readOnly || void 0,
					tabIndex: !interactive ? -1 : (value === 0 ? i === 0 : checked) ? 0 : -1,
					children: /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						ref: (el) => {
							liftEls.current[i] = el;
						},
						className: "block origin-bottom [transition:transform_var(--pr-rise)_var(--pr-ease-out)] group-data-[instant=true]:[transition-duration:0ms] motion-reduce:transition-none",
						children: /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							ref: (el) => {
								glyphEls.current[i] = el;
							},
							className: "block h-[var(--pr-size)] w-[var(--pr-size)] text-[var(--pr-idle)] [transition:color_160ms_ease] data-[lit=true]:text-[var(--pr-active)] data-[lit=true]:[filter:drop-shadow(0_2px_4px_color-mix(in_srgb,var(--pr-active)_16%,transparent))] group-data-[instant=true]:[transition-duration:0ms] [&>svg]:block [&>svg]:h-full [&>svg]:w-full",
							children: icon ?? /* @__PURE__ */ import_jsx_runtime.jsx(HugeiconsIcon, {
								icon: shapeIcon,
								size,
								fill: "currentColor",
								strokeWidth: 1.5
							})
						})
					})
				}, i);
			})]
		})
	});
};
var PLAY_COLORS = [
	"#3ef0e0",
	"#9ff7ee",
	"#b06bff",
	"#f0c14a"
];
var STOP_COLORS = [
	"#ff3b5c",
	"#ff5d7a",
	"#ff8fa3",
	"#c9184a"
];
function SvgStrands({ playing }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
		"aria-hidden": true,
		viewBox: "0 0 64 64",
		className: "pointer-events-none absolute inset-0 size-full",
		fill: "none",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("path", {
				d: "M-6 36 C 10 18, 22 50, 36 28 C 48 12, 56 38, 70 24",
				stroke: playing ? "#ff3b5c" : "#3ef0e0",
				strokeWidth: "3.2",
				strokeLinecap: "round",
				className: "strand-wave strand-wave-a"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("path", {
				d: "M-6 28 C 12 48, 26 14, 40 38 C 52 54, 58 22, 70 36",
				stroke: playing ? "#ff8fa3" : "#b06bff",
				strokeWidth: "2.6",
				strokeLinecap: "round",
				className: "strand-wave strand-wave-b"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("path", {
				d: "M-6 42 C 14 28, 24 18, 38 34 C 50 48, 56 30, 70 32",
				stroke: playing ? "#ff5d7a" : "#f0c14a",
				strokeWidth: "2",
				strokeLinecap: "round",
				className: "strand-wave strand-wave-c"
			})
		]
	});
}
/**
* Play/Stop button styled after React Bits Strands:
* flowing cyan/violet/gold glass strands when ready to play, crimson/red strands with a Stop icon when active.
*/
function StrandsPlayButton({ playing = false, variant = "compact", className, type = "button", ...props }) {
	const isHero = variant === "hero";
	const colors = playing ? STOP_COLORS : PLAY_COLORS;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
		type,
		"data-playing": playing ? "true" : "false",
		className: cn("strands-btn group relative isolate inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border transition-transform duration-150 ease-out active:scale-[0.94]", isHero ? "size-20" : "size-11", playing ? "border-[#ff5d7a]/70 bg-[#1c0b12] text-[#fff0f3] shadow-[0_0_24px_rgba(255,59,92,0.45)] hover:shadow-[0_0_32px_rgba(255,59,92,0.65)]" : "border-cyan/55 bg-[#0c1220] text-[#f4f1ff] shadow-[0_0_22px_rgba(62,240,224,0.34)] hover:shadow-[0_0_30px_rgba(176,107,255,0.48)]", className),
		...props,
		children: [
			isHero ? /* @__PURE__ */ import_jsx_runtime.jsx("span", {
				"aria-hidden": true,
				className: "pointer-events-none absolute -inset-2",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(Strands, {
					colors,
					count: 4,
					speed: playing ? 1.35 : .85,
					amplitude: .85,
					thickness: 1.15,
					glow: 1.25,
					glass: true,
					glassSize: .94,
					energy: playing ? .92 : .68,
					interactive: false,
					intro: false
				})
			}) : /* @__PURE__ */ import_jsx_runtime.jsx(SvgStrands, { playing }),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				"aria-hidden": true,
				className: cn("pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset", playing ? "bg-gradient-to-b from-[#ff8fa3]/20 via-transparent to-black/35 ring-white/20" : "bg-gradient-to-b from-white/18 via-transparent to-black/35 ring-white/22")
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "relative z-10 flex items-center justify-center drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]",
				children: playing ? /* @__PURE__ */ import_jsx_runtime.jsx(Square, { className: cn("fill-current", isHero ? "size-7" : "size-4") }) : /* @__PURE__ */ import_jsx_runtime.jsx(Play, { className: cn("fill-current", isHero ? "size-8 translate-x-0.5" : "size-4.5 translate-x-px") })
			})
		]
	});
}
function ApprovalBar({ stats }) {
	const pct = Math.round(stats.approval * 100);
	const passing = stats.approval >= .7 && stats.total > 0;
	const quorumMet = stats.total >= 100;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-1.5",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex items-baseline justify-between text-xs",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
				className: "font-semibold tabular-nums",
				children: [
					pct,
					"% ",
					/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "font-normal text-muted",
						children: "approval"
					})
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-muted",
				children: quorumMet ? "quorum met" : `${Math.round(stats.total)}/100 weight`
			})]
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			role: "progressbar",
			"aria-label": "Weighted approval",
			"aria-valuenow": pct,
			"aria-valuemin": 0,
			"aria-valuemax": 100,
			className: "relative h-2 overflow-hidden rounded-full bg-surface-2",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: `sparkle-bar h-full rounded-full transition-[width] duration-500 ${passing ? "sparkle-bar-cyan" : "sparkle-bar-violet"}`,
				style: { width: `${Math.min(100, pct)}%` }
			}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "absolute inset-y-0 w-px bg-fg/80",
				style: { left: "70%" }
			})]
		})]
	});
}
function CoverArt({ track, className }) {
	if (track.art) return /* @__PURE__ */ import_jsx_runtime.jsx("img", {
		src: track.art,
		alt: "",
		className: cn("size-full object-cover", className)
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		role: "img",
		"aria-label": `Cover for ${track.title}`,
		className: cn("relative size-full overflow-hidden", className),
		style: { background: `conic-gradient(from 210deg, oklch(0.72 0.16 ${track.hue}), oklch(0.38 0.14 ${track.hue2}), oklch(0.16 0.04 270) 58%, oklch(0.62 0.18 ${track.hue}))` },
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "absolute inset-0 opacity-70",
			style: { background: "repeating-radial-gradient(circle at 50% 62%, transparent 0 10%, oklch(1 0 0 / 0.16) 10.4%, transparent 11%)" }
		}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
			"aria-hidden": true,
			className: "absolute inset-0 flex items-center justify-center font-display text-[42%] leading-none text-fg/90",
			children: "π"
		})]
	});
}
var PlayerContext = import_react.createContext(null);
function postToVideo(host, func, args = []) {
	(host?.querySelector("iframe"))?.contentWindow?.postMessage(JSON.stringify({
		event: "command",
		func,
		args
	}), "*");
}
function canStream(track) {
	return Boolean(parseYouTubeId(track?.youtubeUrl));
}
function TrackCopyPanel({ track, compactMode = false }) {
	const [copyTab, setCopyTab] = import_react.useState("description");
	const hasRealLyrics = Boolean(track.lyrics && track.lyrics !== "No lyrics were written in the video description.");
	import_react.useEffect(() => {
		setCopyTab("description");
	}, [track.id]);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-2 sm:space-y-2.5",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
			role: "tablist",
			"aria-label": "Track details",
			className: "grid grid-cols-2 rounded-xl bg-surface p-1 sm:rounded-2xl",
			children: [["description", "Description"], ["lyrics", "Lyrics"]].map(([id, label]) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
				type: "button",
				role: "tab",
				"aria-selected": copyTab === id,
				onClick: () => setCopyTab(id),
				className: cn("h-8 whitespace-nowrap rounded-lg px-2 text-[11px] font-semibold transition-colors sm:h-9 sm:rounded-xl sm:text-xs", copyTab === id ? "bg-surface-2 text-gold" : "text-muted hover:text-fg"),
				children: label
			}, id))
		}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: cn("rounded-xl border border-line bg-surface/65 p-2.5 sm:rounded-2xl sm:p-3.5", compactMode && "max-h-28 overflow-y-auto sm:max-h-40"),
			children: copyTab === "description" ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "type-body select-text whitespace-pre-wrap text-[13px] leading-snug text-fg/90 sm:text-sm sm:leading-relaxed",
				children: track.description || "The video page did not include a description."
			}) : hasRealLyrics ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "type-lyrics space-y-1.5 text-fg/92",
				children: (track.lyrics ?? "").split("\n").map((line, i) => {
					const trimmed = line.trim();
					if (!trimmed) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "h-2.5",
						"aria-hidden": true
					}, i);
					const isMarker = /^\[[^\]]+\]$/.test(trimmed);
					return /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: cn(isMarker && "pt-2 text-xs font-semibold tracking-wide text-gold"),
						children: trimmed
					}, i);
				})
			}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-1.5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "type-body text-sm text-muted",
					children: "No lyrics were included in this video description."
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "type-meta text-muted/85",
					children: "Hype4Pi displays only explicit lyrics provided by the uploader and does not invent text."
				})]
			})
		})]
	});
}
function PlayerProvider({ children }) {
	const { registerPlay, registerView } = useHype();
	const [track, setTrack] = import_react.useState(null);
	const [featuredTrack, setFeaturedState] = import_react.useState(null);
	const [queue, setQueue] = import_react.useState([]);
	const [playing, setPlaying] = import_react.useState(false);
	const [position, setPosition] = import_react.useState(0);
	const [duration, setDuration] = import_react.useState(0);
	const [expanded, setExpanded] = import_react.useState(false);
	const [cardSlotEl, setCardSlotEl] = import_react.useState(null);
	const [statsSlotEl, setStatsSlotEl] = import_react.useState(null);
	const hostRef = import_react.useRef(null);
	const nextRef = import_react.useRef(() => {});
	const pendingAutoPlayRef = import_react.useRef(false);
	const trackRef = import_react.useRef(null);
	const featuredRef = import_react.useRef(null);
	const playedSessionRef = import_react.useRef(null);
	const playingRef = import_react.useRef(false);
	trackRef.current = track;
	featuredRef.current = featuredTrack;
	playingRef.current = playing;
	const displayTrack = track ?? featuredTrack;
	const ytId = parseYouTubeId(displayTrack?.youtubeUrl);
	const setFeaturedTrack = import_react.useCallback((t, q) => {
		setFeaturedState((cur) => cur?.id === t?.id ? cur : t);
		if (q && q.length > 0) setQueue((cur) => cur.length > 0 ? cur : q);
	}, []);
	const setCardSlot = import_react.useCallback((el) => {
		setCardSlotEl((cur) => cur === el ? cur : el);
	}, []);
	const setStatsSlot = import_react.useCallback((el) => {
		setStatsSlotEl((cur) => cur === el ? cur : el);
	}, []);
	const next = import_react.useCallback(() => {
		const active = trackRef.current ?? featuredRef.current;
		if (!active || queue.length === 0) return;
		const i = queue.findIndex((t) => t.id === active.id);
		const target = queue[(i + 1) % queue.length];
		const stream = canStream(target);
		const sameVideo = parseYouTubeId(active.youtubeUrl) === parseYouTubeId(target.youtubeUrl);
		pendingAutoPlayRef.current = stream;
		playedSessionRef.current = stream ? target.id : null;
		setTrack(target);
		setPlaying(stream);
		if (stream) {
			registerPlay(target.id);
			if (sameVideo) postToVideo(hostRef.current, "playVideo");
		} else postToVideo(hostRef.current, "pauseVideo");
	}, [queue, registerPlay]);
	nextRef.current = next;
	const select = import_react.useCallback((t, q) => {
		if (parseYouTubeId(displayTrack?.youtubeUrl) !== parseYouTubeId(t.youtubeUrl)) pendingAutoPlayRef.current = false;
		setTrack(t);
		if (q) setQueue(q);
		else setQueue((cur) => cur.some((x) => x.id === t.id) ? cur : [t]);
	}, [displayTrack?.youtubeUrl]);
	const play = import_react.useCallback((t, q, expand) => {
		const curId = parseYouTubeId((trackRef.current ?? featuredRef.current)?.youtubeUrl);
		const nextId = parseYouTubeId(t.youtubeUrl);
		const stream = canStream(t);
		setTrack(t);
		if (q) setQueue(q);
		else setQueue((cur) => cur.some((x) => x.id === t.id) ? cur : [t]);
		if (stream) {
			pendingAutoPlayRef.current = true;
			playedSessionRef.current = t.id;
			setPlaying(true);
			registerPlay(t.id);
			if (curId && curId === nextId) postToVideo(hostRef.current, "playVideo");
		} else {
			pendingAutoPlayRef.current = false;
			setPlaying(false);
			postToVideo(hostRef.current, "pauseVideo");
			toast("Streaming is the YouTube video. This track has no link.");
		}
		if (expand) {
			setExpanded(true);
			registerView();
		}
	}, [registerPlay, registerView]);
	const toggle = import_react.useCallback(() => {
		const active = trackRef.current ?? featuredRef.current;
		if (!active) return;
		if (!canStream(active)) {
			toast("Streaming is the YouTube video. This track has no link.");
			return;
		}
		if (!trackRef.current) setTrack(active);
		const nextPlaying = !playingRef.current;
		pendingAutoPlayRef.current = nextPlaying;
		setPlaying(nextPlaying);
		if (nextPlaying && playedSessionRef.current !== active.id) {
			playedSessionRef.current = active.id;
			registerPlay(active.id);
		}
		postToVideo(hostRef.current, nextPlaying ? "playVideo" : "pauseVideo");
	}, [registerPlay]);
	const open = import_react.useCallback((t, q) => {
		const target = t ?? trackRef.current ?? featuredRef.current;
		if (target) {
			setTrack((cur) => t ? t : cur ?? target);
			if (q) setQueue(q);
			else setQueue((cur) => cur.some((x) => x.id === target.id) ? cur : [target]);
		}
		setExpanded(true);
		registerView();
	}, [registerView]);
	const close = import_react.useCallback(() => setExpanded(false), []);
	import_react.useEffect(() => {
		setPosition(0);
		setDuration(displayTrack?.duration ?? 0);
	}, [
		displayTrack?.id,
		displayTrack?.duration,
		ytId
	]);
	import_react.useEffect(() => {
		function onMessage(event) {
			const origin = String(event.origin);
			if (!origin.endsWith("youtube.com") && !origin.endsWith("youtube-nocookie.com")) return;
			let data = null;
			try {
				data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
			} catch {
				return;
			}
			if (!data || data.event !== "infoDelivery" || !data.info) return;
			if (typeof data.info.currentTime === "number") setPosition(data.info.currentTime);
			if (typeof data.info.duration === "number" && data.info.duration > 0) setDuration(data.info.duration);
			if (data.info.playerState === 1) {
				const active = trackRef.current ?? featuredRef.current;
				if (active && !trackRef.current) setTrack(active);
				setPlaying(true);
				if (active && playedSessionRef.current !== active.id) {
					playedSessionRef.current = active.id;
					registerPlay(active.id);
				}
			} else if (data.info.playerState === 2) setPlaying(false);
			else if (data.info.playerState === 0) nextRef.current();
		}
		window.addEventListener("message", onMessage);
		return () => window.removeEventListener("message", onMessage);
	}, [registerPlay]);
	const value = import_react.useMemo(() => ({
		track,
		featuredTrack,
		displayTrack,
		queue,
		playing,
		position,
		duration,
		expanded,
		hasVideo: Boolean(ytId),
		hostRef,
		setFeaturedTrack,
		setCardSlot,
		setStatsSlot,
		cardSlotEl,
		statsSlotEl,
		play,
		select,
		toggle,
		next,
		open,
		close
	}), [
		track,
		featuredTrack,
		displayTrack,
		queue,
		playing,
		position,
		duration,
		expanded,
		ytId,
		setFeaturedTrack,
		setCardSlot,
		setStatsSlot,
		cardSlotEl,
		statsSlotEl,
		play,
		select,
		toggle,
		next,
		open,
		close
	]);
	return /* @__PURE__ */ import_jsx_runtime.jsx(PlayerContext.Provider, {
		value,
		children
	});
}
function usePlayer() {
	const ctx = import_react.useContext(PlayerContext);
	if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
	return ctx;
}
/**
* Single persistent YouTube iframe mounted once in AppShell so exiting the card,
* opening Statistics, or switching tabs NEVER unmounts or stops playback.
*/
function PersistentVideoLayer() {
	const p = usePlayer();
	const shellRef = import_react.useRef(null);
	const ytId = parseYouTubeId(p.displayTrack?.youtubeUrl);
	const activeSlotEl = p.expanded ? p.statsSlotEl : p.cardSlotEl;
	const isDocked = Boolean(ytId && activeSlotEl);
	const isCardMode = isDocked && !p.expanded;
	import_react.useEffect(() => {
		const shell = shellRef.current;
		if (!shell) return;
		if (!ytId || !activeSlotEl) {
			shell.style.transform = "translate3d(0, 0, 0)";
			shell.style.width = "1px";
			shell.style.height = "1px";
			shell.style.opacity = "0.001";
			shell.style.borderRadius = "0px";
			shell.style.pointerEvents = "none";
			shell.style.zIndex = "-1";
			return;
		}
		const sync = () => {
			const rect = activeSlotEl.getBoundingClientRect();
			if (rect.width <= 0 || rect.height <= 0) {
				shell.style.opacity = "0.001";
				shell.style.pointerEvents = "none";
				return;
			}
			shell.style.transform = `translate3d(${Math.round(rect.left)}px, ${Math.round(rect.top)}px, 0)`;
			shell.style.width = `${Math.round(rect.width)}px`;
			shell.style.height = `${Math.round(rect.height)}px`;
			shell.style.opacity = "1";
			shell.style.borderRadius = getComputedStyle(activeSlotEl).borderRadius || "14px";
			shell.style.pointerEvents = "auto";
			shell.style.zIndex = p.expanded ? "55" : "20";
		};
		sync();
		const ro = new ResizeObserver(sync);
		ro.observe(activeSlotEl);
		window.addEventListener("scroll", sync, {
			passive: true,
			capture: true
		});
		window.addEventListener("resize", sync, { passive: true });
		let rafId = 0;
		const deadline = performance.now() + 400;
		const trackTransition = () => {
			sync();
			if (performance.now() < deadline) rafId = requestAnimationFrame(trackTransition);
		};
		rafId = requestAnimationFrame(trackTransition);
		return () => {
			cancelAnimationFrame(rafId);
			ro.disconnect();
			window.removeEventListener("scroll", sync, true);
			window.removeEventListener("resize", sync);
		};
	}, [
		activeSlotEl,
		ytId,
		p.expanded
	]);
	if (!ytId || !p.displayTrack) return null;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		ref: shellRef,
		"aria-hidden": !isDocked,
		className: "fixed top-0 left-0 overflow-hidden bg-surface",
		style: {
			width: 1,
			height: 1,
			opacity: .001,
			pointerEvents: "none",
			zIndex: -1,
			willChange: "transform, width, height"
		},
		children: [
			p.displayTrack.art && /* @__PURE__ */ import_jsx_runtime.jsx("img", {
				src: p.displayTrack.art,
				alt: "",
				className: "pointer-events-none absolute inset-0 size-full object-cover",
				referrerPolicy: "no-referrer"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				ref: p.hostRef,
				className: "absolute inset-0 z-10",
				children: /* @__PURE__ */ import_jsx_runtime.jsx("iframe", {
					title: `${p.displayTrack.title} on YouTube`,
					src: `https://www.youtube.com/embed/${ytId}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1${typeof window === "undefined" ? "" : `&origin=${encodeURIComponent(window.location.origin)}`}`,
					className: "size-full border-0",
					allow: "autoplay; encrypted-media; picture-in-picture",
					allowFullScreen: true,
					onLoad: (e) => {
						const frame = e.currentTarget.contentWindow;
						frame?.postMessage(JSON.stringify({ event: "listening" }), "*");
						if (p.playing) frame?.postMessage(JSON.stringify({
							event: "command",
							func: "playVideo",
							args: []
						}), "*");
					}
				}, ytId)
			}),
			isCardMode && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				"aria-hidden": "true",
				className: "holo-video-glare pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
			}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				"aria-hidden": "true",
				className: "holo-video-rim pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
			})] })
		]
	});
}
function MiniPlayer() {
	const p = usePlayer();
	if (!p.track) return null;
	const pct = p.duration > 0 ? Math.min(100, p.position / p.duration * 100) : 0;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "glass relative mx-3 mb-2 overflow-hidden rounded-2xl",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex items-center gap-3 p-2",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: () => p.open(),
					className: "flex min-w-0 flex-1 items-center gap-3 text-left",
					"aria-label": `Open statistics for ${p.track.title}`,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: cn("size-11 shrink-0 overflow-hidden rounded-lg", p.playing && "spin-disc rounded-full"),
						children: /* @__PURE__ */ import_jsx_runtime.jsx(CoverArt, { track: p.track })
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "truncate text-sm font-semibold",
							children: p.track.title
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "truncate text-xs text-muted",
							children: p.track.artist
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(StrandsPlayButton, {
					playing: p.playing,
					onClick: p.toggle,
					"aria-label": p.playing ? "Stop" : "Play"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: p.next,
					"aria-label": "Next track",
					className: "flex size-11 items-center justify-center rounded-full",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(SkipForward, { className: "size-5" })
				})
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "absolute inset-x-0 bottom-0 h-1 bg-surface-2",
			children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "sparkle-bar sparkle-bar-cyan h-full rounded-r-full transition-[width] duration-200",
				style: { width: `${pct}%` }
			})
		})]
	});
}
function FullPlayer() {
	const p = usePlayer();
	const { registerShare, stats } = useHype();
	const t = p.track;
	async function share() {
		if (!t) return;
		const text = `Listen to “${t.title}” by ${t.artist} on Hype4Pi`;
		try {
			if (navigator.share) await navigator.share({
				title: t.title,
				text
			});
			else await navigator.clipboard.writeText(text);
			registerShare();
			toast.success("Shared. +5 HYPE4PI");
		} catch {}
	}
	const upNext = t ? p.queue.filter((x) => x.id !== t.id).slice(0, 4) : [];
	if (!t) return null;
	const s = stats(t);
	const approvalPct = Math.round(s.approval * 100);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		role: "dialog",
		"aria-label": "Track statistics",
		"aria-hidden": !p.expanded,
		inert: !p.expanded ? true : void 0,
		className: cn("fixed inset-0 z-50 overflow-y-auto bg-bg transition-transform duration-300 ease-out", p.expanded ? "translate-y-0" : "pointer-events-none translate-y-full"),
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "relative mx-auto flex min-h-full max-w-xl flex-col gap-3.5 px-3.5 pb-28 pt-3 sm:gap-5 sm:px-5 sm:pt-4",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
					className: "flex items-center justify-between",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: p.close,
							"aria-label": "Back to player",
							className: "glass flex size-10 items-center justify-center rounded-full sm:size-11",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "size-5" })
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "type-meta inline-flex items-center gap-1.5 font-semibold text-gold",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(ChartColumn, {
								className: "size-3.5",
								"aria-hidden": true
							}), "Statistics"]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: share,
							"aria-label": "Share track",
							className: "glass flex size-10 items-center justify-center rounded-full sm:size-11",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Share2, { className: "size-5" })
						})
					]
				}),
				p.hasVideo ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					ref: p.setStatsSlot,
					className: "aspect-video w-full overflow-hidden rounded-[14px] border border-white/10 bg-surface sm:rounded-[20px]"
				}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mx-auto aspect-square max-w-xs overflow-hidden rounded-card",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(CoverArt, { track: t })
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "type-meta text-center text-muted",
						children: "No YouTube stream on this track. Playback is the video itself."
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-1.5",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "type-meta flex items-center gap-2 text-muted",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t.kind }), s.minted && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								"aria-hidden": "true",
								children: "·"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "font-semibold text-gold",
								children: "NFT edition"
							})] })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "type-display text-fg",
							children: t.title
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "type-body font-medium text-muted",
							children: t.artist
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					"aria-label": "Track statistics",
					className: "glass space-y-4 rounded-card p-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
								className: "font-display text-base font-bold text-fg",
								children: "Performance & Pool"
							}), /* @__PURE__ */ import_jsx_runtime.jsx(PeekRating, {
								value: Math.round(Math.min(1, Math.max(0, s.approval)) * 5),
								readOnly: true,
								showTip: false,
								shape: "bolt",
								size: 15,
								lift: 1,
								activeColor: "#f0c14a",
								idleColor: "#3a3458",
								ariaLabel: `${t.title} community score`
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(ApprovalBar, { stats: s }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("dl", {
							className: "grid grid-cols-2 gap-2.5 sm:grid-cols-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-xl bg-surface-2/80 p-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("dt", {
										className: "type-meta flex items-center gap-1.5 text-muted",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Headphones, {
											className: "size-3.5 text-cyan",
											"aria-hidden": true
										}), "Views"]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("dd", {
										className: "font-display mt-1 text-xl font-bold tabular-nums text-fg",
										children: s.listens.toLocaleString("en")
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-xl bg-surface-2/80 p-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
										className: "type-meta text-muted",
										children: "Approval"
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("dd", {
										className: "font-display mt-1 text-xl font-bold tabular-nums text-cyan",
										children: [approvalPct, "%"]
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-xl bg-surface-2/80 p-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("dt", {
										className: "type-meta flex items-center gap-1.5 text-muted",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Users, {
											className: "size-3.5 text-violet",
											"aria-hidden": true
										}), "Holders"]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("dd", {
										className: "font-display mt-1 text-xl font-bold tabular-nums text-fg",
										children: s.holders
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-xl bg-surface-2/80 p-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
										className: "type-meta text-muted",
										children: "Quorum weight"
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("dd", {
										className: "font-display mt-1 text-lg font-bold tabular-nums text-fg",
										children: [
											s.yes,
											" / ",
											s.total
										]
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-xl bg-surface-2/80 p-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("dt", {
										className: "type-meta flex items-center gap-1.5 text-muted",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Coins, {
											className: "size-3.5 text-gold",
											"aria-hidden": true
										}), "60% Pool"]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("dd", {
										className: "font-display mt-1 text-lg font-bold tabular-nums text-gold",
										children: [formatPi(s.pool), " π"]
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-xl bg-surface-2/80 p-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
										className: "type-meta text-muted",
										children: "Per holder"
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("dd", {
										className: "font-display mt-1 text-lg font-bold tabular-nums text-fg",
										children: [formatPi(s.poolShare), " π"]
									})]
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "tabular-nums",
								children: [
									"Modeled revenue: ",
									formatPi(s.revenue),
									" π"
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "tabular-nums",
								children: [compact(t.shares), " shares"]
							})]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(TrackCopyPanel, { track: t }),
				upNext.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					"aria-label": "Up next",
					className: "space-y-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
						className: "text-sm font-semibold text-muted",
						children: "Up next"
					}), upNext.map((n) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: () => p.play(n, p.queue),
						className: "glass flex w-full items-center gap-3 rounded-2xl p-2 text-left",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "size-11 shrink-0 overflow-hidden rounded-lg",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(CoverArt, { track: n })
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "truncate text-sm font-medium",
								children: n.title
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "truncate text-xs text-muted",
								children: n.artist
							})]
						})]
					}, n.id))]
				})
			]
		})
	});
}
function Equalizer() {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
		"aria-hidden": true,
		className: "flex h-3.5 items-end gap-[2.5px]",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "eq-bar h-full w-[2.5px] rounded-full bg-gradient-to-t from-gold via-cyan to-cyan will-change-transform" }),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "eq-bar h-full w-[2.5px] rounded-full bg-gradient-to-t from-cyan via-violet to-violet will-change-transform" }),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "eq-bar h-full w-[2.5px] rounded-full bg-gradient-to-t from-gold/80 via-cyan to-cyan will-change-transform" })
		]
	});
}
function CommunityScore({ approval, label }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx(PeekRating, {
		value: Math.round(Math.min(1, Math.max(0, approval)) * 5),
		readOnly: true,
		showTip: false,
		shape: "bolt",
		size: 15,
		lift: 1,
		activeColor: "#f0c14a",
		idleColor: "#3a3458",
		ariaLabel: label
	});
}
function FeaturedHoloCard({ queue }) {
	const { stats } = useHype();
	const player = usePlayer();
	const active = player.displayTrack;
	if (!active) return null;
	const s = stats(active);
	const isPlaying = player.track?.id === active.id && player.playing;
	const hasVideo = Boolean(parseYouTubeId(active.youtubeUrl));
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		"aria-label": "Featured player",
		className: "glass mx-auto w-full max-w-[360px] space-y-2.5 rounded-[18px] p-2.5 sm:max-w-[520px] sm:space-y-3.5 sm:rounded-card sm:p-3.5 lg:max-w-[620px]",
		children: [
			hasVideo ? /* @__PURE__ */ import_jsx_runtime.jsx(HoloCard, {
				overlay: true,
				preset: "rainbow",
				width: "100%",
				aspectRatio: 16 / 9,
				radius: 14,
				tiltMax: 3.5,
				hoverScale: 1,
				foilColor: "#d9ecff",
				glare: .32,
				edgeSparkle: .9,
				frame: 2,
				alt: `${active.title} holographic video player`,
				className: "mx-auto w-full",
				children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					ref: player.setCardSlot,
					className: "size-full overflow-hidden rounded-[14px] bg-surface"
				})
			}) : /* @__PURE__ */ import_jsx_runtime.jsx(HoloCard, {
				image: active.art,
				preset: "cosmos",
				width: "100%",
				aspectRatio: 16 / 9,
				radius: 14,
				tiltMax: 6,
				hoverScale: 1.01,
				foilColor: "#e2e6ec",
				glare: .45,
				edgeSparkle: .85,
				frame: 2.5,
				alt: `${active.title} holographic cover`,
				className: "mx-auto w-full",
				children: !active.art && /* @__PURE__ */ import_jsx_runtime.jsx(CoverArt, { track: active })
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-start justify-between gap-2.5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "min-w-0 flex-1 space-y-0.5 sm:space-y-1",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "type-meta flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-muted sm:text-xs",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: active.kind }),
								s.minted && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									"aria-hidden": "true",
									children: "·"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "font-semibold text-gold",
									children: "NFT edition"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "inline-flex items-center gap-1 font-semibold tabular-nums text-cyan",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Headphones, {
											className: "size-3",
											"aria-hidden": true
										}),
										compact(s.listens),
										" views"
									]
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-1.5 sm:gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "font-display truncate text-base font-extrabold leading-tight text-fg sm:text-xl",
								children: active.title
							}), isPlaying && /* @__PURE__ */ import_jsx_runtime.jsx(Equalizer, {})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center gap-x-2 gap-y-0.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "type-meta text-[11px] text-muted sm:text-xs",
								children: active.artist
							}), /* @__PURE__ */ import_jsx_runtime.jsx(CommunityScore, {
								approval: s.approval,
								label: `${active.title} community score`
							})]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsx(StrandsPlayButton, {
					playing: isPlaying,
					onClick: () => player.track?.id === active.id ? player.toggle() : player.play(active, queue),
					"aria-label": isPlaying ? `Stop ${active.title}` : `Play ${active.title}`
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(TrackCopyPanel, {
				track: active,
				compactMode: true
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
				type: "button",
				onClick: () => player.open(active, queue),
				className: "flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-cyan/45 bg-surface-2/90 text-[13px] font-bold text-fg transition-all duration-150 hover:border-cyan hover:text-cyan active:scale-[0.98] sm:h-11 sm:text-sm",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(ChartColumn, {
						className: "size-4 text-gold",
						"aria-hidden": true
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Statistics" }),
					/* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, {
						className: "size-4 text-cyan",
						"aria-hidden": true
					})
				]
			})
		]
	});
}
function TrackRow({ track, queue, rank }) {
	const { stats } = useHype();
	const player = usePlayer();
	const active = player.displayTrack?.id === track.id;
	const isPlaying = player.track?.id === track.id && player.playing;
	const s = stats(track);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: cn("glass flex items-center gap-3 rounded-2xl p-2.5", active && "border-cyan/50"),
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: cn("w-5 text-center text-sm font-semibold tabular-nums", rank === 1 ? "text-gold" : "text-muted"),
				children: rank
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
				type: "button",
				onClick: () => {
					player.play(track, queue);
					window.scrollTo({
						top: 0,
						behavior: "smooth"
					});
				},
				className: "flex min-w-0 flex-1 items-center gap-3 text-left",
				"aria-label": `Load ${track.title} in HoloCard player`,
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "size-14 shrink-0 overflow-hidden rounded-xl",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(CoverArt, { track })
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: cn("truncate text-sm font-semibold", active && "text-cyan"),
								children: track.title
							}), isPlaying && /* @__PURE__ */ import_jsx_runtime.jsx(Equalizer, {})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "type-meta truncate text-muted",
							children: track.artist
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "type-meta mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-muted",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: track.kind }),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(CommunityScore, {
									approval: s.approval,
									label: `${track.title} community score`
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									"aria-hidden": "true",
									children: "·"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "inline-flex items-center gap-1 tabular-nums",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Headphones, {
										className: "size-3",
										"aria-hidden": true
									}), compact(s.listens)]
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("button", {
				type: "button",
				onClick: () => player.open(track, queue),
				"aria-label": `Statistics for ${track.title}`,
				className: "flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-surface-2/80 text-muted transition-colors hover:border-cyan/50 hover:text-cyan",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(ChartColumn, { className: "size-4" })
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(StrandsPlayButton, {
				playing: isPlaying,
				onClick: () => player.track?.id === track.id ? player.toggle() : player.play(track, queue),
				"aria-label": isPlaying ? `Stop ${track.title}` : `Play ${track.title}`
			})
		]
	});
}
function VoteCard({ track }) {
	const { stats, vote, profile, voteWeight } = useHype();
	const player = usePlayer();
	const s = stats(track);
	const mine = profile.votes[track.id];
	const close = !track.user && s.total + voteWeight >= 100 && (s.yes + voteWeight) / (s.total + voteWeight) >= .7;
	function cast(dir) {
		const res = vote(track.id, dir);
		if (!res) return;
		if (!res.minted) toast(dir === "up" ? "Vote counted." : "Pass recorded.");
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
		className: "glass space-y-3 rounded-2xl p-3",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: () => player.play(track, [track], true),
					"aria-label": `Preview ${track.title}`,
					className: "relative size-16 shrink-0 overflow-hidden rounded-xl",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(CoverArt, { track })
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "truncate font-semibold",
							children: track.title
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "truncate text-xs text-muted",
							children: track.artist
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 line-clamp-2 text-xs text-muted",
							children: track.description
						})
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(ApprovalBar, { stats: s }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
					className: "text-xs text-muted",
					children: "Community"
				}), /* @__PURE__ */ import_jsx_runtime.jsx(CommunityScore, {
					approval: s.approval,
					label: `${track.title} community score`
				})]
			}),
			track.user ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs text-muted",
				children: "Your submission. Pioneers vote; you can’t vote on your own track."
			}) : mine ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
				className: "text-xs font-medium text-cyan",
				children: [
					"You voted ",
					mine.dir === "up" ? "to mint" : "to pass",
					" · weight ",
					mine.w
				]
			}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: () => cast("up"),
					className: "flex h-11 items-center justify-center gap-2 rounded-xl bg-cyan font-semibold text-cyan-ink transition-transform duration-150 active:scale-[0.96]",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(ThumbsUp, { className: "size-4" }),
						" Hype +",
						voteWeight
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: () => cast("down"),
					className: "flex h-11 items-center justify-center gap-2 rounded-xl bg-surface-2 font-medium transition-transform duration-150 active:scale-[0.96]",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(ThumbsDown, { className: "size-4" }), " Pass"]
				})]
			}),
			close && !mine && !track.user && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs text-gold",
				children: "A yes from you crosses quorum and the 70% line."
			})
		]
	});
}
function ChartsView({ pane, onPane }) {
	const { minted, voting, pioneer, voteWeight } = useHype();
	const { setFeaturedTrack } = usePlayer();
	import_react.useEffect(() => {
		const hero = minted.find((t) => parseYouTubeId(t.youtubeUrl)) ?? minted[0] ?? null;
		setFeaturedTrack(hero, minted);
	}, [minted, setFeaturedTrack]);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-3.5 sm:space-y-5",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("section", {
				className: "relative overflow-hidden rounded-card border border-white/10 bg-bg/25",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-1 py-1.5 pr-3 sm:grid-cols-[11rem_minmax(0,1fr)] sm:py-3 sm:pr-5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "h-24 sm:h-40",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(ElectricMark, {})
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "relative min-w-0 space-y-1.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h1", {
								className: "type-display relative inline-flex items-baseline pb-1",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "hype-wordmark-text",
										children: "Hype"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "hype-four-gold mx-0.5 font-extrabold",
										children: "4"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "hype-wordmark-text",
										children: "Pi"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										"aria-hidden": "true",
										className: "hype-wordmark-underline"
									})
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "type-meta hidden items-center gap-2 text-muted sm:flex",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "font-semibold text-gold",
									children: ["@", pioneer.username]
								})
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-display max-w-md bg-gradient-to-r from-cyan via-fg to-gold-soft bg-clip-text text-sm leading-snug font-semibold tracking-[0.015em] text-transparent sm:text-[0.95rem]",
							children: "Stream YouTube drops. Vote with Pi weight. Mint the next edition."
						})]
					})]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(FeaturedHoloCard, { queue: minted }),
			/* @__PURE__ */ import_jsx_runtime.jsx("dl", {
				className: "grid grid-cols-3 gap-2 text-center",
				children: [
					["70%", "to mint"],
					["60%", "to holders"],
					[`+${voteWeight}`, "your weight"]
				].map(([k, v], idx) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "glass rounded-2xl px-2 py-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("dt", {
						className: cn("font-display text-xl font-bold tabular-nums", idx === 1 ? "text-gold" : "text-cyan"),
						children: k
					}), /* @__PURE__ */ import_jsx_runtime.jsx("dd", {
						className: "type-meta text-muted",
						children: v
					})]
				}, v))
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				role: "tablist",
				"aria-label": "Library",
				className: "grid grid-cols-2 gap-2.5 rounded-2xl border border-white/8 bg-bg/55 p-1.5 backdrop-blur-md",
				children: [["charts", "Charts"], ["vote", `Vote · ${voting.length}`]].map(([id, label]) => {
					const active = pane === id;
					return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						role: "tab",
						"aria-selected": active,
						onClick: () => onPane(id),
						className: cn("relative flex h-12 items-center justify-center gap-2 overflow-hidden rounded-xl border text-sm font-bold tracking-wide transition-all duration-150 ease-out active:translate-y-[2px]", active ? "border-cyan/65 bg-gradient-to-b from-cyan/24 via-surface-2 to-violet/22 text-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_3px_0_rgba(6,44,42,0.92),0_0_20px_rgba(62,240,224,0.26)] active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.45),0_1px_0_rgba(6,44,42,0.9)]" : "border-white/14 bg-gradient-to-b from-surface-2/85 to-surface/95 text-muted shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_3px_0_rgba(0,0,0,0.5),0_6px_14px_rgba(0,0,0,0.28)] hover:-translate-y-px hover:border-cyan/40 hover:text-fg hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_0_rgba(0,0,0,0.52),0_0_14px_rgba(62,240,224,0.16)] active:shadow-[inset_0_2px_5px_rgba(0,0,0,0.5),0_1px_0_rgba(0,0,0,0.45)]"),
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								"aria-hidden": "true",
								className: cn("size-1.5 rounded-full transition-all duration-150", active ? "bg-cyan shadow-[0_0_8px_rgba(62,240,224,0.95)]" : "bg-white/25")
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: label }),
							active && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								"aria-hidden": "true",
								className: "pointer-events-none absolute inset-x-4 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-cyan to-transparent"
							})
						]
					}, id);
				})
			}),
			pane === "charts" ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "space-y-3",
				children: minted.map((t, i) => /* @__PURE__ */ import_jsx_runtime.jsx(TrackRow, {
					track: t,
					queue: minted,
					rank: i + 1
				}, t.id))
			}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-muted",
					children: "A track mints when yes-weight is at least 70% and total weight reaches 100. Weight starts at 5 and grows by 3 for every edition you hold."
				}), voting.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "glass rounded-2xl p-6 text-sm text-muted",
					children: "The ring is clear. Drop a track to open a new vote."
				}) : voting.map((t) => /* @__PURE__ */ import_jsx_runtime.jsx(VoteCard, { track: t }, t.id))]
			})
		]
	});
}
/**
* Animated fluid mesh-gradient button styled in Hype4Pi's cyan, violet, and gold palette.
*/
function MeshFlowButton({ children, className, type = "button", ...props }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
		type,
		className: cn("mesh-flow-btn group relative inline-flex h-11 w-full items-center justify-center overflow-hidden rounded-xl px-5 text-sm font-bold tracking-[0.01em] text-fg shadow-[0_0_24px_rgba(62,240,224,0.18)] ring-1 ring-white/20 transition-transform duration-150 ease-out hover:shadow-[0_0_32px_rgba(176,107,255,0.34)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-55", className),
		...props,
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				"aria-hidden": true,
				className: "mesh-flow-bg pointer-events-none absolute inset-0"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				"aria-hidden": true,
				className: "pointer-events-none absolute inset-0 bg-bg/20 transition-colors duration-200 group-hover:bg-bg/10"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				"aria-hidden": true,
				className: "pointer-events-none absolute inset-px rounded-[11px] bg-gradient-to-b from-white/22 via-transparent to-black/25 opacity-80"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "relative z-10 inline-flex items-center justify-center gap-2 drop-shadow-[0_1px_8px_rgba(7,6,13,0.7)]",
				children
			})
		]
	});
}
function CouncilView() {
	const { tracks, removedTracks, voting, minted, stats, forceMint, removeTrack, restoreTrack, allocateReward, profile } = useHype();
	const [tab, setTab] = import_react.useState("votes");
	const [trackId, setTrackId] = import_react.useState("");
	const [amount, setAmount] = import_react.useState("");
	const [note, setNote] = import_react.useState("");
	const [pendingRemove, setPendingRemove] = import_react.useState(null);
	const poolTotal = minted.reduce((sum, t) => sum + stats(t).pool, 0);
	const doomed = tracks.find((t) => t.id === pendingRemove);
	function reward(e) {
		e.preventDefault();
		const value = Number(amount);
		const target = trackId || minted[0]?.id;
		if (!target || !Number.isFinite(value) || value <= 0 || value > 1e5) {
			toast.error("Pick a minted track and an amount from 1 to 100,000.");
			return;
		}
		allocateReward(target, value, note.trim().slice(0, 80));
		toast.success(`Allocated ${value} HYPE4PI`);
		setAmount("");
		setNote("");
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs(PageEnter, {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("header", { children: [/* @__PURE__ */ import_jsx_runtime.jsx(GlitchTitle, { text: "Council" }), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "mt-1 text-sm text-muted",
				children: "Demo seat for this browser. On mainnet, mint overrides and pool sends need 3 of 5 signatures. Changes stay on this device."
			})] }),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid grid-cols-4 rounded-2xl bg-surface p-1 text-xs font-semibold",
				children: [
					["votes", "Votes"],
					["revenue", "Pools"],
					["rewards", "Rewards"],
					["moderate", "Mod"]
				].map(([id, label]) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: () => setTab(id),
					className: `h-11 rounded-xl ${tab === id ? "bg-surface-2" : "text-muted"}`,
					children: label
				}, id))
			}),
			tab === "votes" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-3",
				children: [voting.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-muted",
					children: "No open votes."
				}), voting.map((t) => /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
					className: "glass space-y-3 rounded-2xl p-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "size-11 shrink-0 overflow-hidden rounded-lg",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(CoverArt, { track: t })
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "min-w-0 flex-1 truncate font-semibold",
								children: t.title
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(ApprovalBar, { stats: stats(t) }),
						/* @__PURE__ */ import_jsx_runtime.jsx(MeshFlowButton, {
							onClick: () => {
								forceMint(t.id);
								toast.success(`“${t.title}” minted by council`);
							},
							children: "Mint now"
						})
					]
				}, t.id))]
			}),
			tab === "revenue" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "glass rounded-2xl p-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs text-muted",
						children: [
							"Holder pools (",
							60,
							"% of modeled revenue)"
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "font-display text-3xl font-bold text-gold tabular-nums",
						children: [formatPi(poolTotal), " π"]
					})]
				}), minted.map((t) => {
					const s = stats(t);
					return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "glass flex items-center gap-3 rounded-2xl p-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "size-11 shrink-0 overflow-hidden rounded-lg",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(CoverArt, { track: t })
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "truncate text-sm font-semibold",
									children: t.title
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-xs text-muted tabular-nums",
									children: [formatPi(s.revenue), " π gross"]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-sm font-bold text-gold tabular-nums",
								children: [formatPi(s.pool), " π"]
							})
						]
					}, t.id);
				})]
			}),
			tab === "rewards" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					onSubmit: reward,
					className: "glass space-y-3 rounded-2xl p-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block space-y-2 text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Track" }), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
								value: trackId || minted[0]?.id || "",
								onChange: (e) => setTrackId(e.target.value),
								className: "h-12 w-full rounded-xl border border-line bg-surface-2 px-3",
								children: minted.map((t) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: t.id,
									children: t.title
								}, t.id))
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block space-y-2 text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "HYPE4PI amount" }), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								value: amount,
								inputMode: "decimal",
								onChange: (e) => setAmount(e.target.value),
								placeholder: "250",
								className: "h-12 w-full rounded-xl border border-line bg-surface-2 px-3"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "block space-y-2 text-sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Note" }), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								value: note,
								maxLength: 80,
								onChange: (e) => setNote(e.target.value),
								placeholder: "Weekly top track",
								className: "h-12 w-full rounded-xl border border-line bg-surface-2 px-3"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							className: "h-11 w-full rounded-xl bg-cyan font-semibold text-cyan-ink",
							children: "Allocate reward"
						})
					]
				}), profile.rewards.map((r) => {
					const t = tracks.find((x) => x.id === r.trackId);
					return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "glass flex items-center justify-between rounded-2xl p-3 text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "min-w-0 truncate",
							children: [
								t?.title ?? "Track",
								" ",
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-xs text-muted",
									children: r.note
								})
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "font-semibold text-gold tabular-nums",
							children: ["+", r.amount]
						})]
					}, r.id);
				})]
			}),
			tab === "moderate" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-3",
				children: [
					tracks.map((t) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "glass flex items-center gap-3 rounded-2xl p-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "size-11 shrink-0 overflow-hidden rounded-lg",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(CoverArt, { track: t })
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "truncate text-sm font-semibold",
									children: t.title
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "truncate text-xs text-muted",
									children: t.artist
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => setPendingRemove(t.id),
								className: "h-10 rounded-lg bg-danger px-3 text-xs font-semibold text-fg",
								children: "Remove"
							})
						]
					}, t.id)),
					removedTracks.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "pt-2 text-sm font-semibold text-muted",
						children: "Removed"
					}),
					removedTracks.map((t) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "glass flex items-center gap-3 rounded-2xl p-3 opacity-70",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "size-11 shrink-0 overflow-hidden rounded-lg",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(CoverArt, { track: t })
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "min-w-0 flex-1 truncate text-sm",
								children: t.title
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => restoreTrack(t.id),
								className: "h-10 rounded-lg bg-surface-2 px-3 text-xs font-semibold",
								children: "Restore"
							})
						]
					}, t.id))
				]
			}),
			doomed && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "fixed inset-0 z-50 flex items-end justify-center bg-bg/70 p-4 sm:items-center",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "remove-title",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "glass w-full max-w-sm space-y-4 rounded-card p-5",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
							id: "remove-title",
							className: "font-display text-xl font-bold",
							children: [
								"Remove “",
								doomed.title,
								"”?"
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm text-muted",
							children: "It leaves the charts, the ring and the player. You can restore it here."
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => setPendingRemove(null),
								className: "h-11 rounded-xl bg-surface-2 font-semibold",
								children: "Cancel"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => {
									removeTrack(doomed.id);
									setPendingRemove(null);
								},
								className: "h-11 rounded-xl bg-danger font-semibold text-fg",
								children: "Remove"
							})]
						})
					]
				})
			})
		]
	});
}
/** The watch page's first "videoDetails" is often a renderer shell. Keep the one that actually describes the video. */
/** Innertube "next" puts the description in attributedDescription.content, which survives the bot wall. */
var lookupYoutube = createServerFn({ method: "POST" }).validator((input) => {
	const id = parseYouTubeId(input?.url);
	if (!id) throw new Error("That isn’t a YouTube link.");
	return { id };
}).handler(createSsrRpc("a9982220ec79e9411aea0f176499502d9bbd1431712e77054090ea31a4b3eae3"));
function DropView({ onVote }) {
	const { addUpload, uploads, stats } = useHype();
	const [youtube, setYoutube] = import_react.useState("");
	const [error, setError] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	async function submit(e) {
		e.preventDefault();
		if (!parseYouTubeId(youtube)) {
			setError("Paste a YouTube link. That video is the only stream.");
			return;
		}
		setError("");
		setBusy(true);
		try {
			const meta = await lookupYoutube({ data: { url: youtube.trim() } });
			if (!addUpload({
				title: meta.title.slice(0, 80),
				artist: meta.artist.slice(0, 80),
				description: meta.description,
				lyrics: meta.lyrics,
				kind: /\bAI\b/i.test(meta.title) ? "AI" : "Human",
				youtubeUrl: `https://www.youtube.com/watch?v=${meta.id}`,
				art: meta.art,
				duration: meta.duration
			})) {
				toast.error("Library is full. Remove a submission first.");
				return;
			}
			toast.success("In the ring. Description and lyrics came from the video.");
			setYoutube("");
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not read that video.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs(PageEnter, {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("header", { children: [/* @__PURE__ */ import_jsx_runtime.jsx(GlitchTitle, {
				text: "Drop",
				size: "2.4rem"
			}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "mt-1 max-w-prose text-sm text-muted",
				children: "The YouTube link is the only thing you submit. The video is the stream. Its description and lyric sheet are read straight from the video page."
			})] }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: (e) => void submit(e),
				className: "glass space-y-4 rounded-card p-4",
				noValidate: true,
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "block space-y-2 text-sm",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "font-medium",
							children: "YouTube link"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							value: youtube,
							onChange: (e) => setYoutube(e.target.value),
							placeholder: "https://www.youtube.com/watch?v=…",
							inputMode: "url",
							"aria-invalid": !!error,
							className: "h-12 w-full rounded-xl border border-line bg-surface-2 px-3"
						}),
						error && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-xs text-danger",
							children: error
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "submit",
					disabled: busy,
					className: "h-12 w-full rounded-xl bg-cyan text-base font-bold text-cyan-ink glow-cyan transition-transform duration-150 active:scale-[0.96] disabled:opacity-60",
					children: busy ? "Reading the video…" : "Submit to the ring"
				})]
			}),
			uploads.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				"aria-label": "Your submissions",
				className: "space-y-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-xl font-bold",
						children: "Your submissions"
					}),
					uploads.map((t) => /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
						className: "glass flex items-center gap-3 rounded-2xl p-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "size-14 shrink-0 overflow-hidden rounded-xl",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(CoverArt, { track: t })
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "min-w-0 flex-1 space-y-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "truncate font-semibold",
								children: t.title
							}), stats(t).minted ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs font-medium text-gold",
								children: "Minted edition"
							}) : /* @__PURE__ */ import_jsx_runtime.jsx(ApprovalBar, { stats: stats(t) })]
						})]
					}, t.id)),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: onVote,
						className: "h-11 w-full rounded-xl bg-surface-2 text-sm font-semibold",
						children: "See the vote ring"
					})
				]
			})
		]
	});
}
function VaultView({ onVote }) {
	const { owned, stats, pioneer, piAccessToken, recordIntent } = useHype();
	const player = usePlayer();
	const totalShare = owned.reduce((sum, t) => sum + stats(t).poolShare, 0);
	async function cosign(title, id) {
		const intent = buildPaymentIntent(title, id, PI_DEFAULTS.defaultCosignAmount);
		if (pioneer.mode !== "pi" || !piAccessToken) {
			recordIntent(`Sandbox co-sign · ${intent.amount} π`, `${intent.memo}. In Pi Browser this triggers Pi.createPayment using the default U2A flow.`);
			toast.success("Co-sign recorded in your ledger. No chain payment in sandbox.");
			return;
		}
		try {
			if (!(await getPiServerStatus()).apiConfigured) {
				recordIntent("U2A payment prepared, awaiting PI_NETWORK_API_KEY", `Set PI_NETWORK_API_KEY on the server to enable POST /v2/payments/:id/approve & /complete (${intent.amount} π).`);
				toast("Add PI_NETWORK_API_KEY in server environment variables before firing live Pi payments.");
				return;
			}
			await submitPiPayment(intent, piAccessToken, (event) => {
				if (event.phase === "completed") {
					recordIntent(`Co-signed ${intent.amount} π`, `${intent.memo} · tx ${event.txid.slice(0, 12)}…`);
					toast.success("Pi payment completed and recorded.");
				} else if (event.phase === "cancelled") toast("Payment cancelled.");
				else if (event.phase === "error") toast.error(event.message);
			});
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not start Pi payment.");
		}
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs(PageEnter, {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
				className: "min-w-0",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(GlitchTitle, { text: "Vault" }), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-sm text-muted",
					children: [
						"Editions you hold forever. ",
						POOL_SHARE * 100,
						"% of modeled YouTube and Spotify revenue sits in a 3-of-5 pool and splits across holders."
					]
				})]
			}),
			owned.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "glass flex items-center gap-3 rounded-2xl p-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Vault, {
					className: "size-8 text-gold",
					"aria-hidden": true
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs text-muted",
					children: "Your standing in the pools"
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "font-display text-3xl font-bold tabular-nums",
					children: [
						formatPi(totalShare),
						" ",
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-gold",
							children: "π"
						})
					]
				})] })]
			}),
			owned.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "glass space-y-3 rounded-card p-6 text-center",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-display text-xl font-bold",
						children: "No editions yet"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-muted",
						children: "Hype a track that crosses 70%. “Hype for Pi” is one yes away."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: onVote,
						className: "h-11 rounded-full bg-cyan px-5 font-semibold text-cyan-ink",
						children: "Open the vote ring"
					})
				]
			}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid grid-cols-2 gap-3",
				children: owned.map((t) => {
					const s = stats(t);
					return /* @__PURE__ */ import_jsx_runtime.jsxs("article", {
						className: "glass rise overflow-hidden rounded-card",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "relative aspect-square",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(CoverArt, { track: t }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-gold px-2 py-1 text-xs font-bold text-cyan-ink",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Lock, { className: "size-3" }), " Owned"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(StrandsPlayButton, {
									playing: player.track?.id === t.id && player.playing,
									onClick: () => player.track?.id === t.id ? player.toggle() : player.play(t, owned, true),
									"aria-label": player.track?.id === t.id && player.playing ? `Stop ${t.title}` : `Play ${t.title}`,
									className: "absolute right-2 bottom-2"
								})
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1 p-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "truncate font-semibold",
									children: t.title
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-xs text-muted",
									children: [
										"Permanent share · ",
										s.holders,
										" ",
										s.holders === 1 ? "holder" : "holders"
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex justify-between border-t border-line pt-2 text-xs",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-muted",
										children: "Pool 60%"
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "font-semibold text-gold tabular-nums",
										children: [formatPi(s.pool), " π"]
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex justify-between text-xs",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-muted",
										children: "Your cut"
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "font-semibold tabular-nums",
										children: [formatPi(s.poolShare), " π"]
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: () => cosign(t.title, t.id),
									className: "mt-2 h-10 w-full rounded-xl bg-surface-2 text-xs font-semibold",
									children: "Co-sign 1 π into the pool"
								})
							]
						})]
					}, t.id);
				})
			})
		]
	});
}
var TABS = [
	{
		id: "charts",
		label: "Charts",
		icon: Flame
	},
	{
		id: "vault",
		label: "Vault",
		icon: Disc3
	},
	{
		id: "drop",
		label: "Drop",
		icon: Plus
	},
	{
		id: "chain",
		label: "Chain",
		icon: Landmark
	},
	{
		id: "council",
		label: "Council",
		icon: ShieldCheck
	}
];
function Ceremony() {
	const { ceremony, dismissCeremony, stats } = useHype();
	if (!ceremony) return null;
	const s = stats(ceremony);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "fixed inset-0 z-[60] flex items-end justify-center bg-bg/75 p-4 sm:items-center",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "mint-title",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "glass w-full max-w-sm space-y-4 rounded-card p-5",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "mx-auto size-28 overflow-hidden rounded-2xl",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(CoverArt, { track: ceremony })
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "text-center",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "type-meta font-semibold text-gold",
							children: "Edition minted"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							id: "mint-title",
							className: "type-heading text-2xl",
							children: ceremony.title
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "type-body mt-1 text-sm text-muted",
							children: [
								"70% and quorum cleared. ",
								s.pool > 0 ? "The holder pool is open." : "The holder pool starts with the next listen.",
								" A yes that closed the vote keeps a permanent share."
							]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: dismissCeremony,
					className: "h-11 w-full rounded-xl bg-cyan font-semibold text-cyan-ink",
					children: "Hold it in the vault"
				})
			]
		})
	});
}
function NavButton({ id, label, icon: Icon, active, onChange, center }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs(SpecularButton, {
		active,
		onClick: () => onChange(id),
		"aria-current": active ? "page" : void 0,
		className: "min-w-14 flex-1",
		children: [center ? /* @__PURE__ */ import_jsx_runtime.jsx("span", {
			className: cn("flex size-7 items-center justify-center rounded-full", active ? "bg-cyan text-cyan-ink shadow-[0_0_12px_rgba(62,240,224,0.45)]" : "bg-surface-2 text-fg"),
			children: /* @__PURE__ */ import_jsx_runtime.jsx(Icon, {
				className: "size-4",
				strokeWidth: 2.5
			})
		}) : /* @__PURE__ */ import_jsx_runtime.jsx(Icon, { className: "size-[18px]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: label })]
	});
}
function Shell() {
	const [tab, setTab] = import_react.useState("charts");
	const [pane, setPane] = import_react.useState("charts");
	const { pioneer } = useHype();
	function openVote() {
		setTab("charts");
		setPane("vote");
	}
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(CosmosField, {}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "relative z-10 mx-auto grid min-h-dvh w-full max-w-6xl lg:grid-cols-[15rem_minmax(0,1fr)]",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("aside", {
				className: "sticky top-0 hidden h-dvh flex-col gap-6 border-r border-line px-4 py-6 lg:flex",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("img", {
							src: "/pi-mark.svg",
							alt: "",
							className: "size-11 drop-shadow-[0_0_12px_rgba(62,240,224,0.55)]"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "font-display text-xl font-extrabold tracking-tight",
							children: [
								"Hype",
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "glow-gold text-gold",
									children: "4"
								}),
								"Pi"
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "type-meta text-muted",
							children: ["@", pioneer.username]
						})] })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("nav", {
						"aria-label": "Main",
						className: "flex flex-col gap-1",
						children: TABS.map((item) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => setTab(item.id),
							"aria-current": tab === item.id ? "page" : void 0,
							className: cn("flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold", tab === item.id ? "bg-surface-2 text-cyan" : "text-muted"),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(item.icon, { className: "size-4" }), item.label]
						}, item.id))
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "mt-auto text-xs text-muted",
						children: [pioneer.mode === "pi" ? "Pi session" : "Sandbox session", " · weight grows with every edition you hold."]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
						to: "/terms",
						className: "text-xs font-medium text-muted underline-offset-2 hover:text-cyan hover:underline",
						children: "Terms"
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex min-h-dvh min-w-0 flex-col",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("main", {
					className: "flex-1 px-4 pt-5 pb-28 lg:px-8 lg:pb-24",
					children: [
						tab === "charts" && /* @__PURE__ */ import_jsx_runtime.jsx(ChartsView, {
							pane,
							onPane: setPane
						}),
						tab === "vault" && /* @__PURE__ */ import_jsx_runtime.jsx(VaultView, { onVote: openVote }),
						tab === "drop" && /* @__PURE__ */ import_jsx_runtime.jsx(DropView, { onVote: openVote }),
						tab === "chain" && /* @__PURE__ */ import_jsx_runtime.jsx(ChainView, {}),
						tab === "council" && /* @__PURE__ */ import_jsx_runtime.jsx(CouncilView, {}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-8 text-center text-xs text-muted lg:text-left",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/terms",
								className: "underline-offset-2 hover:text-cyan hover:underline",
								children: "Terms and conditions"
							})
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-6xl lg:pl-[15rem]",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(MiniPlayer, {}), /* @__PURE__ */ import_jsx_runtime.jsx("nav", {
						"aria-label": "Main",
						className: "glass rounded-t-3xl border-b-0 lg:hidden",
						children: /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
							className: "grid grid-cols-5 items-stretch gap-1.5 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]",
							children: TABS.map((item) => /* @__PURE__ */ import_jsx_runtime.jsx("li", {
								className: "flex",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(NavButton, {
									...item,
									active: tab === item.id,
									onChange: setTab,
									center: item.id === "drop"
								})
							}, item.id))
						})
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(PersistentVideoLayer, {}),
			/* @__PURE__ */ import_jsx_runtime.jsx(FullPlayer, {}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Ceremony, {}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Toaster, {
				theme: "dark",
				position: "top-center"
			})
		]
	})] });
}
function AppShell() {
	return /* @__PURE__ */ import_jsx_runtime.jsx(HypeProvider, { children: /* @__PURE__ */ import_jsx_runtime.jsx(PlayerProvider, { children: /* @__PURE__ */ import_jsx_runtime.jsx(Shell, {}) }) });
}
function Home() {
	return /* @__PURE__ */ import_jsx_runtime.jsx(AppShell, {});
}
export { Home as component };
