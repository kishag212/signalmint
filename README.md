# SignalMint

SignalMint is an evidence-first due-diligence copilot for Solana's long tail. It turns live CoinGecko market data into an explainable token risk brief, then lets a user sign a research decision with a Solana wallet—without requesting a transaction or custody.

Built for the **AI Agents** track of the 2026 Long Tail Hackathon by CoinGecko API and Superteam.

## Run locally

This MVP is buildless. Serve the repository root with any static server:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173/dist/`.

No API key is required for the public demo endpoint. If the public endpoint is rate-limited, the UI clearly identifies and uses a bundled demo snapshot so judges can still test the complete interaction.

## How CoinGecko API is used

SignalMint calls `/coins/markets` with the `solana-ecosystem` category to retrieve price, market cap, 24-hour volume, price change, token identity, and seven-day sparkline data. Those fields drive every token brief:

- market depth signal from market capitalization;
- turnover signal from 24-hour volume divided by market cap;
- momentum signal from 24-hour change;
- seven-day visual trend and overall explainable score.

The next build phase adds server-side Analyst access for onchain token info, GT Score, holder distribution, mint/freeze authority, DEX liquidity, and wallet PnL. The key will remain server-side.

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
- [x] Solana wallet connection and signing flow
- [x] Data attribution in the UI
- [x] Public repo setup instructions and `.env.example`
- [ ] Add 2–4 final screenshots/GIFs
- [ ] Record a public demo video under 3 minutes
- [ ] Post build-in-public update tagging `@coingecko_api` and `@superteam`
- [ ] Submit to the AI Agents track by December 15, 2026 at 23:59 UTC

## Suggested production architecture

For the competition build, route paid CoinGecko calls through a small server-side proxy with caching. Keep `COINGECKO_API_KEY` in server environment variables. Never place it in `dist/` or commit it.
