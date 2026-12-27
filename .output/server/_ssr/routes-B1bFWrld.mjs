import { o as __toESM } from "../_runtime.mjs";
import { n as require_react, t as HugeiconsIcon } from "../_libs/hugeicons__react+react.mjs";
import { p as require_jsx_runtime, s as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as Flame, a as ThumbsUp, b as ChevronDown, c as SkipForward, d as Share2, f as Plus, g as Headphones, h as Landmark, l as SkipBack, m as Lock, n as Volume2, o as ThumbsDown, p as Play, r as Vault, s as Square, t as VolumeX, u as ShieldCheck, v as Disc3, y as Copy } from "../_libs/lucide-react.mjs";
import { a as string, i as object, r as number, t as _enum } from "../_libs/zod.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { a as StrandOrb, i as PageEnter, n as ElectricMark, o as Strands, r as GlitchTitle, s as cn, t as CosmosField } from "./motion-39B2BVvr.mjs";
import { a as POOL_SHARE, c as SEED_TRACKS, d as formatPi, f as formatTime, i as PLATFORM_SHARE, l as SIGNERS, n as COUNCIL_SHARE, o as RATES, p as parseYouTubeId, r as EMPTY_PROFILE, s as REVENUE_PER_STREAM, t as ARTIST_SHARE, u as compact } from "./hype-data-4bXq9__4.mjs";
import { n as PI_DEFAULTS, r as PI_ENV_TABLE, t as PI_DB_TABLES } from "./pi-config-zwLdjjxG.mjs";
import { n as createServerFn, r as TSS_SERVER_FUNCTION, t as getServerFnById } from "./ssr.mjs";
import { n as FavouriteIcon, r as FlashIcon, t as StarIcon } from "../_libs/hugeicons__core-free-icons.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-B1bFWrld.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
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
/**
* Exchanges a Pi accessToken with App Studio backend (never calls Pi /v2/me directly).
* Only the returned uid and username may be trusted as the caller's identity.
*/
/** Public, non-secret status endpoint describing server readiness for Pi App Studio. */
var getPiServerStatus = createServerFn({ method: "GET" }).handler(createSsrRpc("8483e7aab4ea02e70cda55c6ca712585094a7b9086a6fb7e64713bb32ab83eb6"));
var verifySessionSchema = object({ accessToken: string().min(10).max(4096) });
/** Exchanges the Pi accessToken with App Studio backend and stores only the verified uid and username. */
var verifyPiSession = createServerFn({ method: "POST" }).validator((input) => verifySessionSchema.parse(input)).handler(createSsrRpc("23f313a9ac6c69d5007ed55651c3c0e11ebedf5bfb13864bf3eb8627c36711dd"));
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
var approvePiPayment = createServerFn({ method: "POST" }).validator((input) => approvePaymentSchema.parse(input)).handler(createSsrRpc("ae46df49404c14d843363de5516f9305076eb89646915480f3d90f0be2773fcd"));
var completePaymentSchema = object({
	accessToken: string().min(10).max(4096),
	paymentId: string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/),
	txid: string().min(8).max(128).regex(/^[A-Za-z0-9]+$/)
});
/** Step 3 of U2A payment: completes via POST /v2/payments/:id/complete and updates pool/ledger DB. */
var completePiPayment = createServerFn({ method: "POST" }).validator((input) => completePaymentSchema.parse(input)).handler(createSsrRpc("7a8433642b2a5359291ff2245282a3e6885b1c57df81eab595f571129436556d"));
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
* Authenticates the Pioneer using Pi.authenticate(["username"], onIncompletePaymentFound),
* ignores browser-supplied uid/username, and exchanges accessToken on the server via App Studio.
* Returns only the App Studio-verified identity plus in-memory tokens.
*/
async function authenticatePioneer(onIncompletePaymentFound) {
	const accessToken = (await (await ensurePiInit()).authenticate(["username"], onIncompletePaymentFound)).accessToken;
	const verified = await verifyPiSession({ data: { accessToken } });
	return {
		pioneer: {
			uid: verified.user.uid,
			username: verified.user.username,
			mode: "pi"
		},
		accessToken,
		sessionToken: verified.sessionToken
	};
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
						amount: intent.amount,
						memo: intent.memo,
						trackId: intent.metadata.trackId,
						purpose: intent.metadata.purpose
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
		if (session?.username) setPioneer(session);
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
		if (!ready) return;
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
			const { pioneer: next, accessToken, sessionToken } = await authenticatePioneer((payment) => setIncomplete(payment));
			setPioneer(next);
			setPiAccessToken(accessToken);
			setPiSessionToken(sessionToken);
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
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(StrandOrb, {}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(GlitchTitle, { text: "Chain" }), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-muted",
						children: "How a song becomes an edition, and where the π actually sits."
					})]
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
						children: pioneer.mode === "pi" ? `Signed in with Pi as @${pioneer.username}. Verified server-side via App Studio login exchange.` : `Sandbox pioneer. Inside Pi Browser, Connect calls Pi.init({ version: "2.0" }), Pi.authenticate(["username"]), and verifies the token via App Studio.`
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
function PlayerProvider({ children }) {
	const { registerPlay, registerView } = useHype();
	const [track, setTrack] = import_react.useState(null);
	const [queue, setQueue] = import_react.useState([]);
	const [playing, setPlaying] = import_react.useState(false);
	const [position, setPosition] = import_react.useState(0);
	const [duration, setDuration] = import_react.useState(0);
	const [volume, setVolumeState] = import_react.useState(.7);
	const [expanded, setExpanded] = import_react.useState(false);
	const hostRef = import_react.useRef(null);
	const nextRef = import_react.useRef(() => {});
	const ytId = parseYouTubeId(track?.youtubeUrl);
	const next = import_react.useCallback(() => {
		if (!track || queue.length === 0) return;
		const i = queue.findIndex((t) => t.id === track.id);
		const target = queue[(i + 1) % queue.length];
		setTrack(target);
		setPlaying(canStream(target));
		if (canStream(target)) registerPlay(target.id);
	}, [
		track,
		queue,
		registerPlay
	]);
	nextRef.current = next;
	const prev = import_react.useCallback(() => {
		if (!track || queue.length === 0) return;
		if (position > 4) {
			setPosition(0);
			postToVideo(hostRef.current, "seekTo", [0, true]);
			return;
		}
		const i = queue.findIndex((t) => t.id === track.id);
		const target = queue[(i - 1 + queue.length) % queue.length];
		setTrack(target);
		setPlaying(canStream(target));
		if (canStream(target)) registerPlay(target.id);
	}, [
		track,
		queue,
		position,
		registerPlay
	]);
	const play = import_react.useCallback((t, q, expand) => {
		setTrack(t);
		if (q) setQueue(q);
		else setQueue((cur) => cur.some((x) => x.id === t.id) ? cur : [t]);
		const stream = canStream(t);
		setPlaying(stream);
		if (stream) registerPlay(t.id);
		if (expand) {
			setExpanded(true);
			registerView();
		}
		if (!stream) toast("Streaming is the YouTube video. This track has no link.");
	}, [registerPlay, registerView]);
	const toggle = import_react.useCallback(() => setPlaying((p) => !p), []);
	const seek = import_react.useCallback((s) => {
		setPosition(s);
		postToVideo(hostRef.current, "seekTo", [s, true]);
	}, []);
	const setVolume = import_react.useCallback((v) => setVolumeState(v), []);
	const open = import_react.useCallback(() => {
		setExpanded(true);
		registerView();
	}, [registerView]);
	const close = import_react.useCallback(() => setExpanded(false), []);
	import_react.useEffect(() => {
		setPosition(0);
		setDuration(track?.duration ?? 0);
	}, [track, ytId]);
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
			if (data.info.playerState === 0) nextRef.current();
		}
		window.addEventListener("message", onMessage);
		return () => window.removeEventListener("message", onMessage);
	}, []);
	import_react.useEffect(() => {
		if (!ytId) return;
		postToVideo(hostRef.current, playing ? "playVideo" : "pauseVideo");
	}, [playing, ytId]);
	import_react.useEffect(() => {
		postToVideo(hostRef.current, "setVolume", [Math.round(volume * 100)]);
	}, [volume, ytId]);
	const value = import_react.useMemo(() => ({
		track,
		queue,
		playing,
		position,
		duration,
		volume,
		expanded,
		hasVideo: !!ytId,
		hostRef,
		play,
		toggle,
		seek,
		next,
		prev,
		setVolume,
		open,
		close
	}), [
		track,
		queue,
		playing,
		position,
		duration,
		volume,
		expanded,
		ytId,
		play,
		toggle,
		seek,
		next,
		prev,
		setVolume,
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
function MiniPlayer() {
	const p = usePlayer();
	if (!p.track) return null;
	const pct = p.duration > 0 ? p.position / p.duration * 100 : 0;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "glass relative mx-3 mb-2 overflow-hidden rounded-2xl",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex items-center gap-3 p-2",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: p.open,
					className: "flex min-w-0 flex-1 items-center gap-3 text-left",
					"aria-label": `Open ${p.track.title}`,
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
	const [copyTab, setCopyTab] = import_react.useState("description");
	const upNext = t ? p.queue.filter((x) => x.id !== t.id).slice(0, 4) : [];
	const hasRealLyrics = Boolean(t?.lyrics && t.lyrics !== "No lyrics were written in the video description.");
	import_react.useEffect(() => {
		setCopyTab("description");
	}, [t?.id]);
	if (!t) return null;
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		role: "dialog",
		"aria-label": "Now playing",
		"aria-hidden": !p.expanded,
		inert: !p.expanded ? true : void 0,
		className: cn("fixed inset-0 z-50 overflow-y-auto bg-bg transition-transform duration-300 ease-out", p.expanded ? "translate-y-0" : "pointer-events-none translate-y-full"),
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "relative mx-auto flex min-h-full max-w-xl flex-col gap-5 px-5 pb-10 pt-4",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
					className: "flex items-center justify-between",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: p.close,
							"aria-label": "Collapse player",
							className: "glass flex size-11 items-center justify-center rounded-full",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "size-5" })
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "type-meta font-semibold text-muted",
							children: "Now playing"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: share,
							"aria-label": "Share track",
							className: "glass flex size-11 items-center justify-center rounded-full",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Share2, { className: "size-5" })
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "relative",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: cn("relative aspect-video overflow-hidden rounded-card bg-surface", !p.hasVideo && "hidden"),
						children: [t.art && /* @__PURE__ */ import_jsx_runtime.jsx("img", {
							src: t.art,
							alt: "",
							className: "absolute inset-0 size-full object-cover",
							referrerPolicy: "no-referrer"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							ref: p.hostRef,
							className: "absolute inset-0",
							children: p.hasVideo && /* @__PURE__ */ import_jsx_runtime.jsx("iframe", {
								title: `${t.title} on YouTube`,
								src: `https://www.youtube.com/embed/${parseYouTubeId(t.youtubeUrl)}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1${typeof window === "undefined" ? "" : `&origin=${encodeURIComponent(window.location.origin)}`}`,
								className: "size-full",
								allow: "autoplay; encrypted-media; picture-in-picture",
								allowFullScreen: true,
								onLoad: (e) => {
									const frame = e.currentTarget.contentWindow;
									frame?.postMessage(JSON.stringify({ event: "listening" }), "*");
									frame?.postMessage(JSON.stringify({
										event: "command",
										func: p.playing ? "playVideo" : "pauseVideo",
										args: []
									}), "*");
									frame?.postMessage(JSON.stringify({
										event: "command",
										func: "setVolume",
										args: [Math.round(p.volume * 100)]
									}), "*");
								}
							}, parseYouTubeId(t.youtubeUrl))
						})]
					}), !p.hasVideo && t && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "mx-auto aspect-square max-w-xs overflow-hidden rounded-card",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(CoverArt, { track: t })
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "type-meta text-center text-muted",
							children: "No YouTube stream on this track. Playback is the video itself."
						})]
					})]
				}),
				t && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1.5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "type-meta flex items-center gap-2 text-muted",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t.kind }), stats(t).minted && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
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
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							role: "tablist",
							"aria-label": "Track details",
							className: "grid grid-cols-3 rounded-2xl bg-surface p-1",
							children: [
								["description", "Description"],
								["lyrics", "Lyrics"],
								["pios", "PiOS notice"]
							].map(([id, label]) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								role: "tab",
								"aria-selected": copyTab === id,
								onClick: () => setCopyTab(id),
								className: cn("h-10 whitespace-nowrap rounded-xl px-2 text-xs font-semibold transition-colors", copyTab === id ? "bg-surface-2 text-gold" : "text-muted hover:text-fg"),
								children: label
							}, id))
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-2xl border border-line bg-surface/65 p-4",
							children: [
								copyTab === "description" && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "space-y-2",
									children: /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "type-body select-text whitespace-pre-wrap text-fg/90",
										children: t.description
									})
								}),
								copyTab === "lyrics" && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "space-y-2",
									children: hasRealLyrics ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "type-lyrics space-y-1.5 text-fg/92",
										children: (t.lyrics ?? "").split("\n").map((line, i) => {
											const trimmed = line.trim();
											if (!trimmed) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
												className: "h-3",
												"aria-hidden": true
											}, i);
											const isMarker = /^\[[^\]]+\]$/.test(trimmed);
											return /* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: cn(isMarker && "pt-2 text-xs font-semibold tracking-wide text-gold"),
												children: trimmed
											}, i);
										})
									}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "type-body text-muted",
											children: "No lyrics were included in this video description."
										}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "type-meta text-muted/85",
											children: "Hype4Pi displays only explicit lyrics provided by the uploader and does not substitute description text."
										})]
									})
								}),
								copyTab === "pios" && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "space-y-2",
									children: /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "type-body select-text whitespace-pre-wrap text-fg/88",
										children: t.piosNotice || "No PiOS notice was included on the video."
									})
								})
							]
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "relative flex h-4 items-center",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "pointer-events-none absolute inset-x-0 h-1.5 overflow-hidden rounded-full bg-surface-2",
							children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "sparkle-bar sparkle-bar-cyan h-full rounded-full",
								style: { width: `${p.duration > 0 ? Math.min(100, p.position / p.duration * 100) : 0}%` }
							})
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							"aria-label": "Seek",
							type: "range",
							min: 0,
							max: Math.max(p.duration, 1),
							step: 1,
							value: Math.min(p.position, Math.max(p.duration, 1)),
							onChange: (e) => p.seek(Number(e.target.value)),
							className: "relative z-10 bg-transparent!"
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex justify-between text-xs text-muted tabular-nums",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: formatTime(p.position) }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: formatTime(p.duration) })]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-center gap-6",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: p.prev,
							"aria-label": "Previous track",
							className: "flex size-12 items-center justify-center rounded-full",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(SkipBack, { className: "size-6" })
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(StrandsPlayButton, {
							variant: "hero",
							playing: p.playing,
							onClick: p.toggle,
							"aria-label": p.playing ? "Stop" : "Play"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: p.next,
							"aria-label": "Next track",
							className: "flex size-12 items-center justify-center rounded-full",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(SkipForward, { className: "size-6" })
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						"aria-label": p.volume === 0 ? "Unmute" : "Mute",
						onClick: () => p.setVolume(p.volume === 0 ? .7 : 0),
						children: p.volume === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(VolumeX, { className: "size-5" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Volume2, { className: "size-5" })
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						"aria-label": "Volume",
						type: "range",
						min: 0,
						max: 100,
						value: Math.round(p.volume * 100),
						onChange: (e) => p.setVolume(Number(e.target.value) / 100)
					})]
				}),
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
function TrackRow({ track, queue, rank }) {
	const { stats } = useHype();
	const player = usePlayer();
	const active = player.track?.id === track.id;
	const isPlaying = active && player.playing;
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
				onClick: () => player.play(track, queue, true),
				className: "flex min-w-0 flex-1 items-center gap-3 text-left",
				"aria-label": `Open ${track.title}`,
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
			/* @__PURE__ */ import_jsx_runtime.jsx(StrandsPlayButton, {
				playing: isPlaying,
				onClick: () => active ? player.toggle() : player.play(track, queue),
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
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("section", {
				className: "relative overflow-hidden rounded-card border border-white/10 bg-bg/25",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-[7.25rem_minmax(0,1fr)] items-center gap-1 py-2 pr-3 sm:grid-cols-[11rem_minmax(0,1fr)] sm:py-3 sm:pr-5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "h-32 sm:h-40",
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
				piosNotice: meta.piosNotice,
				kind: /\bAI\b/i.test(meta.title) ? "AI" : "Human",
				youtubeUrl: `https://www.youtube.com/watch?v=${meta.id}`,
				art: meta.art,
				duration: meta.duration
			})) {
				toast.error("Library is full. Remove a submission first.");
				return;
			}
			toast.success("In the ring. Description, lyrics and the PiOS notice came from the video.");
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
				children: "The YouTube link is the only thing you submit. The video is the stream. Its description is split into the write-up, the lyric sheet and the PiOS notice."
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
				recordIntent("U2A payment prepared, awaiting PI_API_KEY", `Set PI_API_KEY on the server to enable POST /v2/payments/:id/approve & /complete (${intent.amount} π).`);
				toast("Add PI_API_KEY in server environment variables before firing live Pi payments.");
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
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(StrandOrb, {}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(GlitchTitle, { text: "Vault" }), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-sm text-muted",
						children: [
							"Editions you hold forever. ",
							POOL_SHARE * 100,
							"% of modeled YouTube and Spotify revenue sits in a 3-of-5 pool and splits across holders."
						]
					})]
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
