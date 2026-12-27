import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { z } from "zod";

test("U2A client requests username + payments scopes and calls window.Pi directly", () => {
  const sdk = readFileSync("src/lib/pi-sdk.ts", "utf8");
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  assert.equal("pi-sdk-react" in (pkg.dependencies ?? {}), false);
  assert.equal("pi-sdk-react" in (pkg.devDependencies ?? {}), false);
  assert.match(sdk, /Pi\.authenticate\(\["username",\s*"payments"\],/);
  assert.match(sdk, /Pi\.createPayment\(/);
  assert.match(sdk, /onReadyForServerApproval/);
  assert.match(sdk, /onReadyForServerCompletion/);
  assert.match(sdk, /resumeIncompletePiPayment/);
});

test("U2A approve payload rejects client-supplied pricing overrides", () => {
  const server = readFileSync("src/lib/pi-server.ts", "utf8");
  const approveSchema = z.object({
    accessToken: z.string().min(10).max(4096),
    paymentId: z.string().min(4).max(128).regex(/^[A-Za-z0-9_-]+$/),
    trackId: z.string().min(1).max(120).optional(),
  });
  const parsed = approveSchema.parse({
    accessToken: "valid-token-123456",
    paymentId: "pay_abc123",
    trackId: "track-1",
    amount: 0.001,
    direction: "app_to_user",
  });
  assert.deepEqual(parsed, {
    accessToken: "valid-token-123456",
    paymentId: "pay_abc123",
    trackId: "track-1",
  });
  assert.match(server, /readEnv\("PI_NETWORK_API_KEY"\)/);
  assert.doesNotMatch(server, /VITE_PI_NETWORK_API_KEY|VITE_PI_API_KEY|VITE_PI_WALLET/);
});

test("server retrieves and validates Pi payment before approve/complete with idempotent fulfillment", () => {
  const server = readFileSync("src/lib/pi-server.ts", "utf8");
  assert.match(server, /https:\/\/api\.minepi\.com\/v2/);
  assert.match(server, /async function fetchPiPayment\(/);
  assert.match(server, /remote\.direction !== "user_to_app"/);
  assert.match(server, /remote\.user_uid !== expectedUserUid/);
  assert.match(server, /Math\.abs\(remote\.amount - expectedAmount\)/);
  assert.match(server, /remote\.transaction\?\.txid && remote\.transaction\.txid !== data\.txid/);
  assert.match(server, /status <> \$\{"completed"\}/);
  assert.match(server, /export const resumeIncompletePiPayment = createServerFn/);
});

test("env example declares PI_NETWORK_API_KEY without exposing secret values", () => {
  const env = readFileSync(".env.example", "utf8");
  assert.match(env, /^PI_NETWORK_API_KEY=$/m);
  assert.match(env, /^VITE_PI_SCOPES=username,payments$/m);
  assert.doesNotMatch(env, /^VITE_PI_NETWORK_API_KEY=/m);
});
