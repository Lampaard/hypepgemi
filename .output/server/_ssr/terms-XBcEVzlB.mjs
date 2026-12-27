import { p as require_jsx_runtime, s as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as PageEnter, r as GlitchTitle, t as CosmosField } from "./motion-DfLuUelT.mjs";
// node_modules/.nitro/vite/services/ssr/assets/terms-XBcEVzlB.js
var import_jsx_runtime = require_jsx_runtime();
function TermsPage() {
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(CosmosField, {}), /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "relative z-10 mx-auto min-h-dvh w-full max-w-2xl px-4 py-8 pb-16",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs(PageEnter, {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/",
					className: "text-sm font-medium text-cyan",
					children: "← Back to Hype4Pi"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
					className: "space-y-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(GlitchTitle, {
						text: "Terms",
						size: "clamp(2rem, 8vw, 3rem)"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-muted",
						children: "How songs enter the ring, what a YouTube link actually gives you, and what this app does not promise."
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "glass space-y-3 rounded-card p-4 text-sm leading-relaxed",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "font-display text-lg font-bold",
							children: "The YouTube link is the submission"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "You provide one thing: a YouTube URL. That video is the only stream. Hype4Pi does not host the audio or the picture. Title, channel, cover, description, lyric lines and the PiOS notice are read from the video page." }),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "If the description has no lyric sheet, the lyric panel says so. If it has no PiOS section, the notice says so. We do not invent either." })
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "glass space-y-3 rounded-card p-4 text-sm leading-relaxed",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "font-display text-lg font-bold",
							children: "Vote, then mint"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "A track becomes an edition when yes-weight is at least 70% and total weight reaches 100. Your weight starts at 5 and grows by 3 for each edition you hold. One vote per pioneer per track. You cannot vote on your own upload. A yes that crosses the line keeps a founding share." }),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "Holders are modeled as sharing 60% of lifetime streaming revenue. The artist is modeled at 25%, the platform at 10%, and the council at 5%. Each listen is counted at 0.004 π. That number is a stand-in, not a YouTube or Spotify payout, and it is not pulled from either service." })
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "glass space-y-3 rounded-card p-4 text-sm leading-relaxed",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "font-display text-lg font-bold",
							children: "Pi, PiOS, and payments"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "Pi, Pi Network and the Pi logo are trademarks of the Pi Community Company. Hype4Pi is an unofficial music ring. A PiOS notice on a video is that uploader’s text, shown as they wrote it, including any link to the community PiOS repository. It is not an endorsement by Pi Network." }),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "In this browser the session is a sandbox. “Co-sign 1 π” writes a ledger note. It does not call Pi.createPayment, because an unfinished payment can lock a wallet until a server approves and completes it. A real payment needs the Pi SDK inside Pi Browser and a server that calls the approve and complete endpoints with the app API key." }),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "Pool sends are described as a 3-of-5 multi-sig: Artist, Treasury, Council, Auditor, Reserve. Those are roles, not live Stellar addresses." })
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "glass space-y-3 rounded-card p-4 text-sm leading-relaxed",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "font-display text-lg font-bold",
							children: "Your copy and this device"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "You confirm you have the right to point the ring at that YouTube video. Submitting a link does not transfer copyright. The uploader keeps the video. The edition, if it mints, is a community claim on the modeled revenue, not ownership of the YouTube file." }),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "Votes, uploads and the ledger stay in this browser. Council tools on the Council tab change only this device. Nothing here is financial, legal or investment advice." })
					]
				})
			]
		})
	})] });
}
export { TermsPage as component };
