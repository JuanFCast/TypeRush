# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> **Sync note:** keep this file matching reality. It was badly stale once (it described a
> typing-only game with "Celo/wallet/Supabase intentionally cut" — the OPPOSITE of the truth).
> If the architecture changes, update this file in the same commit.

## What This Is

**TypeRush Mini** is a casual **mobile typing game with real stablecoin prizes**, living inside
**MiniPay** (Opera's wallet) on **Celo Sepolia (testnet)**. Styled after daily-reward games like
Nerdos.fun. From a home **lobby** the player picks a mode (`es` / `en`) and a challenge, then types a
passage against a 45-second timer. The app measures **WPM, accuracy, errors, corrections and score**.
The **whole UI is bilingual (es/en)** — see "Interface language" below; do not add Spanish-only copy.

There are two ways to play a challenge:
- **Gratis:** one free ranked attempt per mode per day.
- **Pagado:** once the free attempt is used, pay the entry — **0.10 USDC** *or* **500 COPm** (the player
  chooses the currency) — which splits 50/50 (half to the dev wallet, half into a growing **prize pool**).
- ~~The **#1 by score** wins~~ — since round **20798** (opens 2026-12-10, 7 p.m. Colombia) the pool is
  **drawn among paid races** (see "Daily draw" below). Earlier rounds kept the top-score rule.

This is **live and working end-to-end inside MiniPay on Celo Sepolia**: real payments, growing pools,
daily payout to the winner, all on-chain. The leap to **mainnet** is the main pending work (see below).

## Running Locally

```powershell
npm install   # first time only
npm run dev    # http://localhost:3000
```

Build / type-check: `npm run build`. Lint: `npm run lint`.
**Run `npm run lint` then `npm run build` before every commit; commit only when both pass.**
Commit messages in English, explained to the user in Spanish; always add the Claude co-author trailer.

Test inside MiniPay: needs HTTPS + a real device (`npx ngrok http 3000`), MiniPay Developer Mode +
Use Testnet → Load Test Page with the HTTPS URL. MiniPay testnet = Celo Sepolia (chainId 11142220).

## Stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript** · **Tailwind CSS v4** (dark theme)
- Fonts: **Sora** (identity + UI, 800 for the wordmark) + **JetBrains Mono** (typing passage and
  numeric data only — it is NOT a brand font), via `next/font`.
- Wallet via **ethers v6** + the injected `window.ethereum` (MiniPay). No SDK; no message signing.
- **Supabase** (publishable key in the client; service-role only in scripts/CI) for profiles, ranking
  and prize bookkeeping.
- Single brand color (Celo green `#00d18f`) over dark neutrals.

## Architecture

```
app/
  layout.tsx   — fonts + metadata + viewport (mobile)
  page.tsx     — "use client"; lobby + game status (idle → countdown → racing → finished)
  globals.css  — Tailwind + @theme tokens + per-char highlight classes
  api/plays · api/results · api/ranking/round · api/cron/settle-v3 — V3 play + ranking + settle
  perfil/estadisticas/page.tsx — public global stats (server component)
  terminos/page.tsx · privacidad/page.tsx — ToS + Privacy (server, es/en, no client JS)
components/
  lobby/HomeLobby · DailyChallengeCard · LeaderboardPreview · HowToPlay
  draw/PrizeTicket · PrizePanel · DrawExplainer · DrawHolders · DrawProof — the pot and its draw, explained
  season/SplashFiestas · Snow · SeasonToggle · SeasonSync — Christmas mode
                 — Jugar: ONE daily-challenge card (prize, mode, challenge, PlayV3Button, top 3)
  brand/BrandLockup · TypeRushBolt · icons — logo, wordmark and the SVG icon set
  CountdownScreen · RaceScreen · TypeField · Track · StatBlock — the race
  ResultScreen · RoundRanking · FullRanking — result and the live ranking
  PlayV3Button · ClaimBanner (V2 residual PULL) · AppShell · BottomNav · LanguageToggle
  stats/StatsTile · StatsCard · PlaysChart — the public stats page
  profile/ProfileStatsLink — its entry point inside Perfil
  legal/LegalPage — shared frame for ToS + Privacy
  profile/ProfileLegal — Terms · Privacy · Support links inside Perfil
  profile/ProfileAbout — "Acerca de": what TypeRush is, who makes it, the contract link
hooks/
  useTypeRush.ts     — game state machine (idle → countdown → racing → finished)
  useModeRanking.ts  — live ranking of the open round (via /api/ranking/round → v3_results)
  usePrizePools.ts   — on-chain pools (V3 if enabled, else V2) + countdown to the close
lib/
  i18n/          — UI language: index.ts · dictionary.ts · client.tsx · server.ts
  game.ts        — pure logic: computeStats + per-challenge localStorage best score
  passages.ts    — modes (es/en) + challenges + clauses + buildPassage
  contractsV3.ts · playV3.ts · poolsV3.ts · settleV3.ts — GameV3 (juego activo)
  gameV2.ts      — residual: ClaimBanner + PAY_CURRENCIES / entryLabel
  gamePeriod.ts  — daily window (7 p.m. Bogota, PERIOD_RESET_HOUR=19)
  winners.ts · leaderboard.ts · history.ts · roundRanking.ts
  stats/aggregate.ts · stats/publicStats.ts — public stats: pure formulas + server loader
  legal.ts       — ToS + Privacy text (es/en) + SUPPORT_EMAIL / SUPPORT_TELEGRAM_URL
  deeplink.ts    — MINIPAY_ADD_CASH + outboundLinkProps (no new window inside MiniPay)
  preflight.ts · walletErrors.ts — entry+fee balance check · wallet errors by code (both pure)
  wallet.ts · walletSession.ts · operator.ts · supabase.ts
  player.ts · playerProfile.ts — local player id/name + Supabase profile / alias / wallet
scripts/
  settle-v3.mjs · seed-v3.mjs — robots V3
  close-day-v2.mjs · seed-day-v2.mjs — residual V2 (pozos/claims pendientes)
contracts/      — Foundry: TypeRushGameV3 (live) + GameV2 + legacy PayToPlay*
supabase/       — SQL to apply by hand in the Supabase SQL editor (NOT auto-run)
  gamev3.sql · v3_only.sql · winners_history.sql · public_stats_v3.sql · …
  functions/seed-day · close-day — robots V2 residual (pg_net)
.agents/        — celopedia-skill (Celo/MiniPay knowledge)
```

### Scoring (`lib/game.ts`)

```ts
mistakePenalty = Math.max(0.7, 1 - mistakeCount * 0.03)              // soft, up to −30%
score = Math.round(wpm * accuracy * progress * mistakePenalty * 100) // wpm = (correctChars/5)/min
```
Best score is stored **per challenge** in `localStorage` (`typerush.best.v3.<challengeId>`). Finished
ranked races are also saved to Supabase `match_results` for the daily leaderboard.

### ⚠️ GameV2 / Celo MAINNET (2026-07-05) — supersedes much of the section below

The game moved to **`TypeRushGameV2` @ `0x22bda890153f9217ABf2F5B493c2B6E06b8c9336` on Celo
MAINNET (42220)**, paid in **USDT (0.10) or COPm (500)**, split 80/20 pool/protocol, **PULL model**
(the winner claims from the app via a ClaimBanner; nothing is pushed). Roles are separated:
owner=Owner Admin `0xe953…` (cold), operator=Operator Bot `0xc91A…` (only closes days),
treasury=Treasury Fees `0xA593…`, funder/seeder=`0x46d5…`. Client wiring lives in `lib/gameV2.ts`.
Nightly robots (Colombia time): **8:02 p.m. seed** (top-up floor 1 USDT + 1500 COPm per mode,
today+tomorrow, **only for modes whose just-closed round had players** — see below) and
**8:05 p.m. close** (register winner with `rollDay`). Primary trigger =
**Supabase pg_cron → Edge Functions `seed-day` / `close-day`** (`supabase/gamev2_robots.sql`);
GitHub Actions workflows run as idempotent BACKUP at 8:32/8:35 p.m. (GitHub cron is unreliable).
Prize states in Supabase: pending → registered → claimed (or rollover), see `supabase/gamev2_prizes.sql`.
The section below describes the RETIRED Sepolia/PayToPlayMulti system (its auto-payout was turned
off 2026-07-05); `lib/payToPlay.ts` / `lib/prizePool.ts` are orphaned.

### Conditional seeding (2026-08-02) — no money added to rounds nobody played

**The pot no longer grows on its own when nobody plays.** The floor enters as a *pre-seed of
tomorrow*, and at 8:05 `close-day` rolls the closing day's pot on top of it — so an idle mode gained
a whole floor **every night** with zero competitors. Confirmed in production: days 20657→20660 rolled
1 → 2 → 3 → 4 USDT without a single player.

`seed-day` (and its `scripts/seed-day-v2.mjs` mirror) now asks Supabase **which modes had players in
the round that just closed** — `match_results` in `[period start, period end)`, the same source that
decides the winner, so a free attempt counts — and seeds only those. A mode with no players gets
nothing: `rollDay` still moves the *same* pot forward, so the prize stays exactly as it was until a
valid round with players happens. Per mode, so `es` can be seeded while `en` is skipped (that is the
real day-20656 case).

Nothing else changed: not the close, not the rollover, not who wins, not what they claim.
**If Supabase can't be read the seed is SKIPPED, never forced** — under-seeding self-heals on the next
run (the model is "top up to the floor"), over-seeding cannot be undone.
⚠️ The GitHub Actions backup now needs `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`
(already added to `.github/workflows/seed-day.yml`; the secrets already existed for close-day).

### Winners history (added 2026-08-02) — READ-ONLY

Public list of closed rounds (one per period + mode) — winner, mode, prize, date, tx link. It lives
as a **"Ganadores" sub-tab inside the Historial tab** (the other sub-tab, "Tus partidas", is the
unchanged local `localStorage` history). Modelled on avispate.fun's `round_settlements` → `/api/history`
→ `WinnersHistory` chain, adapted to TypeRush's existing tables.

- **Source of truth:** `prize_payouts` — the already-persisted settlement record, NOT the live ranking
  and nothing from the device. `lib/winners.ts` pages it client-side with the publishable key
  (`SELECT` was already public), newest first, asking for `limit + 1` rows to know if there's a next page.
- **Payout state** is derived from `status`, never assumed: `claimed`/`sent`/`completed` → *Cobrado*,
  `registered` → *Por cobrar*, `rollover` → *Pozo acumulado*, anything else → *Cerrando*.
  Tx link prefers `claim_tx`, else `rolled_tx`, else legacy `tx_hash`. Wallets are shown **shortened**.
- **Prize amount** is the one thing `prize_payouts` didn't store, because on-chain `poolOf` returns 0
  once the winner claims. `supabase/winners_history.sql` adds `prize_usdt_units` / `prize_copm_units`
  (`numeric(78,0)` — COPm's 18 decimals overflow bigint) and **close-day snapshots the pool right
  before `rollDay`**, in a try/catch that can never block the close. For rounds that closed before
  this existed, the UI falls back to reading `poolOf` on-chain, but ONLY for `registered` rows (in
  `claimed`/`rollover` ones the pool is legitimately 0, and showing that would be a lie).
- Past rounds were backfilled from the contract's own events with
  **`scripts/backfill-prize-amounts.mjs`** (one-shot, idempotent; dry run by default, `--write` to
  apply). `PrizeClaimed` / `PoolRolledOver` carry the exact amount forever, so nothing was lost. It
  reads logs from **Blockscout**, not Forno — Forno caps `eth_getLogs` at 5 000 blocks (~83 min of
  chain), Blockscout pages the whole contract history in ~8 requests. It only ever writes those two
  columns. All 37 mainnet rounds (days 20639–20666) recovered, 0 unrecoverable.
- The select casts the amounts with **`::text`**. Without it PostgREST sends `numeric` as a JS
  number and COPm's 18 decimals arrive as `1.5e+21` — lossy, and `BigInt()` rejects that string, so
  the amount would silently render blank.
- Only rows with a non-null `onchain_day` are listed, i.e. GameV2 mainnet rounds. That drops the 19
  legacy `sent` rows of the retired **Sepolia** auto-payout (testnet money, no on-chain day) and the
  still-open round of the current day.
- If `winners_history.sql` hasn't been run yet, the query 42703s and **retries without those two
  columns**, so app and SQL can be deployed in any order (history works, just without amounts).
- ⚠️ **To deploy:** (1) run `supabase/winners_history.sql` in the SQL editor; (2) redeploy the
  `close-day` Edge Function (paste `supabase/functions/close-day/index.ts`) so new rounds get the
  snapshot. Its backup mirror `scripts/close-day-v2.mjs` has the same change — keep both in sync.

### ⚠️ GameV3 deployed to mainnet, closing at 7 p.m. (2026-08-06) — read this first

**`TypeRushGameV3` @ `0xD8287809e0D68E7e50D0D962f11Eb72150F48d39`, Celo mainnet, verified.**
Deployed by the Funder `0x46d5…8C18`; owner `0xe953…7058`, operator `0xc91A…b514`, treasury
`0xA593…9609`, fee 20 %. The Owner Admin already signed the four start-up calls, so the two modes
are enabled on-chain at **0.10 USDT / 300 COPm** (`entryAmountOf`, unchanged — see the COPm note
below: the app itself only sells the USDT entry since 2026-08-12).

- **The day now closes at 7 p.m. Colombia**, not 8. On-chain that is `DAY_OFFSET = 0` — 7 p.m.
  Colombia *is* midnight UTC, so the offset disappears. It is a `constant`: **the closing hour
  cannot be changed without deploying another contract.** That is exactly why the previous V3 was
  replaced. Four things must agree or ranking and prize stop describing the same day:
  `DAY_OFFSET` (contract) · `PERIOD_RESET_HOUR=19` (`lib/gamePeriod.ts`) · `reset_hour_bogota=19`
  (`supabase/daily_reset.sql`) · the Vercel settle crons at `10/25/45 0 * * *`
  (00:10 / 00:25 / 00:45 UTC = 7:10 / 7:25 / 7:45 p.m. Col).
- ⚠️ **V2 and V3 day numbers are no longer comparable** — same integer, different boundary.
- ⚠️ **The abandoned V3 `0xEca5C8073d75212b2d43eDe464d67137159E529D`** (8 p.m.) still holds
  **0.10 USDT stranded in day 20670, mode `es`**. Pot money can only leave via `settle` to someone
  who played, so recovering it is rollover → play → settle. Nothing else is in there.
- **Seeding robot V3** (`scripts/seed-v3.mjs` + `.github/workflows/seed-v3.yml`, hourly): completes
  each mode up to the floor **0.30 USDT** (COPm dropped 2026-08-12, see below) after the previous
  day is `settled`. Top-up only — running twice cannot accumulate. Signs with the Funder
  (`PRIVATE_KEY`), never the Operator. Off until `GAMEV3_SEED_ENABLED=1`. Idle modes that rolled
  over already sit at the floor → aporte 0.
- ⚠️ **COPm retired at the product level (2026-08-12) — the contract wasn't touched.** New games are
  USDT-only: the lobby only offers USDT, `seed-v3` only seeds USDT, and `/api/plays` rejects any
  *paid* play whose on-chain token isn't USDT (free plays are unaffected). This is a product-level
  cut, not a contract one — `entryAmountOf(COPm)` is still 300 and the contract still accepts it if
  called directly. Three lists now do different jobs and must NOT be merged:
  - **`GAME_TOKENS`** (`lib/contractsV3.ts`) — untouched, still USDT+COPm. `lib/settleV3.ts` builds
    `settle()`/`rollover()`'s token list straight from this, and `settled[day][modeId]` can never be
    re-processed once true — trimming this would strand any COPm pool that ever appeared, forever.
  - **`PAY_CURRENCIES`** (`lib/gameV2.ts`) — also untouched, still USDT+COPm. `ClaimBanner`
    (`findClaimablePrizes`/`claimPrize`) needs both to keep detecting and claiming V2-era COPm
    prizes that were already won.
  - **`ENTRY_CURRENCIES`** (`lib/gameV2.ts`, new) — a USDT-only filter of `PAY_CURRENCIES`. This is
    the one thing that actually changed: it's what `PlayV3Button.tsx`'s picker offers, and what
    `hooks/usePrizePools.ts`'s lobby card displays (that hook filters `GAME_TOKENS` to USDT for
    *display* only — the underlying pool read still checks both tokens).
  Current on-chain state (verified 2026-08-11): COPm prize pools are 0 in both modes; the only COPm
  the contract holds is ~60 units of unclaimed `protocolAccrued` fee (not a prize pool).
- ⚠️ **Celoscan's V1 verify endpoint is dead.** `foundry.toml` now points at Etherscan API V2
  (`https://api.etherscan.io/v2/api?chainid=42220`); without the `chainid` in the query forge fails
  with "Missing chainid parameter".
- Still pending to reach players: `supabase/daily_reset.sql` re-run by hand, the pots seeded, and
  the public flags `NEXT_PUBLIC_GAMEV3_CONTRACT_ADDRESS` + `NEXT_PUBLIC_GAMEV3_ENABLED=1` with a
  redeploy. Private env before public, always.

### Wallet layer & GameV3 (added 2026-08-03) — the design; see the section above for what shipped

**The frontend still plays against V2.** `TypeRushGameV3` is written, tested (55
tests) and *not deployed*; `lib/contractsV3.ts` `isV3Enabled()` needs BOTH
`NEXT_PUBLIC_GAMEV3_ENABLED=1` and a deployed address before anything switches.
V2 still holds pots that must be won by real players first — see
`contracts/RUNBOOK-V3.md` for the audited numbers and the shutdown plan.

- **V3 pays PUSH.** The operator calls `settle(day, mode, winner, tokens)` and the
  prize leaves for the winner's wallet in that transaction. No `claim()`. `settle`
  requires `played[day][mode][winner]`, so a compromised operator cannot pay a
  wallet that never played. `rollover` moves a pot forward untouched, which is how
  a mode with no players keeps its prize without new money being seeded.
- **The free daily play is on-chain in V3.** The contract decides free vs paid,
  not the database. That means every play needs gas — including the free one.
- **Identity: `lib/identity.ts` (server only).** Resolution is `privy_id` →
  `wallet_address` → legacy `player_id`. Recognising an old profile by wallet
  writes `privy_id` onto it. ⚠️ The wallet index is NOT unique: production has one
  wallet with two profiles (test residue), so a unique index would break the
  migration. `pickBest()` breaks ties (has privy_id, then newest `updated_at`).
- **Privy is optional.** Without `NEXT_PUBLIC_PRIVY_APP_ID` the Privy layer is not
  mounted and the app runs on external wallets + MiniPay. Privy state is read via
  `usePrivySession()` (a context), never `usePrivy()` directly, because calling it
  outside the provider throws and conditioning the hook would be worse.
- **Gas has one decision point, `lib/feeCurrency.ts`:** MiniPay always pays in
  USDT (its CELO is 0 by design), a wallet with CELO pays normally, a wallet with
  little CELO but some USDT falls back to CIP-64, and when none work it returns
  `none` so the UI can explain instead of spinning.
- **Welcome gas** (`/api/welcome-gas`): 0.1 CELO once per *embedded* wallet.
  **No captcha and no extra third party** — Avíspate doesn't use one either, and
  the owner has no Cloudflare account. What guards it: a server-verified Privy
  session, the address read **from Privy on the server** and never from the
  request body, one delivery per address (primary key), a prior balance check,
  the row reserved *before* the transfer so two tabs cannot both pay, an IP limit
  (hashed, never stored raw) and a global daily spend cap. The amount is small
  enough (0.1 CELO ≈ 0.03 USD) that the capped worst case costs pocket change.
- **One Operator wallet does both gas-spending jobs** (`lib/operator.ts`), same
  as Avíspate: the welcome gas *and* `settle()`/`rollover()`. There is no
  separate welcome-gas wallet. Official variable: **`OPERATOR_PRIVATE_KEY`**
  (`GAMEV3_OPERATOR_PRIVATE_KEY` and `OPERATOR_KEY` are accepted as legacy
  fallbacks so existing environments don't break — don't duplicate the key).
  ⚠️ **If the Operator runs dry, both stop, and the bad one is `settle()`: a
  winner goes unpaid.** `warnIfLowBalance()` logs an error below
  `OPERATOR_MIN_CELO` (default 5) from both call sites. It is an alert only —
  it never blocks a send and never tops up. Other roles stay separate: Funder
  only seeds pots, Treasury only *receives* fees and its key never lives in the
  app, Deployer only deploys.
- **`supabase/gamev3.sql`** is additive and idempotent: `welcome_airdrops`,
  `v3_plays` (PK = tx hash → retries can't double-register), `v3_results`,
  `v3_settlements` (PK = day+mode → the robot can't pay twice; states
  pending/processing/paid/failed/rollover with attempts and last_error). Amounts
  are `numeric(78,0)` — COPm's 18 decimals overflow bigint.
- `@x402/core` · `@x402/evm` · `@x402/svm` stay as direct deps even though
  TypeRush never imports them: they are optional peers of `@coinbase/cdp-sdk`
  (RainbowKit → wagmi → baseAccount), and without them Turbopack fails the
  Vercel build with "Module not found: Can't resolve '@x402/…'".

### V3 play flow — wired, behind the flag (2026-08-04)

With V3 **every** race is a signed transaction, free ones included, and the
contract decides which. The flow is: `usePlayV3().play()` signs → `/api/plays`
verifies the receipt **on-chain** and only then issues the canonical passage →
race → `/api/results` recomputes the score against that stored passage.

Three things carry the weight, and each closes a different hole:

- **`/api/plays` trusts nothing but the hash.** It reads the receipt, and only
  accepts a `PlayRecorded` log emitted by *our* contract address. Without that
  check anyone could deploy a contract that emits the same event and play free
  forever. Player, day, mode and free/paid all come from the log, never the body.
- **The passage is issued server-side and stored** in `v3_plays.passage`, so
  `/api/results` scores against text the browser never chose. Same clamps as V2:
  WPM ceiling, typed can't exceed the passage, elapsed clamped to the race
  length, and the play expires.
- **Idempotency is keyed on the transaction.** `v3_plays.tx_hash` is the primary
  key and `v3_results.tx_hash` is unique, so a client retry — routine when
  MiniPay's webview suspends — cannot register two races or two scores. A resend
  returns the *stored* result, so it can never improve a score.

Cancelling the countdown does **not** refund a V3 play: the chain already
charged it. The reference is dropped so the next attempt can't reuse a hash that
already has a result.

⚠️ **`supabase/gamev3.sql` gained section 6** (`passage`, `started_at` on
`v3_plays`) and must be re-run. It's additive and idempotent.

Production still plays V2. `PlayV3Button` only renders when `isV3Enabled()`, and
that needs both the flag and a deployed address.

### ⚠️ One door to the ranking (2026-08-09) — supersedes the two sections below

**The ranking and the prize described different people, and it was fixed by
removing the second path, not by adding a check.**

The app plays V3 (every race is a signed transaction), but the V2-era Edge
Functions `start-run` / `submit-run` were still deployed, open to the internet
and with **Verify JWT off**. Anyone could ask for a passage and post a result:
`submit-run` inserted straight into `match_results` with the service role, and
the live ranking read that table. Those races can never win — `settle()` requires
`played[day][mode][winner]` on-chain and the robot reads `v3_results` — so the
screen was promising a competition the chain didn't recognise. Six such races
landed on 2026-08-09 alone, each from a profile created ~50 s earlier, with no
wallet, 100 % accuracy, and an alias encoding the mode (`E…`→es, `T…`→en).

- **The live ranking now reads `v3_results` by `onchain_day`** via
  `/api/ranking/round`, the same table, day and order as `lib/settleV3.ts` —
  it imports `rankCandidates` from the robot rather than copying it, because two
  orderings that merely look alike eventually diverge. The day comes from
  `currentDay()`, never the phone's clock. `lib/roundRanking.ts` holds the two
  decisions worth testing: `bestPerWallet` (one row per person, their best race,
  so the #1 shown is the one `settle` pays) and `opaqueId` (**no wallet ever
  reaches the browser**; who played is public on-chain anyway, so the id only
  keeps addresses out of the payload).
- **`supabase/v3_only.sql` closes it at the database.** `match_results.tx_hash`
  (nullable — V2's five months of history keep NULL and keep working) plus a
  BEFORE INSERT trigger requiring a `tx_hash` that exists in `v3_plays`.
  **Triggers are not bypassed by the service role**, so even a still-deployed
  `submit-run` cannot write an eligible row. ⚠️ Deploy in two steps: section 1
  (column) → app → section 2 (trigger); the middle order is what breaks the
  history mirror. Nothing is deleted: the 6 races and the `runs` table stay as
  evidence.
- **`match_results` is now archive only**, for Perfil and Historial.
  `/api/results` still mirrors into it, with the tx hash.
- **The legacy frontend path is gone**, not hidden behind a flag: `lib/runs.ts`,
  `onPlay`, `onPayAndPlay`, `onStartPaid`, `startRunFor` and the `submitRun`
  branch of `useTypeRush` were deleted. Safety no longer depends on
  `NEXT_PUBLIC_GAMEV3_ENABLED` being set correctly. **`PlayV3Button` never
  returns `null`** — without the contract configured it says so and disables
  itself; returning null left the lobby with no button at all, which is exactly
  how it looked in local dev.
- **The alias is optional now.** V3 identity is the signing wallet; without an
  alias you appear as `0x1234…abcd`. `AliasModal` opens from a link in the card,
  and reads `localStorage` in an effect (reading it during render desynced SSR
  and caused a hydration error).
- **MiniPay with 0 USDT** used to sign and get an unreadable wallet error. The
  gas decision moved to `lib/gasChoice.ts` (pure, fully tested) and returns
  `none` so the UI can explain. Ante la duda it never blocks.
- ⚠️ **e2e lost the race/countdown/result coverage** and it is not faked: with
  no wallet in headless Playwright there is no way to start a race, and adding
  one would mean rebuilding the hole. 114/114 checks pass on what remains.

### V3 gets seen: ranking mirror + an honest CTA (2026-08-05)

Two gaps found while auditing V3 for launch. Neither touches settlement: the
robot still decides on `v3_results` only.

- **`/api/results` now mirrors each result into `match_results`.** The prize and
  the screen read different tables on purpose — the robot needs the row tied to
  the transaction hash, the live ranking (`lib/leaderboard.ts`) and Perfil
  (`/api/me/stats`) read the table that already holds V2's history. Without the
  mirror a V3 race registered and paid correctly while **the ranking showed
  nobody and the profile showed zero**. Identity: profile `player_id` when there
  is one, else the profile found by wallet, else **the wallet itself** as
  `player_id` (stable, unique, and what the contract recognises) with a
  shortened alias. `/api/me/stats` applies the same fallback. ⚠️ Accuracy goes in
  as a FRACTION here (`v3_results` stores a percentage) or the UI reads "9700 %".
  The mirror can never fail the request: the race was already charged on-chain
  and `v3_results` is already saved, so a failure is logged and swallowed.
- **`PlayV3Button` asks the contract, not the database.** It reads
  `hasFreePlay(mode, wallet)` and only says "Jugar gratis" when the chain says
  so; otherwise it shows the real entry price. While the read is pending it says
  "Verificando…" — `resolveEntryState()` in `lib/playV3.ts` encodes that rule and
  is unit-tested. The free play still costs gas, so it reads **"Sin costo de
  entrada · solo gas de red"**. The currency chips only appear when there is
  something to charge, and the card's own Supabase-based entry line is hidden
  whenever the V3 CTA is present — two sources for the same claim end up
  contradicting each other right before charging someone.

- **The prize block reads whichever contract is actually being played.**
  `usePrizePools` picks its source from `isV3Enabled()`: V3's pot via
  `lib/poolsV3.ts` when V3 is on, V2's exactly as before when it is off — never
  both. The day comes from the contract's own `currentDay()`, not the phone's
  clock. `fetchPoolsV3` returns **both token amounts or none**: half a read
  would display a smaller prize than there is. The hook now has three honest
  states — `loading` (nothing shown), `error` (message + Reintentar, and *no*
  zero, because a zero would be an invented figure) and `ready` (an amount,
  including a legitimate 0 on a round nobody has played). A refresh failure
  never wipes a pot already on screen.

### Three sections, one route each (2026-08-03)

Navigation is **Jugar `/` · Historial `/historial` · Perfil `/perfil`** and nothing
else. The old single-page tab shell is gone, and with it `HistoryScreen`,
`RankingScreen`, `ProfileScreen` and `WinnersHistory`. **Ranking has no tab of its
own on purpose** — the live one belongs inside Jugar and the player's position
inside Perfil; a separate tab meant leaving the game screen to see something that
matters while playing.

- `AppShell` is the common frame (header + `BottomNav` on mobile). `chrome={false}`
  during the race: no navigation to steal a tap mid-countdown.
- ⚠️ `<main>` carries **`overflow-x-clip`, not `hidden`**: the home halo is 130 %
  wide and caused 41 px of horizontal scroll on 360 px screens. `clip` trims it
  without creating a scroll container, so the lobby's `lg:sticky` column survives.
- `/api/history` merges `v3_settlements` with `prize_payouts`. The display name is resolved from
  the **current** `player_profiles` alias by wallet (`lib/historyNames.ts`), not the frozen
  `winner_alias` / `player_name` at settlement — same principle as Avíspate. Missing profile →
  shortened wallet. Historical wallet/score/prize/tx are never rewritten.
- The settlement robot is `lib/settleV3.ts` + `/api/cron/settle-v3` (Vercel 00:10/25/45 UTC) +
  `scripts/settle-v3.mjs` + GitHub backup `settle-v3.yml` (01:10 UTC). **Dry-run is the default**;
  `--live` also needs `GAMEV3_CRON_ENABLED=1`. States: pending/processing/broadcast/paid/failed/
  rollover/skipped_no_players. `broadcast` is the important one — a transaction
  that went out without a receipt is NOT a failure, and treating it as one would
  pay twice on retry. Before retrying it reads `settled()` from the contract,
  which is the last word over the database.
- Domain lives in `lib/site.ts`. Every user-facing URL is built on typerush.fun;
  the Vercel URL stays authorised but is never generated (`metadataBase`).
- `npm test` (19 unit, no deps) · `npm run test:e2e` (104 checks over 4 suites) ·
  `npm run report:dupes` (read-only, never writes).

⚠️ Production has one wallet with two profiles. `scripts/dedupe-report.mjs`
prints the merge SQL but **must not be run automatically** — merging decides
whose history survives.

### Avíspate-style redesign (2026-08-05) — layers 1–4 + 6/7 partially done

Following `docs/BRIEF_DISENO_TYPERUSH.md`, TypeRush now
uses Avíspate's structure and rhythm with TypeRush's own identity. **No game logic, contract,
payment or database rule was touched** — only composition, tokens and copy.

- **Tokens** (`app/globals.css`): palette derived from the logo — electric green `#02cf83`
  (marks/decoration ONLY, 1.9:1 on the light background), deep green `#008558` for buttons and for
  every piece of brand-coloured TEXT, `--color-base-dark #11231d` (the icon's pedestal, used as the
  prize block's background), soft `#ddf7ec`. **`text-brand` was swept to `text-brand-deep`
  everywhere**: with the new electric brand, brand-coloured small text would fail AA.
- **App scale**: `--app-w` / `--app-pad` (100 % → 680 px → 920 px) live in plain `:root` blocks, NOT
  in `@theme` (theme tokens can't change per breakpoint). `--stack-w` 720 px is Historial's list,
  `--read-w` 560 px is Perfil's column. Header, main and bottom nav all read `--app-w`, so the three
  sections cannot drift apart.
- **Shell**: header is a 3-column grid with equal sides (ES/EN pill · brand · sound), so the
  wordmark is really centred. The desktop header nav is GONE: `BottomNav` now shows at every width.
- **Jugar is one screen.** `ModeHome` (marketing landing) and `ChallengeLobby` (second step) were
  deleted; mode and challenge are compact controls inside `DailyChallengeCard`. `SessionCard` was
  removed from the lobby too — identity and wallet live in Perfil.
- **One CTA.** ⚠️ Stale as of 2026-08-09/2026-08-12: `EntrySheet` no longer exists — the currency
  picker (USDT-only since 2026-08-12) is inline inside `PlayV3Button.tsx` itself, shown only when
  the free attempt is used.
- **`RaceDemo` moved into `HowToPlay`**, which opens automatically on the first visit
  (`typerush.howto.v1` in localStorage) and is reopenable from "Cómo jugar".
- ⚠️ **e2e suites assert the UI copy**, so they were updated with it: markers are now "reto diario" /
  "daily challenge", the bottom bar is expected at ALL widths, and every context pre-sets
  `typerush.howto.v1` (an auto-opening dialog would intercept the clicks). 123/123 pass.
- **Countdown / race / result** follow the same system: the bolt is the track marker (it was a
  generic runner) and the watermark behind the 3·2·1, the confetti only uses palette colours, and
  the result's primary CTA reads the REAL entry state — "Jugar otra vez" only when a free attempt
  is actually left, otherwise "Volver al reto" plus the real price. Its secondary action is now the
  round's ranking: "volver al inicio" pointed at the screen you were already on.
- ⚠️ **`tests/e2e/money.mjs` checks the thousands separator in Historial, not in the day's pot.**
  With automatic seeding off, a freshly opened round legitimately reads 0 and a zero proves no
  formatting. Paid prizes do carry real thousands (1.500 COPm / 1,500 COPm).
- **Historial and Perfil** close the pass: Historial is a single centred 720 px list with a short
  lead, Perfil a 560 px column with the bolt as avatar, the address NOT shown at all since 2026-10-25 (see "MiniPay review rules" below), and the **"Idioma de
  la app" block back** (it existed before the three-route refactor and was lost in it). The round
  card already showed WPM/accuracy where they exist — V2 never stored them, and printing a 0 would
  be a lie, so those rounds show points instead.
- **Deliberately NOT built**: `/stats`, `/terminos` and `/privacidad`. The brief lists them, but
  TypeRush has no such routes and inventing screens to fill a slot is exactly what it forbids.

### Public stats page (added 2026-08-23) — `/perfil/estadisticas`

Global, aggregated figures for the whole game — today's round, players, races, economy, on-chain —
**public** (no wallet, no Privy session) and complete in ES/EN. It lives under `/perfil` so the
Profile tab stays active via `activeTab`'s prefix match; **the bottom nav still has three
destinations**. Perfil already shows personal stats from `/api/me/stats`, so this is deliberately
NOT a second personal screen. No game logic, contract, payment or database rule was touched.

- **Server component.** The service-role key and the Celo RPC stay on the server; the browser gets
  only aggregates. **No wallet, alias, email or individual row is ever emitted** — who played is
  already public on-chain, but this page has no reason to print a roster.
- **The day comes from `currentDay()`**, never a clock. If the chain fails, `day` is `null` and
  every round-scoped metric disappears instead of being recomputed against the server's time, which
  would show the wrong round for an hour every night.
- **A failed read is `null`, never 0.** `availability.database` / `.chain` fail independently, so a
  dead RPC does not erase the Supabase figures and vice versa. Copy distinguishes three states:
  "No disponible" (could not ask), "Aún sin datos" (asked, no sample yet — e.g. a retention cohort
  that has not had N days to return) and a real 0. ⚠️ The first version of this page rendered 0 when
  Supabase was down; that reads as "the game is empty" and was the one real bug found in review.
- **One definition per metric.** The formulas are pure functions in `lib/stats/aggregate.ts` with
  unit tests (`tests/public-stats.test.mjs`). `supabase/public_stats_v3.sql` adds **indexes only**,
  no aggregation RPC: duplicating retention in PL/pgSQL would leave the copy untested, and two
  definitions that merely look alike diverge. That file is **optional** — the page works without it.
- **Reads are paginated** (1000/page, PostgREST's cut) with a `MAX_ROWS = 50 000` ceiling. If it were
  ever hit, the page marks `truncated` and hides all-time totals rather than reporting them short,
  which would look like a drop in players. That ceiling is the trigger to move the aggregation into
  Postgres — the SQL file says how.
- **Deliberately not shown.** `usdtIn` (entry volume) needs the entry price in force for each
  historical race and those events are not indexed; using today's price for all history would assume
  it never changed. No P&L either: with rollovers, subtracting prizes from fees attributes the cost
  to the wrong day. Both absences are explained in the page's own methodology block.
- **Money is USDT only.** COPm is named exactly once, in the methodology, to say it is no longer an
  entry. No amount is ever rendered in it and the two are never summed — `tests/e2e/stats.mjs`
  asserts on *a figure next to* "COPm", not the bare word, so the explanatory note stays legal.
- The 30-day chart is plain CSS with a `sr-only` list carrying each day's exact numbers. **No
  charting dependency** — Chart.js/Recharts would outweigh the whole page.
- ⚠️ `lib/contractsV3.ts` gained `protocolBps` and `entryAmountOf` to `GAMEV3_ABI`. Both are public
  state vars, so Solidity already generates the getters: nothing was deployed.

### MiniPay listing prep (added 2026-08-26) — ToS, Privacy, support, deeplink

Audit against `docs.minipay.xyz/getting-started/submit-your-miniapp.html` before the intake form
(`developer.minipay.to/mini-app-listing`) found **no blockers** — auto-connect, no message signing,
CIP-64 gas, mainnet, USDT-only, deposit deeplink, 360×640, contract verified on Celoscan all already
held. What was missing were the three items MiniPay lists under *Branding and legal* / *Support*.
**No game logic, contract, payment or database rule was touched.**

- **`/terminos` and `/privacidad`** — server components, one route per document for BOTH languages
  (`getServerLang()`, same as the rest of the app; there is no `/en/terms`). No client JS: two pages
  of prose have no state. `components/legal/LegalPage.tsx` is the shared frame so the two can't drift.
- **The prose lives in `lib/legal.ts`, not in `dictionary.ts`** — the dictionary is a table of short
  labels and this would have doubled it. Parity is still compile-checked: `Record<Lang, LegalDoc>`
  does not compile with a language missing. ⚠️ **Every claim in there is read from the code**: 45 s
  (`lib/game.ts`), 0.10 USDT entry, the 80/20 split (`protocolBps` = 2000, read on-chain), the 7 p.m.
  close, that cancelling the countdown does not refund, the capped fifty-entry (5 USDT) `approve`, the nine
  `localStorage` keys actually written, the exact columns inserted into `player_profiles` /
  `v3_plays` / `v3_results`, and that `welcome_airdrops` stores an IP **hash**, never the raw IP.
  If the game changes, these texts change with it.
- **`ProfileLegal`** sits at the end of Perfil in **both branches, signed in and not**: leaving the
  links behind the guard means whoever is still deciding whether to connect a wallet cannot read the
  terms. `activeTab` now maps `/terminos` and `/privacidad` to the Perfil tab — the bar was
  highlighting *Jugar* while you read the terms.
- ⚠️ **PENDING: Telegram support.** The support channel is going to be a private Telegram group.
  `SUPPORT_TELEGRAM_URL` in `lib/legal.ts` is **empty**; while it is, Perfil shows
  `hi@casgostudio.com`, which is a real channel — a support row with no destination would leave the
  app without the in-app support link the listing requires. Pasting the `https://t.me/+…` flips the
  row on its own. Still to build then: the modal with a **copyable link** fallback, modelled on
  Freaking Grammar's `SupportModal.tsx`.
- ⚠️ **No new window inside MiniPay.** `lib/deeplink.ts` → `outboundLinkProps(inMiniPay)` returns
  `{}` in MiniPay and `{target:"_blank", rel:"noopener noreferrer"}` outside. Android's WebView
  without `setSupportMultipleWindows` cannot open one and some builds render an **error page** — a
  MiniPay reviewer reported exactly that to Freaking Grammar, whose `NeedFundsModal` opens
  `link.minipay.xyz/add_cash` with no `target` while keeping `_blank` for the external links it only
  shows outside MiniPay. `PlayV3Button`'s deposit link now follows that; it appears precisely when
  someone cannot play for lack of balance, so a dead end there is the worst possible ending.
  `MINIPAY_ADD_CASH` moved to `deeplink.ts` (re-exported from `lib/minipay.ts`, no import site
  changed) so `tests/deeplink.test.mjs` can load the rule and the destination without React or wagmi.
  The remaining three `target="_blank"` (ProfilePrizes, Historial, Estadísticas) all point at
  **Celoscan**, external web — deliberately left alone.
- The intake form's own fields, verified from its client bundle: developer name, email, app URL,
  category (**Gaming**), one-sentence description, "already supports MiniPay" (**Yes**), **3–8
  screenshots, PNG/JPG, ≤500 KB each**, contract address, "audited?" (**No** — 56 Foundry tests, but
  no external audit), optional on-chain analytics link (`/perfil/estadisticas`), and social media.

### MiniPay review rules (2026-10-25) — no address on screen, pre-flight, error codes

celopedia-skill 2.13.0 made three MiniPay listing rules explicit, and TypeRush broke all three.

- **No wallet address in the DOM, not even truncated** (`0x12…ab` counts). Perfil shows only the
  wallet-kind badge; Historial uses the wallet only to know there WAS a winner and shows the alias
  or "Jugador"; an address-shaped alias (V2 mirror residue) is masked by `displayPlayerName` /
  `isAddressLikeName` (`lib/displayName.ts`), in rankings, Historial and `AliasEditor`. The About
  card links the contract as "Ver en Celoscan", never as `0x…`. `/api/history` still sends the
  shortened `winnerWallet` (public on-chain anyway) — the rule is about rendering it.
- **Pre-flight against entry + network fee, before any signature** (`lib/playV3.ts`, maths in
  `lib/preflight.ts`, tested). When gas is paid in USDT (MiniPay, CIP-64) the fee comes out of the
  same balance as the entry. Gas units are estimated; `play` can't be estimated before its
  `approve`, so `FALLBACK_GAS` is used. ⚠️ `eth_gasPrice` with the USDT **adapter** returns an
  18-decimal price (verified on mainnet: ~1.6e10), so the fee is divided by 10^12 — the skill's own
  template omits this and would block everyone. On a shortfall the button says how much is missing
  ("Te faltan 0,01 USDT…") plus the Add Cash deeplink. If the pre-flight's own reads fail, it does
  NOT block (same rule as `lib/gasChoice.ts`).
- **One pop-up per play, almost always (2026-10-31, reviewer report).** MiniPay cannot batch
  transactions or sign permits, and `play()` pulls the entry with `transferFrom`, so the FIRST paid
  play still needs approve + play. `approveUnits` now approves 50 entries (5 USDT, same as Avíspate
  and nerdos.fun; MiniPay rejects `maxUint256` with -32604) instead of 10, so the double prompt
  comes back once per 50 paid plays instead of every 10. Free plays never approve.
- **No "MiniPay" next to the name in Perfil**: the wallet-kind badge under the alias is hidden when
  `wallet.kind === "minipay"` (reviewer request). Privy / external still show theirs.
- **Wallet errors classified by code / error name, never by message text** (`lib/walletErrors.ts`,
  tested): 4001 / `UserRejectedRequestError` → cancelled, `InsufficientFundsError` → no fee money,
  ERC-6093 revert names → insufficient, else generic.

### ⚠️ Daily draw replaces top-score (2026-12-10) — read this first

After the MiniPay launch (2026-12-09: ~720 players, 765 free vs 39 paid races, both prizes to 150+ WPM
zero-error races), the pot moved to a **ticket draw**, copied from Freaking Grammar / nerdos.fun
(`csacanam/freaking-grammar`, `src/lib/draw.ts`). **The contract did not change**: `settle()` already
pays any wallet with `played[day][mode]`; only the robot's choice of winner changed.

- **Rule (`lib/draw.ts`, `tests/draw.test.mjs`)**: only PAID plays with a result and score > 0 take
  part. Tickets = `1 + floor(score / 500)`, **max 3 per play** — that cap is what keeps score from
  deciding the pot; don't raise it casually. Unlimited plays. Free plays count for the ranking only
  (the ranking is now glory). No tickets → `rollover`, pot untouched.
- **Start:** `DRAW_START_DAY = 20798`. Earlier days still settle by top score (`rankCandidates`) — a
  round is never re-ruled mid-way. UI copy uses `isDrawRoundNow()` (device clock, **copy only**).
- **Freeze + seed:** results for a draw round are accepted until close + 12 min
  (`DRAW_FREEZE_SECONDS`; `/api/results` answers 409 `round-closed` after that, and the robot also
  filters `created_at <= freeze`). Seed = `keccak256(blockHash ‖ modeKey(mode))` of the **first Celo
  block with timestamp ≥ freeze** — it must not exist before the list is frozen, or someone holding an
  unsent paid play could pick how many tickets to declare. Winner = slot `seed mod total` over entries
  sorted by `tx_hash`. Deterministic, so retries pick the same winner. If the drawn wallet isn't
  `played` on-chain the round stays `pending` for a human — it is **never** re-drawn.
- **Timing:** the robot `skip`s a draw round before the freeze, so payout is ~7:13 p.m.
  `supabase/v3_draw.sql` moves the pg_cron triggers to 00:13 / 00:17 UTC (Vercel 00:10 skips, 00:25
  and 00:45 are backups).
- **Audit:** `v3_settlements.draw_seed/_block/_tickets/_winning_ticket/_entries` (jsonb, frozen at
  settle). `GET /api/draw?day=&mode=` re-checks the seed against the chain and the winner against
  the list; entries are identified by tx hash, never by wallet. Historial shows "won by draw among N
  tickets · Verify". If the columns are missing, `persist` retries without them (payout never waits)
  and `/api/history` falls back too.
- ✅ `supabase/v3_draw.sql` was run in production on 2026-12-10 (columns added, pg_cron moved to
  00:13 / 00:17 UTC, verified with `select jobname, schedule from cron.job`).
- Validated against mainnet on day 20796 (dry): first block ≥ 00:12:00 found exactly, ~4 s.
- **What the player sees** was rebuilt on 2026-12-11 — see "Draw explained like Avíspate" below.

### Draw explained like Avíspate + Christmas mode (2026-12-11)

Juan rejected the one-banner explanation (`DrawAnnouncement`, deleted) and asked for Avíspate's
structure. Presentation only: no draw rule, contract, payment or database change.

- **`components/draw/DrawExplainer.tsx`** — "How does the draw work?" in 3 steps (tickets by score ·
  free vs paid · one ticket takes the pot, 3-of-30 example). Opened from the prize panel; opens by
  itself ONCE (`typerush.draw-explainer.v1`) for anyone who saw the tutorial on an earlier visit, never
  stacked on it. Numbers come from `lib/draw.ts`; the 25/33 WPM hints (`lib/drawExplainer.ts`) were
  checked against real races (91 % at 25 WPM reach 500 points, 86 % at 33 WPM reach 1 000).
- **`PrizePanel`** is the prize block of BOTH Jugar and `/ranking`. `/ranking` also shows
  **`DrawHolders`** ("In today's draw": name, tickets, % chance) and every ranking row carries its
  `TicketBadge`. Data: `/api/draw/today` now returns `holders` (alias + the same `opaqueId` as
  `/api/ranking/round`, never a wallet). Names come from `lib/playerNames.ts`, shared by the three routes.
- **`DrawProof`** replaces the raw-JSON "Verify" link in Historial; `/api/draw` entries gained `name`.
- **Tickets are drawn with `TicketIcon`**, never the 🎟 emoji (a black line on some phones).
- **Both tutorials share `components/tutorial/StepDialog.tsx`** (full screen: logo, progress pills, Skip,
  one idea per step, CTA pinned at the bottom), Avíspate's `howto-*` layout rebuilt in Tailwind.
  **`HowToPlay` is 4 steps**: the race in miniature (`RaceDemo`) · try it (a short phrase typed in the
  REAL `TypeField`; advances by itself, with a way out if the keyboard never opens) · the three letter
  colours · what is on every day. It replaced a 6-sentence list.
- ⚠️ **No closing hour and no country in player-facing copy** — players are worldwide, so only the
  countdown is shown (Juan, 2026-12-11). Legal/methodology text says 00:00 UTC.
  `tests/copy-global.test.mjs` fails if "Colombia" or "7 p.m." comes back.
- ⚠️ **Dialogs go through `createPortal(…, document.body)`.** `.screen-in` animates `transform` with
  fill `both`, which traps `position: fixed` children: they rendered behind the header and bottom bar.
- **Christmas mode** (`lib/season.ts`, modelled on Avíspate's): Dec 1 – Jan 10 by the PHONE's date, off
  by itself after. A `<head>` script sets `<html data-season="navidad">` before paint and everything
  else is CSS at the end of `globals.css`: key logo with Santa hat (`content: url()`), hat on the race
  bolt and Perfil avatar, lights on the prize, holly on cards, snow (mounted by `AppShell` only with
  `chrome`, so never during a race). Toggle in Perfil (`SeasonToggle`), `?navidad=1|0` forces it.
- **Intro** (`SplashFiestas`, server component, zero JS, once per session, `SPLASH_MS` 2.5 s, tap to
  skip). Redone 2026-12-18 — Juan found the full-screen green one with a half-width key "huge, no
  design". It now CONTINUES MiniPay's own loading screen: same background (`#f3f2ef`) and our icon on
  the same light tile, same size and place MiniPay leaves it (measured on a real capture: 19.6 % of the
  width, dead centre). The hat drops onto it, the key dips, and "Happy holidays!" is typed small below.
  ⚠️ **It waits for `load`.** MiniPay covers the app with its own loader until the page finishes
  loading; on Juan's phone (video, 2026-12-18) the whole animation ran hidden behind it and the intro
  appeared already finished and left. Now `data-splash="1"` shows it STILL (just the icon, like
  MiniPay's loader), `"run"` starts the animation once BOTH hold: 250 ms after `load` AND 2 s after the
  app opened (`performance.now()`; 7 s cap). The 2 s is MEASURED: in three videos MiniPay's loader
  stays opaque ~1.55 s from opening and is gone at ~1.7 s even when our page had already loaded, so
  `load` alone still dropped the hat behind it (fourth report). `"out"` closes it
  `SPLASH_MS` later. `tests/season.test.mjs` pins that order. ⚠️ In `"1"` the hat and greeting have
  NO animation at all (hidden, still) and get it only in `"run"`/`"out"`. Never pause-and-resume
  (`animation-play-state`): on iPhone Safari the resumed hat faded in without falling (third video).
  ⚠️ **What falls is a `<span class="sp-hat">`, not the `<svg>`.** iPhone Safari (MiniPay's webview)
  ignored the animated `transform` on the root `<svg>` and only animated its opacity: the hat faded in
  already in place (second video, 2026-12-18). Chrome moves both, so desktop checks can't catch this.
  The hat is Avíspate's ChatGPT drawing. e2e contexts preset `typerush.navidad=off` so nothing covers
  the clicks.

### Play again from the result (2026-12-18) — nerdos.fun's replay loop

Ten days after launch only **7.7 %** of TypeRush's player-days paid after the free race, against
**57 %** on nerdos.fun (on-chain, Dec 9–18). The lobbies look alike; the difference was the result
screen: nerdos offers "Play again" in one tap and talks about the prize, TypeRush sent you back to the
lobby. Presentation only — no contract, payment, draw or database rule changed.

- **The result screen is a TICKET** (design "A · La boleta", picked by Juan on 2026-12-18 out of
  three mockups — he had rejected a first version of stacked green text boxes + flat button as
  "como si no tuviera diseño"). Top: the achievement, compact — WPM big, the score as a rotated
  yellow stamp, a 3–4 cell fact row (accuracy, errors, corrections, best; best only if > 0). Then
  `ReplayCta`: a dark `bg-base-dark` ticket with the pot (electric green, same `usePrizePools` read
  as `PrizePanel`), a clock chip, a perforation with real side notches (`.ticket-perf`), and the
  stub: tickets this race earned (paid) or would have earned (free), and the play button.
  Below it the free-race note and "Cambiar de reto" / "Ver ranking".
- **Must fit 360×640** with header and bottom nav: "Jugar otra" ends at ~472 px of 570 available
  (es/en, free/paid/record checked). The two text links can sit under the nav there and need a
  scroll — accepted. Don't grow the ticket without re-checking that.
- The button is the SAME `PlayV3Button` with `variant="replay"`: same mode and challenge, same
  signature, pre-flight, alias gate and errors. In that variant it drops its own support line (the
  ticket says it), turns electric green with dark text (8:1 on the dark ticket) plus a key-like
  bottom edge, shows the price as a separate chip, and adds one line under it: "solo comisión de
  red" (free) / "El 80 % de cada entrada va al premio" (paid). Errors on the dark ticket use
  `--color-danger-soft` (`#ffa3b0`; plain danger is 3.4:1 there).
- ⚠️ Before this, `ResultScreen` never received `entry` from `app/page.tsx`, so in production the CTA
  always read "Volver al reto" and the "next race costs…" line never rendered.
- **What the ticket says** (`lib/replayPitch.ts`, `tests/replay-pitch.test.mjs`): `ticketLead` —
  "Aún no hay boletas: tu próxima partida pagada podría llevárselo todo" ONLY with a 0 actually read
  from `/api/draw/today`, the count when there are some, nothing when unread. `ticketStub` — paid:
  "¡Ganaste N boletas…" + "Llega a X puntos…"; free: "Pagando, 870 puntos te darían 2 boletas";
  score 0: the 1-to-3 rule. Same `ticketsForScore` as the draw robot. No pot read → no figure
  (pulse placeholder or the error with retry), never an invented amount.
- **One animation**: the ticket rises (`.ticket-rise`) and the earned tickets drop onto the stub one
  by one (`.ticket-stamp`). Reduced motion lands them in place instantly. Tickets use `TicketIcon`
  (it gained `ghost` for the empty slots), never the emoji.
- The arm delay is **1 s** with the replay CTA (3.5 s otherwise), while the ticket rises: enough for
  the last keystroke not to land on the button. A stray tap only opens the wallet sheet, which still
  needs confirming. The old centred layout remains for `ResultScreen` without `playCta`.
- To screenshot it with a real payment button you need a wallet: a throwaway page with an inline
  `window.ethereum` (`isMiniPay: true`, reads via forno, rejects every signature with 4001), a wallet
  that already used today's free play, and `NEXT_PUBLIC_APP_ENV=production` (`.env.development.local`
  overrides `.env.local`). Delete all of it afterwards.
- Measure it a week later with the same on-chain funnel (paid ÷ player-days).

### The home is the ticket too (2026-12-18)

After the result screen, Juan asked for the same design on Jugar: the play button sat below the fold
(tag, title, paragraph, prize, two option groups, then the button). He picked **"B · Todo en la
boleta"** out of two mockups. Presentation only — no contract, payment, draw or database change.

- **`components/draw/PrizeTicket.tsx`** is the ticket both screens share: prize label, clock chip,
  pot, the "tickets in play" line, the perforation, and a STUB (`children`). Jugar's stub holds the
  language segmented control, the challenge chips (one row, scrolls sideways) and the play button;
  the result's stub holds the race's tickets and "Jugar otra". `PrizePanel` stays for `/ranking`.
- `DailyChallengeCard` lost its white card, the uppercase tag and the long paragraph: a two-line
  intro ("Reto diario: …", which the e2e suites look for) with a "?" button for the tutorial, the
  ticket, then "¿Cómo funciona el sorteo?" (opened from `HomeLobby`, which owns the explainer).
- Language shows as an `EN`/`ES` code badge, not a flag emoji (each phone draws those its own way).
- `PlayV3Button` is now ALWAYS on the dark ticket: one style (`TICKET_BUTTON`, electric green, dark
  text, key-like edge), price as a chip, the entry line small under the button. The name gate is
  compact (label + input; the hint only shows on error) so a first-time player — free play, no
  alias, the most common case — still sees the button at 360×640: it ends at 545 px of 570.
  Measured: returning player 473 px. Re-measure if you add anything to the stub.
- Lost on purpose: the Christmas lights and holly on the lobby card (they added height). The hat on
  the logo and the snow stay.

### English first (2026-12-10)

Launch day: 731 of 741 players started in English; the Spanish pot got 1 paid race. So:
- **The lobby always opens on the English typing mode** (`DEFAULT_MODE = "en"`, first in `MODES`),
  even when the app reads in Spanish — this supersedes "the mode starts in the UI language" below.
  Spanish is one tap away and keeps its own ranking and pot.
- **`DEFAULT_LANG = "en"`**: when the device's language is neither es nor en (or missing), the UI is
  English. A Spanish device still gets Spanish UI.
- Two new English challenges come first: **Fun facts** (`funFactsEn`, verifiable facts only) and
  **Just for laughs** (`funnyEn`, original silly lines). Passages avoid apostrophes, quotes and
  hyphens on purpose: phone keyboards swap them for typographic ones (’ “ —) that never match.
- e2e `i18n.mjs` / `es.mjs` now expect English first and click "Español" to reach Spanish.

### A name before the first play (2026-12-10) — Avíspate's model

Only 38 of 748 launch players had an alias, so ranking and Historial were a wall of "Jugador": the
alias went optional on 2026-08-09, and MiniPay forbids showing addresses. Avíspate never lets a
wallet play without a name (`checkAliasBeforePaying` + `/api/scores` `alias_required`); TypeRush now
does the same. **This supersedes "The alias is optional now" below.**

- `PlayV3Button` asks `GET /api/wallet-alias?address=`; if the wallet has no alias it shows "Elige tu
  nombre para el ranking" above the CTA (disabled until ≥ 2 chars). On click, **before any
  signature**, `GET /api/wallet-alias?address=&alias=` checks availability; taken → error, nothing
  charged. Rules in `lib/aliasGate.ts` (`tests/alias-gate.test.mjs`). If the status read fails the
  game is NOT blocked (fail-open, like Avíspate).
- The name travels with the play: `/api/plays` body `alias` → `claimAliasIfEmpty(wallet from the
  on-chain log, alias)` (`lib/identity.ts`). It **only writes when the wallet has no alias** (an
  address-shaped one counts as none), so it can't rename anyone, and it never fails the
  registration — the play is already charged. Response field `alias`: saved/kept/taken/invalid/error.
- Renaming afterwards is still Perfil's `AliasEditor` (wallet session earned by playing).

### Celo attribution tag (added 2026-12-11) — ERC-8021

Celo asked every MiniPay app to tag its transactions so on-chain activity is credited to the app
(`@celo/attribution-tags`, guide: `celo-org/attribution-tags` BUILDERS.md). ~31 bytes appended to
the calldata; contracts ignore them, so nothing about what a transaction does changes.

- `lib/attribution.ts` builds the suffix once; `lib/playV3.ts` passes it as wagmi's `dataSuffix` on
  **`approve` and `play`**, and `lib/gameV2.ts` appends it to the residual V2 `claim`. Robot
  transactions (`settle`, welcome gas) are **not** tagged on purpose — they aren't player activity.
- **The code lives in `NEXT_PUBLIC_CELO_ATTRIBUTION_TAG`** (Vercel + `.env.local`), never in the
  repo: Celo asked not to publish it and this repo is public. It still ends up in the bundle and in
  every transaction — what's avoided is writing down which code is TypeRush's. A test fails if a
  `celo_…` literal appears in `lib/attribution.ts`.
- Missing or invalid value → no tag, the play goes on. A tag never blocks a race.
- Check after deploy: `verifyTx` from the SDK on a real `play` hash must return the code.
- Avíspate got its own, different code — don't cross them.

### Typing rhythm check (added 2026-12-09) — after the MiniPay launch

Launch day (2026-12-09, ~720 players) was won by races of 156 and 193 WPM at 100 % accuracy and 0
errors, on phones. `/api/results` only received the final text plus the phone's own `elapsedMs`, so
"typed it" and "dropped it in at once" looked identical — `onPaste` doesn't fire for the keyboard's
clipboard bar (Gboard/Samsung).

- The client now records a **trace** (`[ms since start, length]` on every length change, deletions
  included) in `useTypeRush` and sends it with the result. `begin()` sets `startedAtRef` immediately.
- `lib/raceTrace.ts` `checkTrace` (pure, `tests/race-trace.test.mjs`) rejects with 422 `implausible`:
  no trace when something was typed, a single jump > `MAX_JUMP` (40 — Android commits whole words, the
  longest passage word is 14), time going backwards or past the end, trace not ending at the sent
  text, or a race longer than the server saw pass since it issued the passage (`started_at`).
  Rejections are logged as `[results] rejected <reason> <tx> <wallet>` in Vercel.
- ⚠️ A client still running the old JS sends no trace and its result is rejected — only matters
  for a race in flight during the deploy. A script that forges the whole trace still passes:
  this raises the bar for the casual cheater, it is not proof against a bot.

### Interface language (added 2026-08-03) — and the crash it fixed

**Two different things are called "language" here; don't confuse them.**
- **`ModeId` (`es`/`en`, `lib/passages.ts`)** = the language of the **text you type**. It picks the
  challenge, the ranking and the prize pool. Passages (`clauses`) are **never** translated.
- **UI language (`lib/i18n`)** = the language you **read the app in**. Independent setting.

**The bug it fixed.** The app was Spanish-only with a hardcoded `<html lang="es">`. On an
English-locale device, Chrome (and the MiniPay webview) auto-translated the page, which rewrites
every text node into `<font>` wrappers. The next React render tried to remove nodes that were no
longer its children → `NotFoundError: Failed to execute 'removeChild'` → Next.js error screen
**"This page couldn't load"**. Reproduced exactly before the fix (press the ES/EN toggle, or enter
the lobby, on a translated page). Both user-reported symptoms — the crash, and "the language
selector does nothing in MiniPay" — were the same root cause: there was no real UI language, so the
browser invented one and broke React.

- **Server-first detection.** `app/layout.tsx` is an async server component: `getServerLang()` reads
  the `typerush_lang` cookie, else `Accept-Language`. The first paint is already in the right
  language and `<html lang>` tells the truth, so the browser never offers to translate. This makes
  `/` a dynamic route on purpose.
- **`<html translate="no" class="notranslate">`** as a hard guarantee, plus `translate="no"` on the
  passage `<p>` in `TypeField`. Auto-translating a typing game is not a feature: the passage is
  scored character-by-character against the server's canonical text, so a translated passage is
  unwinnable even if it didn't crash.
- **Persistence is doubled on purpose:** cookie (so the *server* gets it right on the next load) +
  `localStorage` (`typerush.lang.v1`), because the MiniPay webview doesn't always keep cookies.
  `I18nProvider` reconciles both on mount and rewrites whichever is missing. Verified in a
  cookie-blocked MiniPay simulation.
- **Dictionary (`lib/i18n/dictionary.ts`):** `es` is the base and defines `MessageKey`; `en` is typed
  as `Record<MessageKey, string>`, so **a new key without its English translation does not compile**.
  Interpolation is `{name}`.
- **Errors from `lib/` return message KEYS, not sentences** (`"error.pay_failed"`, …). Components
  render them with `tError(value, vars)`, which translates a known key and passes anything else
  through untouched. This is why a payment/wallet error follows the language even after it appears.
- **Everything locale-dependent takes the locale explicitly** so server and client agree:
  `formatScore(score, locale)`, `getCurrentGamePeriod(now, locale)`, `formatGamePeriodLabel`,
  `loadModeRanking(..., locale)`, and every money formatter (`fetchPoolLabel`, `entryLabel`,
  `formatTokenUnits`, `fetchWalletBalances`, `loadWinnerRounds`). Amounts read `1,00 USDT / 1.900
  COPm` in Spanish and `1.00 USDT / 1,500 COPm` in English.
- ⚠️ **The link-preview card is the ONE exception, and it is deliberate.** `openGraph` / `twitter`
  in `app/layout.tsx` use `SOCIAL_TITLE` / `SOCIAL_DESCRIPTION` from `lib/site.ts` — **fixed
  English, never `t()`**. A shared link is seen by many people in many languages, so there is no
  "the visitor" whose language to detect; worse, X's crawler sends neither cookie nor
  `Accept-Language`, so `getServerLang()` fell through to the default and the card went out in
  Spanish for everyone. The page's `<title>` and meta description DO still follow the language —
  those a single visitor reads. `tests/e2e/social.mjs` asserts both halves of that split, so
  "fixing" the card back onto `t()` fails the suite. (2026-08-26. The grey card people were seeing
  in X was the pre-2026-08-12 one, cached: a `summary_large_image` pointing at a 512×512 square
  `icon.webp`. Deploying does not refresh X's cache — share `?v=2` once to force a re-crawl.)
- **Where the player switches it:** the ES/EN control on the home screen (it sets the UI language
  *and* the mode you're about to play — pressing "English" does what it says), plus a compact ES/EN
  pill in the header available from every tab, plus the "Idioma de la app" block in **Tú**. Inside a
  lobby the mode stays fixed, so app-in-English + typing-in-Spanish is reachable and was tested.
- **Local history** stores `modeName`/`challengeName` in Spanish as a fallback record only;
  `HistoryScreen` re-derives the visible names from the ids so old rows follow the current language.

### Daily period & the on-chain prize (the money flow)

- The game "day" ran **8 p.m. → 8 p.m. Colombia** back then. Since 2026-08-06 it is **7 p.m. → 7
  p.m.** (`lib/gamePeriod.ts`, `PERIOD_RESET_HOUR=19`; must match `supabase/daily_reset.sql` and the
  contract's `DAY_OFFSET`). `periodId` = the unix start, hex-padded.
- **Contract:** `TypeRushPayToPlayMulti` @ `0x841B5D1B606A97F4eE55B167Ac11b3569836f0F1` (Celo Sepolia,
  verified). `payToPlay(periodId, modeId, token)` splits the entry 50/50 (dev half out instantly, pool
  half accumulates in `pool[periodId][modeId][token]`). Owner = distributor = devWallet = `0x46d5…`
  (on testnet they're the SAME wallet — mainnet must separate them).
- **`supabase/daily_prizes.sql` → `process_daily_prizes()`** (Supabase pg_cron at 01:00 UTC): finds the
  #1 per mode in the closed period and inserts a `prize_payouts` row (`payout_type='on_chain'`,
  `status='pending'`), with the winner's `wallet_address` or null.
- **`scripts/distribute-prizes.mjs`** (GitHub Action `Distribute prizes`, nightly): (1) re-queues owed
  prizes whose winner has since added a wallet; (2) pays `pending` rows the full pool via
  `distributeTokens(...)`; (3) **rolling jackpot** — sweeps un-won pools of past periods into the active
  jackpot; (4) seeds the floor (1 USDC + 5000 COPm) for the current + next period so the pool is never
  empty.

### Unpaid-winner claim (added 2026-06-27)

If the #1 has no/invalid wallet, the script marks the payout `failed` and the **pool stays reserved
on-chain** (the rolling jackpot skips it). When the player associates a wallet in the **Tú** tab, the
next nightly run pays them. After a **7-day window** (`ROLLOVER_LOOKBACK`) an unclaimed prize expires
into the jackpot, so money is never stuck. (Replaced the old symbolic-1-cent `unclaimed_cents` path.)

### Supabase

Schema lives in `supabase/*.sql` and is applied **by hand** in the Supabase SQL editor (re-runnable).
Tables: `game_modes`, `player_profiles`, `player_game_modes` (free attempt per mode), `match_results`
(leaderboard), `prize_payouts`. Client uses the publishable key; the **service-role key is only in
`.env.local` and the GitHub Action secrets — never in the client / Vercel**. After editing a `*.sql`
function, you must re-run it in the SQL editor for it to take effect.

## What's Left / Pending

- [x] **Instant 8 p.m. payout** — *DONE + deployed + verified live (2026-06-29, commit `c228fd3`).*
      The Supabase **Edge Function `distribute-prizes`** (`supabase/functions/distribute-prizes/index.ts`)
      signs `distributeTokens` for every `pending` row and is fired by the SAME pg_cron (01:00 UTC), via
      **pg_net**, right after `process_daily_prizes()` — so the winner is paid seconds after close instead
      of ~5h late. The GitHub Action stays for the non-urgent rollover + seeding (and re-queuing owed
      winners). Already deployed in this Supabase project (ref `ksavmwvpgczmxrbpsqst`): `pg_net` enabled,
      function live with `Verify JWT` OFF + secrets (`PRIVATE_KEY`, `PRIZE_POOL_ADDRESS`, `CRON_SECRET`),
      and `edge_url`/`cron_secret` filled in `supabase/daily_reset.sql` (the `cron.job` command ends with
      the `net.http_post(...)`). Verified: 403 without the secret, 200 `{"processed":0}` with it. Auth is
      the `x-cron-secret` header. ⚠️ If you ever redeploy to a new Supabase project, re-do those 4 steps.
- [ ] **Fase 4 — Mainnet** — redeploy + reconfigure (the contract is network-agnostic): **separate
      owner (multisig) from distributor (non-owner)**, mainnet token addrs (cUSD/USDC+adapter/COPm),
      verify on chainId 42220, fund the seeder, rewire Vercel env + `lib/*` + the `PRIZE_POOL_ADDRESS`
      secret + the script RPC, e2e test in MiniPay mainnet. Full checklist in `README.md` / `contracts/README.md`.
- [~] **Fase 5a — Anti-cheat (server-authoritative scoring)** — *CODE DONE (2026-07-01); manual deploy
      pending.* Closes the critical hole: `match_results` no longer has a public INSERT. Ranked scores
      are now server-recomputed. Flow: **`start-run`** Edge Function issues the canonical passage +
      opens a `runs` row → client races it → **`submit-run`** recomputes the score against the STORED
      passage (with plausibility clamps: WPM ceiling, `typed.length ≤ passage.length`, elapsed ≤ 45s,
      run expires in 2 min, single-use anti-replay) and inserts with the service role. Client wiring
      mirrors the free-claim: `startRun` fires in parallel during the 3·2·1 and is awaited in
      `beginRace` (`lib/runs.ts`, `hooks/useTypeRush.ts` `setServerRun`, `app/page.tsx`). ⚠️ **To deploy:**
      (1) run `supabase/anti_cheat.sql` in the SQL editor; (2) create Edge Functions `start-run` +
      `submit-run` (paste each `index.ts`), **Verify JWT OFF** (players are anonymous). No new secrets.
      Offline / no-Supabase still plays locally (just not ranked). Residual → 5b.
- [ ] **Fase 5b — Anti-cheat (entry binding + anti-bot)** — tie each `runs` row to a verified free/paid
      entry (so a bot can't farm runs), plus a persistent per-season leaderboard. Residual after 5a: a
      bot typing perfectly within the WPM ceiling can still post a high (but bounded) legit score.

## Wallets / addresses (Celo Sepolia testnet)

- Operator `0x46d5F9fE98461928DbAd7a22B95BADE5Fa178C18` = owner + distributor + devWallet + seeder. Its
  private key is in `.env.local` and the GitHub secret. `0xC990…` is retired.
- USDC `0x01C5C0122039549AD1493B8220cABEdD739BC44E` (6 dec) · COPm `0x5F8d55c3627d2dc0a2B4afa798f877242F382F67` (18 dec).
- Live URL: `https://type-rush-orpin.vercel.app` (Vercel auto-deploys on push to `main`; `NEXT_PUBLIC_*`
  is baked at build → after changing a Vercel env you MUST redeploy).
- Genuinely deferred (don't add until asked): login/auth, Farcaster.
