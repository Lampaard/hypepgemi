/**
 * Shared Pi Network App Studio configuration and default environment table.
 * Only reads public `VITE_*` values on the client; server secrets (`PI_API_KEY`,
 * `PI_WALLET_SECRET`, `DATABASE_URL`) are strictly read inside server modules.
 *
 * Docs:
 *   SDK Reference: https://developers.minepi.com/docs/api-reference/SdkReference
 *   Platform API:  https://developers.minepi.com/docs/api-reference/Platform
 *   Wallet guide:  https://developers.minepi.com/docs/use-native-features/Wallet
 *   PiOS License:  https://developers.minepi.com/docs/concepts/License
 */

export type PiScope = "username" | "payments" | "wallet_address";
export type PiNetwork = "testnet" | "mainnet";

const ALLOWED_SCOPES = new Set<PiScope>(["username", "payments", "wallet_address"]);

function readViteEnv(key: string): string | undefined {
  try {
    const meta = import.meta as { env?: Record<string, string | undefined> };
    const val = meta.env?.[key]?.trim();
    return val || undefined;
  } catch {
    return undefined;
  }
}

function parseBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  return value.toLowerCase() === "true" || value === "1";
}

function parsePositiveNumber(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function parsePiScopes(raw: string | undefined): PiScope[] {
  const parts = (raw ?? "username,payments")
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is PiScope => ALLOWED_SCOPES.has(s as PiScope));
  return parts.length > 0 ? Array.from(new Set(parts)) : ["username", "payments"];
}

export const PI_DEFAULTS = {
  appName: readViteEnv("VITE_APP_NAME") ?? "Hype4Pi",
  appUrl: readViteEnv("VITE_APP_URL") ?? "https://localhost:3000",
  sdkUrl: "https://sdk.minepi.com/pi-sdk.js",
  sdkVersion: "2.0" as const,
  authLoginUrl: "https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login",
  apiUrl: "https://api.minepi.com/v2",
  license: readViteEnv("VITE_PI_LICENSE") ?? "PiOS-1.0",
  sandbox: parseBool(readViteEnv("VITE_PI_SANDBOX"), true),
  network: (readViteEnv("VITE_PI_NETWORK") === "mainnet" ? "mainnet" : "testnet") as PiNetwork,
  scopes: parsePiScopes(readViteEnv("VITE_PI_SCOPES")),
  defaultCosignAmount: parsePositiveNumber(readViteEnv("VITE_PI_DEFAULT_COSIGN_AMOUNT"), 1),
  multisig: {
    threshold: 3,
    total: 5,
  },
  royaltySplitBps: {
    pool: 6000,
    artist: 2500,
    platform: 1000,
    council: 500,
  },
  mintRules: {
    approvalThreshold: 0.7,
    quorumWeight: 100,
  },
} as const;

export interface PiEnvVarSpec {
  name: string;
  scope: "Client" | "Server";
  required: boolean;
  defaultValue: string;
  purpose: string;
}

/** Canonical table of default environment variables for Pi App Studio uploads. */
export const PI_ENV_TABLE: readonly PiEnvVarSpec[] = [
  { name: "VITE_APP_NAME", scope: "Client", required: false, defaultValue: "Hype4Pi", purpose: "Display app title" },
  { name: "VITE_APP_URL", scope: "Client", required: false, defaultValue: "https://localhost:3000", purpose: "Registered app origin" },
  { name: "VITE_PI_SANDBOX", scope: "Client", required: false, defaultValue: "auto", purpose: "Auto-detected by Pi.init" },
  { name: "VITE_PI_NETWORK", scope: "Client", required: true, defaultValue: "testnet", purpose: "testnet or mainnet" },
  { name: "VITE_PI_SCOPES", scope: "Client", required: true, defaultValue: "username,payments", purpose: "Pi.authenticate scopes" },
  { name: "VITE_PI_DEFAULT_COSIGN_AMOUNT", scope: "Client", required: false, defaultValue: "1", purpose: "Default pool co-sign (π)" },
  { name: "VITE_PI_LICENSE", scope: "Client", required: false, defaultValue: "PiOS-1.0", purpose: "PiOS license tag" },
  { name: "PI_API_URL", scope: "Server", required: false, defaultValue: "https://api.minepi.com/v2", purpose: "Pi Platform API base" },
  { name: "PI_NETWORK_API_KEY", scope: "Server", required: true, defaultValue: "(secret)", purpose: "Approve / complete U2A" },
  { name: "PI_WALLET_ADDRESS", scope: "Server", required: false, defaultValue: "(G...)", purpose: "App receiving wallet" },
  { name: "PI_WALLET_SECRET", scope: "Server", required: false, defaultValue: "(secret)", purpose: "A2U payouts signer" },
  { name: "DATABASE_URL", scope: "Server", required: false, defaultValue: "(PGLite fallback)", purpose: "Postgres / Neon URL" },
  { name: "PI_MULTISIG_THRESHOLD", scope: "Server", required: false, defaultValue: "3", purpose: "Pool signer threshold" },
  { name: "PI_MULTISIG_TOTAL", scope: "Server", required: false, defaultValue: "5", purpose: "Total council signers" },
  { name: "PI_EDITION_ROYALTY_POOL_BPS", scope: "Server", required: false, defaultValue: "6000", purpose: "60% holder pool split" },
  { name: "PI_MINT_APPROVAL_THRESHOLD", scope: "Server", required: false, defaultValue: "0.7", purpose: "70% yes-weight mint rule" },
  { name: "PI_MINT_QUORUM_WEIGHT", scope: "Server", required: false, defaultValue: "100", purpose: "Minimum quorum weight" },
] as const;

export const PI_DB_TABLES = [
  "pi_users",
  "pi_wallets",
  "nft_editions",
  "nft_holdings",
  "pi_payments",
  "pi_votes",
  "pool_payouts",
  "pi_ledger_events",
] as const;
