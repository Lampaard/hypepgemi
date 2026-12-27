/**
 * Pi Apps Platform client, following official Pi developer documentation:
 *   Authentication: https://developers.minepi.com/docs/authenticate-user/Authentication
 *   SDK Reference:  https://developers.minepi.com/docs/api-reference/SdkReference
 *   Platform API:   https://developers.minepi.com/docs/api-reference/Platform
 *
 * Client steps:
 *   1. SDK loaded via <script src="https://sdk.minepi.com/pi-sdk.js"></script> in document <head>.
 *   2. Await Pi.init({ version: "2.0" }) (do NOT pass sandbox; detected automatically).
 *   3. Call Pi.authenticate(["username"], onIncompletePaymentFound).
 *   4. Keep only accessToken; ignore browser-returned uid and username.
 *   5. Exchange accessToken once on the server (src/lib/pi-server.ts) against App Studio:
 *      POST https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login
 *      and trust only the returned sessionToken + user.{uid, username}.
 */

import { PI_DEFAULTS, type PiScope } from "@/lib/pi-config";
import {
  approvePiPayment,
  cancelPiPayment,
  completePiPayment,
  resumeIncompletePiPayment,
  verifyPiSession,
} from "@/lib/pi-server";

export const PI_SDK_URL = PI_DEFAULTS.sdkUrl;

export interface Pioneer {
  uid: string;
  username: string;
  walletAddress?: string;
  mode: "pi" | "sandbox";
}

export interface PiPaymentDTO {
  identifier: string;
  amount: number;
  memo: string;
  metadata: Record<string, unknown>;
  status?: {
    developer_approved?: boolean;
    transaction_verified?: boolean;
    developer_completed?: boolean;
    cancelled?: boolean;
    user_cancelled?: boolean;
  };
  transaction?: { txid: string; verified: boolean } | null;
}

interface PiAuthResult {
  user: { uid: string; username: string };
  accessToken: string;
}

interface PiGlobal {
  init: (config: { version: "2.0" }) => Promise<void>;
  authenticate: (
    scopes: PiScope[],
    onIncompletePaymentFound: (payment: PiPaymentDTO) => void,
  ) => Promise<PiAuthResult>;
  createPayment: (
    paymentData: { amount: number; memo: string; metadata: Record<string, unknown> },
    callbacks: {
      onReadyForServerApproval: (paymentId: string) => void;
      onReadyForServerCompletion: (paymentId: string, txid: string) => void;
      onCancel: (paymentId: string) => void;
      onError: (error: Error, payment?: PiPaymentDTO) => void;
    },
  ) => void;
}

declare global {
  interface Window {
    Pi?: PiGlobal;
  }
}

let initPromise: Promise<void> | null = null;

export function inPiBrowser(): boolean {
  return typeof navigator !== "undefined" && /PiBrowser/i.test(navigator.userAgent);
}

