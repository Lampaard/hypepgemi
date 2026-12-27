import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Disc3, Flame, Landmark, Plus, ShieldCheck, type LucideIcon } from "lucide-react";
import { Toaster } from "sonner";
import { SpecularButton } from "@/components/bits/SpecularButton";
import { HypeProvider, useHype } from "@/lib/hype-store";
import { cn } from "@/lib/utils";
import { ChainView } from "./chain-view";
import { ChartsView } from "./charts-view";
import { CouncilView } from "./council-view";
import { CoverArt } from "./cover-art";
import { DropView } from "./drop-view";
import { CosmosField } from "./motion";
import { FullPlayer, MiniPlayer, PersistentVideoLayer, PlayerProvider } from "./player";
import { VaultView } from "./vault-view";

export type TabId = "charts" | "vault" | "drop" | "chain" | "council";

const TABS: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "charts", label: "Charts", icon: Flame },
  { id: "vault", label: "Vault", icon: Disc3 },
  { id: "drop", label: "Drop", icon: Plus },
  { id: "chain", label: "Chain", icon: Landmark },
  { id: "council", label: "Council", icon: ShieldCheck },
];

function Ceremony() {
  const { ceremony, dismissCeremony, stats } = useHype();
  if (!ceremony) return null;
  const s = stats(ceremony);
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-bg/75 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="mint-title">
      <div className="glass w-full max-w-sm space-y-4 rounded-card p-5">
        <div className="mx-auto size-28 overflow-hidden rounded-2xl">
          <CoverArt track={ceremony} />
        </div>
        <div className="text-center">
          <p className="type-meta font-semibold text-gold">Edition minted</p>
          <h2 id="mint-title" className="type-heading text-2xl">{ceremony.title}</h2>
          <p className="type-body mt-1 text-sm text-muted">
            70% and quorum cleared. {s.pool > 0 ? "The holder pool is open." : "The holder pool starts with the next listen."} A yes that closed the vote keeps a permanent share.
          </p>
        </div>
        <button type="button" onClick={dismissCeremony} className="h-11 w-full rounded-xl bg-cyan font-semibold text-cyan-ink">
          Hold it in the vault
        </button>
      </div>
    </div>
  );
}

function NavButton({
  id,
  label,
  icon: Icon,
  active,
  onChange,
  center,
}: {
  id: TabId;
  label: string;
  icon: LucideIcon;
  active: boolean;
  onChange: (t: TabId) => void;
  center?: boolean;
}) {
  return (
    <SpecularButton
      active={active}
      onClick={() => onChange(id)}
      aria-current={active ? "page" : undefined}
      className="min-w-14 flex-1"
    >
      {center ? (
        <span
          className={cn(
            "flex size-7 items-center justify-center rounded-full",
            active ? "bg-cyan text-cyan-ink shadow-[0_0_12px_rgba(62,240,224,0.45)]" : "bg-surface-2 text-fg",
          )}
        >
          <Icon className="size-4" strokeWidth={2.5} />
        </span>
      ) : (
        <Icon className="size-[18px]" />
      )}
      <span>{label}</span>
    </SpecularButton>
  );
}

function Shell() {
  const [tab, setTab] = useState<TabId>("charts");
  const [pane, setPane] = useState<"charts" | "vote">("charts");
  const { pioneer } = useHype();

  function openVote() {
    setTab("charts");
    setPane("vote");
  }

  return (
    <>
      <CosmosField />
      <div className="relative z-10 mx-auto grid min-h-dvh w-full max-w-6xl lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r border-line px-4 py-6 lg:flex">
        <div className="flex items-center gap-3">
          <img src="/pi-mark.svg" alt="" className="size-11 drop-shadow-[0_0_12px_rgba(62,240,224,0.55)]" />
          <div>
            <p className="font-display text-xl font-extrabold tracking-tight">
              Hype<span className="glow-gold text-gold">4</span>Pi
            </p>
            <p className="type-meta text-muted">@{pioneer.username}</p>
          </div>
        </div>
        <nav aria-label="Main" className="flex flex-col gap-1">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-current={tab === item.id ? "page" : undefined}
              className={cn(
                "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold",
                tab === item.id ? "bg-surface-2 text-cyan" : "text-muted",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </button>
          ))}
        </nav>
        <p className="mt-auto text-xs text-muted">
          {pioneer.mode === "pi" ? "Pi session" : "Sandbox session"} · weight grows with every edition you hold.
        </p>
        <Link to="/terms" className="text-xs font-medium text-muted underline-offset-2 hover:text-cyan hover:underline">
          Terms
        </Link>
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col">
        <main className="flex-1 px-4 pt-5 pb-28 lg:px-8 lg:pb-24">
          {tab === "charts" && <ChartsView pane={pane} onPane={setPane} />}
          {tab === "vault" && <VaultView onVote={openVote} />}
          {tab === "drop" && <DropView onVote={openVote} />}
          {tab === "chain" && <ChainView />}
          {tab === "council" && <CouncilView />}
          <p className="mt-8 text-center text-xs text-muted lg:text-left">
            <Link to="/terms" className="underline-offset-2 hover:text-cyan hover:underline">
              Terms and conditions
            </Link>
          </p>
        </main>
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-6xl lg:pl-[15rem]">
          <MiniPlayer />
          <nav aria-label="Main" className="glass rounded-t-3xl border-b-0 lg:hidden">
            <ul className="grid grid-cols-5 items-stretch gap-1.5 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
              {TABS.map((item) => (
                <li key={item.id} className="flex">
                  <NavButton {...item} active={tab === item.id} onChange={setTab} center={item.id === "drop"} />
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <PersistentVideoLayer />
      <FullPlayer />
      <Ceremony />
      <Toaster theme="dark" position="top-center" />
      </div>
    </>
  );
}

export function AppShell() {
  return (
    <HypeProvider>
      <PlayerProvider>
        <Shell />
      </PlayerProvider>
    </HypeProvider>
  );
}
