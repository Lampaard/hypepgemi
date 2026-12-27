// node_modules/.nitro/vite/services/ssr/assets/pi-config-BciuIYQK.js
var ALLOWED_SCOPES = /* @__PURE__ */ new Set([
	"username",
	"payments",
	"wallet_address"
]);
function readViteEnv(key) {
	try {
		return {
			"BASE_URL": "/",
			"DEV": false,
			"MODE": "production",
			"PROD": true,
			"SSR": true,
			"TSS_DEV_SERVER": "false",
			"TSS_DEV_SSR_STYLES_BASEPATH": "/",
			"TSS_DEV_SSR_STYLES_ENABLED": "true",
			"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
			"TSS_INLINE_CSS_ENABLED": "false",
			"TSS_ROUTER_BASEPATH": "",
			"TSS_SERVER_FN_BASE": "/_serverFn/",
			"VITE_AUTH_ENABLED": "false"
		}[key]?.trim() || void 0;
	} catch {
		return;
	}
}
function parseBool(value, fallback) {
	if (value === void 0) return fallback;
	return value.toLowerCase() === "true" || value === "1";
}
function parsePositiveNumber(value, fallback) {
	const n = Number(value);
	return Number.isFinite(n) && n > 0 ? n : fallback;
}
function parsePiScopes(raw) {
	const parts = (raw ?? "username,payments").split(",").map((s) => s.trim()).filter((s) => ALLOWED_SCOPES.has(s));
	return parts.length > 0 ? Array.from(new Set(parts)) : ["username", "payments"];
}
var PI_DEFAULTS = {
	appName: readViteEnv("VITE_APP_NAME") ?? "Hype4Pi",
	appUrl: readViteEnv("VITE_APP_URL") ?? "https://localhost:3000",
	sdkUrl: "https://sdk.minepi.com/pi-sdk.js",
	sdkVersion: "2.0",
	authLoginUrl: "https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login",
	apiUrl: "https://api.minepi.com/v2",
	license: readViteEnv("VITE_PI_LICENSE") ?? "PiOS-1.0",
	sandbox: parseBool(readViteEnv("VITE_PI_SANDBOX"), true),
	network: readViteEnv("VITE_PI_NETWORK") === "mainnet" ? "mainnet" : "testnet",
	scopes: parsePiScopes(readViteEnv("VITE_PI_SCOPES")),
	defaultCosignAmount: parsePositiveNumber(readViteEnv("VITE_PI_DEFAULT_COSIGN_AMOUNT"), 1),
	multisig: {
		threshold: 3,
		total: 5
	},
	royaltySplitBps: {
		pool: 6e3,
		artist: 2500,
		platform: 1e3,
		council: 500
	},
	mintRules: {
		approvalThreshold: .7,
		quorumWeight: 100
	}
};
/** Canonical table of default environment variables for Pi App Studio uploads. */
var PI_ENV_TABLE = [
	{
		name: "VITE_APP_NAME",
		scope: "Client",
		required: false,
		defaultValue: "Hype4Pi",
		purpose: "Display app title"
	},
	{
		name: "VITE_APP_URL",
		scope: "Client",
		required: false,
		defaultValue: "https://localhost:3000",
		purpose: "Registered app origin"
	},
	{
		name: "VITE_PI_SANDBOX",
		scope: "Client",
		required: false,
		defaultValue: "auto",
		purpose: "Auto-detected by Pi.init"
	},
	{
		name: "VITE_PI_NETWORK",
		scope: "Client",
		required: true,
		defaultValue: "testnet",
		purpose: "testnet or mainnet"
	},
	{
		name: "VITE_PI_SCOPES",
		scope: "Client",
		required: true,
		defaultValue: "username,payments",
		purpose: "Pi.authenticate scopes"
	},
	{
		name: "VITE_PI_DEFAULT_COSIGN_AMOUNT",
		scope: "Client",
		required: false,
		defaultValue: "1",
		purpose: "Default pool co-sign (π)"
	},
	{
		name: "VITE_PI_LICENSE",
		scope: "Client",
		required: false,
		defaultValue: "PiOS-1.0",
		purpose: "PiOS license tag"
	},
	{
		name: "PI_API_URL",
		scope: "Server",
		required: false,
		defaultValue: "https://api.minepi.com/v2",
		purpose: "Pi Platform API base"
	},
	{
		name: "PI_NETWORK_API_KEY",
		scope: "Server",
		required: true,
		defaultValue: "(secret)",
		purpose: "Approve / complete U2A"
	},
	{
		name: "PI_WALLET_ADDRESS",
		scope: "Server",
		required: false,
		defaultValue: "(G...)",
		purpose: "App receiving wallet"
	},
	{
		name: "PI_WALLET_SECRET",
		scope: "Server",
		required: false,
		defaultValue: "(secret)",
		purpose: "A2U payouts signer"
	},
	{
		name: "DATABASE_URL",
		scope: "Server",
		required: false,
		defaultValue: "(PGLite fallback)",
		purpose: "Postgres / Neon URL"
	},
	{
		name: "PI_MULTISIG_THRESHOLD",
		scope: "Server",
		required: false,
		defaultValue: "3",
		purpose: "Pool signer threshold"
	},
	{
		name: "PI_MULTISIG_TOTAL",
		scope: "Server",
		required: false,
		defaultValue: "5",
		purpose: "Total council signers"
	},
	{
		name: "PI_EDITION_ROYALTY_POOL_BPS",
		scope: "Server",
		required: false,
		defaultValue: "6000",
		purpose: "60% holder pool split"
	},
	{
		name: "PI_MINT_APPROVAL_THRESHOLD",
		scope: "Server",
		required: false,
		defaultValue: "0.7",
		purpose: "70% yes-weight mint rule"
	},
	{
		name: "PI_MINT_QUORUM_WEIGHT",
		scope: "Server",
		required: false,
		defaultValue: "100",
		purpose: "Minimum quorum weight"
	}
];
var PI_DB_TABLES = [
	"pi_users",
	"pi_wallets",
	"nft_editions",
	"nft_holdings",
	"pi_payments",
	"pi_votes",
	"pool_payouts",
	"pi_ledger_events"
];
export { PI_DEFAULTS as n, PI_ENV_TABLE as r, PI_DB_TABLES as t };