function loadScript(): Promise<PiGlobal> {
  if (typeof window === "undefined") return Promise.reject(new Error("Pi SDK needs a browser"));
  if (window.Pi) return Promise.resolve(window.Pi);
  return new Promise((resolve, reject) => {
    const finish = () => (window.Pi ? resolve(window.Pi) : reject(new Error("Pi SDK loaded without window.Pi")));
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://sdk.minepi.com/pi-sdk.js"]');
    if (existing) {
      existing.addEventListener("load", finish, { once: true });
      existing.addEventListener("error", () => reject(new Error("Pi SDK failed to load")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = PI_SDK_URL;
    script.async = true;
    script.onload = finish;
    script.onerror = () => reject(new Error("Could not reach sdk.minepi.com. Open Hype4Pi inside Pi Browser."));
    document.head.appendChild(script);
  });
}

async function ensurePiInit(): Promise<PiGlobal> {
  const Pi = await loadScript();
  if (!initPromise) {
    initPromise = Promise.resolve(Pi.init({ version: "2.0" })).catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return Pi;
}

/**
 * Authenticates the Pioneer using Pi.authenticate(["username", "payments"], onIncompletePaymentFound),
 * ignores browser-supplied uid/username, and exchanges accessToken on the server via App Studio.
 * Returns only the App Studio-verified identity plus any incomplete payments to resume on the server.
 */
export async function authenticatePioneer(
  onIncompletePaymentFound: (payment: PiPaymentDTO) => void,
): Promise<{ pioneer: Pioneer; accessToken: string; sessionToken: string; incompletePayments: PiPaymentDTO[] }> {
  const Pi = await ensurePiInit();
  const incompletePayments: PiPaymentDTO[] = [];
  const auth = await Pi.authenticate(["username", "payments"], (payment) => {
    incompletePayments.push(payment);
    onIncompletePaymentFound(payment);
  });
  const accessToken = auth.accessToken;

  // Exchange accessToken server-side with App Studio (one exchange per sign-in).
  // Ignore auth.user.uid and auth.user.username from the browser.
  const verified = await verifyPiSession({
    data: { accessToken },
  });

  return {
    pioneer: {
      uid: verified.user.uid,
      username: verified.user.username,
      mode: "pi",
    },
    accessToken,
    sessionToken: verified.sessionToken,
    incompletePayments,
  };
}

/** Resumes an incomplete payment discovered during Pi.authenticate through the authoritative backend. */
export async function resumeIncompletePayment(paymentId: string, accessToken: string) {
  return resumeIncompletePiPayment({
    data: { accessToken, paymentId },
  });
}

export interface PaymentIntent {
  amount: number;
  memo: string;
  metadata: {
    trackId: string;
    purpose: "pool_cosign" | "edition_mint" | "tip";
    app: string;
  };
}

/** Shape passed to Pi.createPayment using configured defaults. */
export function buildPaymentIntent(
  trackTitle: string,
  trackId: string,
  amount: number = PI_DEFAULTS.defaultCosignAmount,
): PaymentIntent {
  return {
    amount,
    memo: `Hype4Pi pool co-sign — ${trackTitle}`.slice(0, 100),
    metadata: { trackId, purpose: "pool_cosign", app: "hype4pi" },
  };
}

export type PiPaymentLifecycleEvent =
  | { phase: "approving"; paymentId: string }
  | { phase: "completing"; paymentId: string; txid: string }
  | { phase: "completed"; paymentId: string; txid: string }
  | { phase: "cancelled"; paymentId: string }
  | { phase: "error"; message: string; paymentId?: string };

/**
 * Runs the full 3-phase U2A payment flow against src/lib/pi-server.ts.
 * Only invoke when getPiServerStatus().apiConfigured is true.
 */
export async function submitPiPayment(
  intent: PaymentIntent,
  accessToken: string,
  onEvent?: (event: PiPaymentLifecycleEvent) => void,
): Promise<void> {
  const Pi = await ensurePiInit();

  return new Promise((resolve, reject) => {
    Pi.createPayment(intent, {
      onReadyForServerApproval: async (paymentId) => {
        onEvent?.({ phase: "approving", paymentId });
        try {
          await approvePiPayment({
            data: {
              accessToken,
              paymentId,
              trackId: intent.metadata.trackId,
            },
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : "Server approval failed.";
          onEvent?.({ phase: "error", message, paymentId });
          reject(new Error(message));
        }
      },
      onReadyForServerCompletion: async (paymentId, txid) => {
        onEvent?.({ phase: "completing", paymentId, txid });
        try {
          await completePiPayment({
            data: { accessToken, paymentId, txid },
          });
          onEvent?.({ phase: "completed", paymentId, txid });
          resolve();
        } catch (err) {
          const message = err instanceof Error ? err.message : "Server completion failed.";
          onEvent?.({ phase: "error", message, paymentId });
          reject(new Error(message));
        }
      },
      onCancel: async (paymentId) => {
        try {
          await cancelPiPayment({ data: { accessToken, paymentId } });
        } catch {
          /* ignore server cancel sync error when user already backed out */
        }
        onEvent?.({ phase: "cancelled", paymentId });
        resolve();
      },
      onError: (error, payment) => {
        const message = error?.message || "Pi payment failed.";
        onEvent?.({ phase: "error", message, paymentId: payment?.identifier });
        reject(new Error(message));
      },
    });
  });
}
