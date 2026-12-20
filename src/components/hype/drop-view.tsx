import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { parseYouTubeId } from "@/lib/hype-data";
import { useHype } from "@/lib/hype-store";
import { lookupYoutube } from "@/lib/youtube";
import { ApprovalBar } from "./approval-bar";
import { CoverArt } from "./cover-art";
import { GlitchTitle, PageEnter } from "./motion";

export function DropView({ onVote }: { onVote: () => void }) {
  const { addUpload, uploads, stats } = useHype();
  const [youtube, setYoutube] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!parseYouTubeId(youtube)) {
      setError("Paste a YouTube link. That video is the only stream.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const meta = await lookupYoutube({ data: { url: youtube.trim() } });
      const created = addUpload({
        title: meta.title.slice(0, 80),
        artist: meta.artist.slice(0, 80),
        description: meta.description,
        lyrics: meta.lyrics,
        piosNotice: meta.piosNotice,
        kind: /\bAI\b/i.test(meta.title) ? "AI" : "Human",
        youtubeUrl: `https://www.youtube.com/watch?v=${meta.id}`,
        art: meta.art,
        duration: meta.duration,
      });
      if (!created) {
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

  return (
    <PageEnter className="space-y-6">
      <header>
        <GlitchTitle text="Drop" size="2.4rem" />
        <p className="mt-1 max-w-prose text-sm text-muted">
          The YouTube link is the only thing you submit. The video is the stream. Its description is split into the write-up, the lyric sheet and the PiOS notice.
        </p>
      </header>

      <form onSubmit={(e) => void submit(e)} className="glass space-y-4 rounded-card p-4" noValidate>
        <label className="block space-y-2 text-sm">
          <span className="font-medium">YouTube link</span>
          <input
            value={youtube}
            onChange={(e) => setYoutube(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=…"
            inputMode="url"
            aria-invalid={!!error}
            className="h-12 w-full rounded-xl border border-line bg-surface-2 px-3"
          />
          {error && <span className="text-xs text-danger">{error}</span>}
        </label>
        <button
          type="submit"
          disabled={busy}
          className="h-12 w-full rounded-xl bg-cyan text-base font-bold text-cyan-ink glow-cyan transition-transform duration-150 active:scale-[0.96] disabled:opacity-60"
        >
          {busy ? "Reading the video…" : "Submit to the ring"}
        </button>
      </form>

      {uploads.length > 0 && (
        <section aria-label="Your submissions" className="space-y-3">
          <h2 className="font-display text-xl font-bold">Your submissions</h2>
          {uploads.map((t) => (
            <article key={t.id} className="glass flex items-center gap-3 rounded-2xl p-3">
              <div className="size-14 shrink-0 overflow-hidden rounded-xl">
                <CoverArt track={t} />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <p className="truncate font-semibold">{t.title}</p>
                {stats(t).minted ? <p className="text-xs font-medium text-gold">Minted edition</p> : <ApprovalBar stats={stats(t)} />}
              </div>
            </article>
          ))}
          <button type="button" onClick={onVote} className="h-11 w-full rounded-xl bg-surface-2 text-sm font-semibold">
            See the vote ring
          </button>
        </section>
      )}
    </PageEnter>
  );
}
