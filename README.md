# SignalMint

SignalMint is an evidence-first autonomous due-diligence agent for Solana's long tail. It turns live CoinGecko market data into an explainable token risk brief, monitors selected tokens for material evidence changes, and lets a user sign a research decision with a Solana wallet—without requesting a transaction or custody.

Built for the **AI Agents** track of the 2026 Long Tail Hackathon by CoinGecko API and Superteam.

**Live app:** https://signalmint-solana.kishag212.chatgpt.site/

**Demo video:** https://youtu.be/MRY89RmCP3g

**Build-in-public post:** https://x.com/kishag212/status/2130406503018316124

## Screenshots

![SignalMint live token risk brief](docs/screenshots/signalmint-live.jpg)

![SignalMint responsive market overview](docs/screenshots/signalmint-overview.jpg)

![SignalMint autonomous monitor with a live run ledger](docs/screenshots/signalmint-monitor.jpg)

![SignalMint threshold-based review alert](docs/screenshots/signalmint-alert.jpg)

## Hackathon build period

SignalMint was built from December 2–8, 2026 for the Long Tail Hackathon. During that period I created the responsive product experience, CoinGecko market and Analyst endpoint integration, server-side secret handling, explainable risk scoring, Solana wallet connection, and wallet-signed local research receipts.

## Run locally

SignalMint has no third-party runtime dependencies. Build the Worker artifact and start the local server:

```bash
npm start
```

Then open `http://localhost:4173/`. Run the reproducibility checks with `npm test`.

The hosted and local applications read `COINGECKO_API_KEY` only inside the server-side Worker. The key is never bundled into browser JavaScript. Without the secret, the general market screen uses CoinGecko's public endpoint and the contract-address analyzer reports that Analyst access is not configured. If the public endpoint is rate-limited, the UI clearly identifies and uses a bundled demo snapshot.

## How CoinGecko API is used

SignalMint calls `/coins/markets` with the `solana-ecosystem` category to retrieve price, market cap, 24-hour volume, price change, token identity, and seven-day sparkline data. Those fields drive every token brief:

- market depth signal from market capitalization;
- turnover signal from 24-hour volume divided by market cap;
- momentum signal from 24-hour change;
- seven-day visual trend and overall explainable score.

Contract-address analysis combines CoinGecko's Token Data and Token Info endpoints. It adds GT Score and holder coverage to the explainable brief while retaining the market-depth, turnover, and momentum evidence. The key remains server-side.

## Autonomous Monitor mode

Monitor mode tracks up to six selected tokens while the browser tab is open. Every 60 seconds—or whenever the user requests a manual run—the agent refreshes CoinGecko evidence, compares it with the previous run, and records a transparent review reason when a threshold is crossed:

- risk score below 55;
- absolute 24-hour price change above 18%;
- score deterioration of at least 8 points; or
- 24-hour turnover below 2.5% of market capitalization.

The monitor and its run ledger are browser-local. The UI clearly shows whether the agent is idle, working, active, or paused, and it never constructs a transaction.

### Hosted secret

In Site settings, add `COINGECKO_API_KEY` under **Environment variables** and enable **Secret**. Never paste the value into source, chat, screenshots, or a public repository. Redeploy after changing hosted environment variables.

CoinGecko is attributed wherever its data appears.

## How Solana is used

Users can connect Phantom and sign a human-readable research receipt containing the token, SignalMint score, and timestamp. The signature is stored locally with the user's public key, forming a wallet-verifiable decision log. SignalMint explicitly requests a message signature, not a transaction.

## Product thesis

Most token screens expose rows of numbers. SignalMint turns those numbers into a compact, auditable answer to one question: *what evidence should I verify before I care about this token?* Every verdict exposes its component signals rather than presenting an opaque AI recommendation.

## Safety and privacy

- No wallet seed phrase is ever requested.
- No transaction is constructed or sent.
- Signed receipts stay in browser local storage.
- This is a research aid, not financial advice.

## Hackathon checklist

- [x] Working responsive application
- [x] CoinGecko data is core to the product
- [x] Autonomous CoinGecko evidence monitoring with a visible run ledger
- [x] Solana wallet connection and signing flow
- [x] Data attribution in the UI
- [x] Public repo setup instructions and `.env.example`
- [x] Add 2–4 final screenshots/GIFs
- [x] Record a public demo video under 3 minutes
- [x] Post build-in-public update tagging `@coingecko_api` and `@superteam`
- [x] Submit to the AI Agents track by December 15, 2026 at 23:59 UTC

## Suggested production architecture

SignalMint routes paid CoinGecko calls through a server-side Worker proxy. Keep `COINGECKO_API_KEY` in hosted environment variables. Never place it in `dist/` or commit it.
