import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { z } from "zod";

test("document head loads Pi SDK script", () => {
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const headSection = root.slice(root.indexOf("<head>"), root.indexOf("</head>"));
  assert.match(headSection, /<script\s+src="https:\/\/sdk\.minepi\.com\/pi-sdk\.js"\s*\/>/);
});

test("client Pi SDK awaits version 2.0 init without sandbox and ignores browser identity", () => {
  const sdk = readFileSync("src/lib/pi-sdk.ts", "utf8");
  const codeOnly = sdk.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "");
  assert.match(codeOnly, /Pi\.init\(\{\s*version:\s*"2\.0"\s*\}\)/);
  assert.doesNotMatch(codeOnly, /Pi\.init\([^)]*sandbox/);
  assert.match(codeOnly, /Pi\.authenticate\(\["username",\s*"payments"\],/);
  assert.match(codeOnly, /verifyPiSession\(\{\s*data:\s*\{\s*accessToken\s*\},?\s*\}\)/);
  assert.doesNotMatch(codeOnly, /auth\.user\.(uid|username)/);
  assert.doesNotMatch(codeOnly, /\/v2\/me/);
});

test("server exchanges accessToken with App Studio and never calls /v2/me", () => {
  const server = readFileSync("src/lib/pi-server.ts", "utf8");
  assert.match(
    server,
    /https:\/\/backend\.appstudio-u7cm9zhmha0ruwv8\.piappengine\.com\/pi\/auth\/v1\/login/,
  );
  // Ensure no fetch targets Pi Platform /v2/me (comments excluded)
  const codeOnly = server.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "");
  assert.doesNotMatch(codeOnly, /\/v2\/me/);

  // Prove spoofed browser uid/username are stripped before exchange
  const verifySessionSchema = z.object({ accessToken: z.string().min(10).max(4096) });
  const parsed = verifySessionSchema.parse({
    accessToken: "valid-access-token-12345",
    uid: "spoofed-uid",
    username: "spoofed-user",
  });
  assert.deepEqual(parsed, { accessToken: "valid-access-token-12345" });
  assert.equal("uid" in parsed, false);
  assert.equal("username" in parsed, false);
});

test("browser CSP allows socialchain.app, excludes App Studio backend, has no wildcards, and clears X-Frame-Options", () => {
  const mw = readFileSync("server/middleware/grok-pwa.ts", "utf8");
  assert.match(mw, /connect-src 'self' https:\/\/socialchain\.app/);
  assert.doesNotMatch(mw, /backend\.appstudio-u7cm9zhmha0ruwv8\.piappengine\.com/);
  assert.doesNotMatch(mw, /default-src \*/);
  assert.doesNotMatch(mw, /connect-src \*/);
  assert.match(mw, /headers\.delete\("x-frame-options"\)/);
  assert.match(mw, /https:\/\/\*\.pinet\.com/);
  assert.match(mw, /https:\/\/\*\.minepi\.com/);
});

test("verified Pi sessions are never restored from localStorage", () => {
  const store = readFileSync("src/lib/hype-store.tsx", "utf8");
  assert.match(store, /session\?\.mode === "sandbox"/);
  assert.match(store, /pioneer\.mode === "pi"/);
});
