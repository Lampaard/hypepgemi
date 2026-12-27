import { t as createServerRpc } from "./createServerRpc-DAydqu_B.mjs";
import { n as createServerFn } from "./ssr.mjs";
import { f as parseYouTubeId, m as youtubeThumb, p as splitVideoCopy } from "./hype-data-BXlDOs3v.mjs";
// node_modules/.nitro/vite/services/ssr/assets/youtube-N6Oxd51Z.js
var PUBLIC_INNERTUBE_KEY = "AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8";
function extractObject(html, key, from = 0) {
	const marker = `"${key}":`;
	const at = html.indexOf(marker, from);
	if (at < 0) return null;
	const start = html.indexOf("{", at);
	if (start < 0) return null;
	let depth = 0;
	let inString = false;
	let escaped = false;
	for (let i = start; i < html.length; i++) {
		const ch = html[i];
		if (inString) {
			if (escaped) escaped = false;
			else if (ch === "\\") escaped = true;
			else if (ch === "\"") inString = false;
			continue;
		}
		if (ch === "\"") inString = true;
		else if (ch === "{") depth += 1;
		else if (ch === "}") {
			depth -= 1;
			if (depth === 0) return {
				json: html.slice(start, i + 1),
				next: i + 1
			};
		}
	}
	return null;
}
/** The watch page's first "videoDetails" is often a renderer shell. Keep the one that actually describes the video. */
function detailsFromWatch(html) {
	let from = 0;
	while (from < html.length) {
		const hit = extractObject(html, "videoDetails", from);
		if (!hit) return null;
		from = hit.next;
		if (!hit.json.includes("shortDescription")) continue;
		try {
			const parsed = JSON.parse(hit.json);
			if (parsed.title && parsed.shortDescription) return parsed;
		} catch {}
	}
	return null;
}
function longestContent(node, best = "", depth = 0) {
	if (!node || depth > 24) return best;
	if (typeof node === "object" && "content" in node && typeof node.content === "string" && node.content.length > best.length) best = node.content;
	if (Array.isArray(node)) {
		for (const child of node) best = longestContent(child, best, depth + 1);
		return best;
	}
	if (typeof node === "object") for (const value of Object.values(node)) best = longestContent(value, best, depth + 1);
	return best;
}
/** Innertube "next" puts the description in attributedDescription.content, which survives the bot wall. */
function descriptionFromNext(text) {
	try {
		const content = longestContent(JSON.parse(text));
		return content.length >= 24 ? content : "";
	} catch {
		return "";
	}
}
async function oembedFor(id) {
	const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`;
	const response = await fetch(url, { signal: AbortSignal.timeout(8e3) });
	if (!response.ok) return null;
	return await response.json();
}
async function nextDescription(id, html) {
	const key = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/)?.[1] || PUBLIC_INNERTUBE_KEY;
	const version = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/)?.[1] || "2.20261217.11.00";
	const response = await fetch(`https://www.youtube.com/youtubei/v1/next?key=${key}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Origin: "https://www.youtube.com",
			"User-Agent": "Mozilla/5.0"
		},
		body: JSON.stringify({
			context: { client: {
				clientName: "WEB",
				clientVersion: version,
				hl: "en",
				gl: "US"
			} },
			videoId: id
		}),
		signal: AbortSignal.timeout(8e3)
	});
	if (!response.ok) return "";
	return descriptionFromNext(await response.text());
}
function cleanTitle(title) {
	return title.replace(/\s*\(Official Music Video\)\s*/i, "").trim() || "YouTube video";
}
var lookupYoutube_createServerFn_handler = createServerRpc({
	id: "a9982220ec79e9411aea0f176499502d9bbd1431712e77054090ea31a4b3eae3",
	name: "lookupYoutube",
	filename: "src/lib/youtube.ts"
}, (opts) => lookupYoutube.__executeServer(opts));
var lookupYoutube = createServerFn({ method: "POST" }).validator((input) => {
	const id = parseYouTubeId(input?.url);
	if (!id) throw new Error("That isn’t a YouTube link.");
	return { id };
}).handler(lookupYoutube_createServerFn_handler, async ({ data }) => {
	const watch = await fetch(`https://www.youtube.com/watch?v=${data.id}&hl=en`, {
		headers: {
			"User-Agent": "Mozilla/5.0",
			"Accept-Language": "en"
		},
		signal: AbortSignal.timeout(8e3)
	});
	if (!watch.ok) throw new Error("YouTube did not return that video.");
	const html = (await watch.text()).slice(0, 2e6);
	const direct = detailsFromWatch(html);
	const embed = direct?.title ? null : await oembedFor(data.id);
	const rawDescription = direct?.shortDescription || await nextDescription(data.id, html);
	const title = cleanTitle(direct?.title || embed?.title || "");
	if (!title || title === "YouTube video") throw new Error("Could not read that video.");
	const seconds = Number(direct?.lengthSeconds);
	const copy = splitVideoCopy(rawDescription);
	return {
		id: data.id,
		title,
		artist: direct?.author || embed?.author_name || "YouTube",
		art: youtubeThumb(data.id),
		duration: Number.isFinite(seconds) && seconds > 0 ? seconds : 0,
		...copy
	};
});
export { lookupYoutube_createServerFn_handler };
