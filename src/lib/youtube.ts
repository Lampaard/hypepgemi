import { createServerFn } from "@tanstack/react-start";
import { parseYouTubeId, splitVideoCopy, youtubeThumb, type VideoCopy } from "@/lib/hype-data";

export interface YoutubeLookup extends VideoCopy {
  id: string;
  title: string;
  artist: string;
  art: string;
  duration: number;
}

const PUBLIC_INNERTUBE_KEY = "AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8";

function extractObject(html: string, key: string, from = 0): { json: string; next: number } | null {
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
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return { json: html.slice(start, i + 1), next: i + 1 };
    }
  }
  return null;
}

/** The watch page's first "videoDetails" is often a renderer shell. Keep the one that actually describes the video. */
function detailsFromWatch(html: string): { title?: string; author?: string; lengthSeconds?: string; shortDescription?: string } | null {
  let from = 0;
  while (from < html.length) {
    const hit = extractObject(html, "videoDetails", from);
    if (!hit) return null;
    from = hit.next;
    if (!hit.json.includes("shortDescription")) continue;
    try {
      const parsed = JSON.parse(hit.json) as { title?: string; author?: string; lengthSeconds?: string; shortDescription?: string };
      if (parsed.title && parsed.shortDescription) return parsed;
    } catch {
      /* keep scanning */
    }
  }
  return null;
}

function longestContent(node: unknown, best = "", depth = 0): string {
  if (!node || depth > 24) return best;
  if (typeof node === "object" && "content" in node && typeof node.content === "string" && node.content.length > best.length) {
    best = node.content;
  }
  if (Array.isArray(node)) {
    for (const child of node) best = longestContent(child, best, depth + 1);
    return best;
  }
  if (typeof node === "object") {
    for (const value of Object.values(node)) best = longestContent(value, best, depth + 1);
  }
  return best;
}

/** Innertube "next" puts the description in attributedDescription.content, which survives the bot wall. */
function descriptionFromNext(text: string): string {
  try {
    const content = longestContent(JSON.parse(text));
    return content.length >= 24 ? content : "";
  } catch {
    return "";
  }
}

async function oembedFor(id: string): Promise<{ title?: string; author_name?: string } | null> {
  const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`;
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) return null;
  return (await response.json()) as { title?: string; author_name?: string };
}

async function nextDescription(id: string, html: string): Promise<string> {
  const key = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/)?.[1] || PUBLIC_INNERTUBE_KEY;
  const version = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/)?.[1] || "2.20261217.11.00";
  const response = await fetch(`https://www.youtube.com/youtubei/v1/next?key=${key}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://www.youtube.com",
      "User-Agent": "Mozilla/5.0",
    },
    body: JSON.stringify({
      context: { client: { clientName: "WEB", clientVersion: version, hl: "en", gl: "US" } },
      videoId: id,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return "";
  return descriptionFromNext(await response.text());
}

function cleanTitle(title: string): string {
  return title.replace(/\s*\(Official Music Video\)\s*/i, "").trim() || "YouTube video";
}

export const lookupYoutube = createServerFn({ method: "POST" })
  .validator((input: { url: string }) => {
    const id = parseYouTubeId(input?.url);
    if (!id) throw new Error("That isn’t a YouTube link.");
    return { id };
  })
  .handler(async ({ data }): Promise<YoutubeLookup> => {
    const watch = await fetch(`https://www.youtube.com/watch?v=${data.id}&hl=en`, {
      headers: { "User-Agent": "Mozilla/5.0", "Accept-Language": "en" },
      signal: AbortSignal.timeout(8000),
    });
    if (!watch.ok) throw new Error("YouTube did not return that video.");
    const html = (await watch.text()).slice(0, 2_000_000);
    const direct = detailsFromWatch(html);
    const embed = direct?.title ? null : await oembedFor(data.id);
    const rawDescription = direct?.shortDescription || (await nextDescription(data.id, html));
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
      ...copy,
    };
  });
