/**
 * Pi Apps Platform client, following pi-apps/pi-platform-docs:
 *   script  https://sdk.minepi.com/pi-sdk.js
 *   Pi.init({ version: "2.0" })
 *   Pi.authenticate(['username', 'payments'], onIncompletePaymentFound)
 *   Pi.createPayment(paymentData, callbacks)  — U2A, needs a server approve + complete
 *
 * Server steps (not called from the browser; the API key must stay on a server):
 *   GET  https://api.minepi.com/v2/me                          Bearer accessToken
 *   POST https://api.minepi.com/v2/payments/:id/approve        Key <server API key>
 *   POST https://api.minepi.com/v2/payments/:id/complete       Key <server API key>
 * A2U pool payouts: POST https://api.minepi.com/v2/payments with the developer keypair
 * (pi-apps/pi-sdk-integration-guide). This preview never starts a real createPayment,
 * because an unfinished payment blocks the pioneer until a server completes it.
 */

export const PI_SDK_URL = "https://sdk.minepi.com/pi-sdk.js";

export interface Pioneer {
  uid: string;
  username: string;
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
  init: (config: { version: "2.0"; sandbox?: boolean }) => Promise<void>;
  authenticate: (
    scopes: Array<"username" | "payments" | "wallet_address">,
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

let inited = false;

export function inPiBrowser(): boolean {
  return typeof navigator !== "undefined" && /PiBrowser/i.test(navigator.userAgent);
}

function loadScript(): Promise<PiGlobal> {
  if (typeof window === "undefined") return Promise.reject(new Error("Pi SDK needs a browser"));
  if (window.Pi) return Promise.resolve(window.Pi);
  return new Promise((resolve, reject) => {
    const finish = () => (window.Pi ? resolve(window.Pi) : reject(new Error("Pi SDK loaded without window.Pi")));
    const existing = document.querySelector<HTMLScriptElement>("script[data-pi-sdk]");
    if (existing) {
      existing.addEventListener("load", finish, { once: true });
      existing.addEventListener("error", () => reject(new Error("Pi SDK failed to load")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = PI_SDK_URL;
    script.async = true;
    script.dataset.piSdk = "1";
    script.onload = finish;
    script.onerror = () => reject(new Error("Could not reach sdk.minepi.com. Open Hype4Pi inside Pi Browser."));
    document.head.appendChild(script);
  });
}

/** Authenticates with scopes username + payments. Access token stays in memory only. */
export async function authenticatePioneer(
  onIncompletePaymentFound: (payment: PiPaymentDTO) => void,
): Promise<{ pioneer: Pioneer; accessToken: string }> {
  const Pi = await loadScript();
  if (!inited) {
    await Pi.init({ version: "2.0", sandbox: false });
    inited = true;
  }
  const auth = await Pi.authenticate(["username", "payments"], onIncompletePaymentFound);
  return {
    pioneer: { uid: auth.user.uid, username: auth.user.username, mode: "pi" },
    accessToken: auth.accessToken,
  };
}

export interface PaymentIntent {
  amount: number;
  memo: string;
  metadata: Record<string, unknown>;
}

/** Shape passed to Pi.createPayment. Fired only when a server key can approve it. */
export function buildPaymentIntent(trackTitle: string, trackId: string): PaymentIntent {
  return {
    amount: 1,
    memo: `Hype4Pi pool co-sign — ${trackTitle}`.slice(0, 100),
    metadata: { trackId, purpose: "pool-cosign", app: "hype4pi" },
  };
}
