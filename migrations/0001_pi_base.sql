-- Hype4Pi — Base Postgres schema for Pi Wallets, Payments (U2A / A2U), NFT Editions & Voting
-- Compatible with PostgreSQL / Neon and embedded PGLite (auto-applied by src/lib/db.ts).
-- Safe to run repeatedly (IF NOT EXISTS).

create table if not exists pi_users (
  uid text primary key,
  username text not null,
  wallet_address text,
  role text not null default 'pioneer' check (role in ('pioneer', 'artist', 'council', 'admin')),
  vote_weight_bonus integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pi_users_username on pi_users (username);

create table if not exists pi_wallets (
  id text primary key,
  user_uid text not null references pi_users (uid) on delete cascade,
  address text not null unique,
  label text not null default 'Primary Pi Wallet',
  network text not null default 'testnet' check (network in ('testnet', 'mainnet')),
  is_multisig boolean not null default false,
  signer_role text,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pi_wallets_user on pi_wallets (user_uid);

create table if not exists nft_editions (
  id text primary key,
  track_id text not null unique,
  title text not null,
  artist text not null,
  artist_uid text references pi_users (uid) on delete set null,
  youtube_url text not null,
  metadata_uri text,
  cover_url text,
  license text not null default 'PiOS-1.0',
  kind text not null default 'Human' check (kind in ('AI', 'Human')),
  status text not null default 'voting' check (status in ('voting', 'minted', 'archived')),
  pool_bps integer not null default 6000 check (pool_bps between 0 and 10000),
  artist_bps integer not null default 2500 check (artist_bps between 0 and 10000),
  platform_bps integer not null default 1000 check (platform_bps between 0 and 10000),
  council_bps integer not null default 500 check (council_bps between 0 and 10000),
  yes_weight integer not null default 0,
  total_weight integer not null default 0,
  total_pool_pi numeric(18, 7) not null default 0,
  mint_txid text,
  minted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_edition_bps_sum check (pool_bps + artist_bps + platform_bps + council_bps = 10000)
);

create index if not exists idx_nft_editions_status on nft_editions (status);

create table if not exists nft_holdings (
  id text primary key,
  edition_id text not null references nft_editions (id) on delete cascade,
  owner_uid text not null references pi_users (uid) on delete cascade,
  share_bps integer not null default 100 check (share_bps between 1 and 10000),
  source text not null default 'cosign' check (source in ('founding_vote', 'artist', 'cosign', 'transfer')),
  txid text,
  acquired_at timestamptz not null default now(),
  constraint uq_nft_holding unique (edition_id, owner_uid)
);

create index if not exists idx_nft_holdings_owner on nft_holdings (owner_uid);
create index if not exists idx_nft_holdings_edition on nft_holdings (edition_id);

create table if not exists pi_payments (
  payment_id text primary key,
  user_uid text references pi_users (uid) on delete set null,
  edition_id text references nft_editions (id) on delete set null,
  direction text not null default 'U2A' check (direction in ('U2A', 'A2U')),
  purpose text not null default 'pool_cosign' check (purpose in ('pool_cosign', 'edition_mint', 'pool_payout', 'tip')),
  amount_pi numeric(18, 7) not null check (amount_pi > 0),
  memo text not null,
  metadata jsonb not null default '{}'::jsonb,
  status text not null default 'created' check (status in ('created', 'approved', 'completed', 'cancelled', 'failed')),
  txid text,
  network text not null default 'testnet' check (network in ('testnet', 'mainnet')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pi_payments_user on pi_payments (user_uid, created_at desc);
create index if not exists idx_pi_payments_status on pi_payments (status);

create table if not exists pi_votes (
  id text primary key,
  edition_id text not null references nft_editions (id) on delete cascade,
  voter_uid text not null references pi_users (uid) on delete cascade,
  direction text not null check (direction in ('up', 'down')),
  weight integer not null check (weight > 0),
  created_at timestamptz not null default now(),
  constraint uq_pi_vote unique (edition_id, voter_uid)
);

create index if not exists idx_pi_votes_edition on pi_votes (edition_id);

create table if not exists pool_payouts (
  id text primary key,
  edition_id text not null references nft_editions (id) on delete cascade,
  recipient_uid text references pi_users (uid) on delete set null,
  recipient_wallet text not null,
  amount_pi numeric(18, 7) not null check (amount_pi > 0),
  approvals_count integer not null default 0,
  required_approvals integer not null default 3,
  payment_id text references pi_payments (payment_id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'signed', 'sent', 'completed', 'failed')),
  txid text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pool_payouts_edition on pool_payouts (edition_id);

create table if not exists pi_ledger_events (
  id text primary key,
  actor_uid text references pi_users (uid) on delete set null,
  edition_id text references nft_editions (id) on delete set null,
  kind text not null,
  title text not null,
  detail text not null,
  ref_id text,
  created_at timestamptz not null default now()
);

create index if not exists idx_pi_ledger_created on pi_ledger_events (created_at desc);
