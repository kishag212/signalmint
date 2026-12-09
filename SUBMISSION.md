# SignalMint submission plan

## One-line pitch

SignalMint is the evidence-first Solana token copilot that converts CoinGecko market and onchain data into an explainable risk brief and a wallet-signed research log.

## Target user

The active Solana user who discovers unfamiliar tokens through social feeds or launchpads and needs a fast, legible first-pass check before doing deeper research.

## Why this can place

- It solves a narrow, recognizable problem rather than showing another market dashboard.
- CoinGecko data determines the product's output; it is not decorative.
- The risk logic is explainable, so the demo has a clear before/after story.
- Solana wallet signing creates a useful research receipt without risking funds.
- The general market MVP is testable without an API key; contract-address analysis uses Analyst-only endpoints through a server-side proxy.

## Build plan

### Core MVP — complete

- Live Solana ecosystem token discovery through CoinGecko
- Search and quick picks
- Explainable score with market depth, turnover, and momentum
- Responsive seven-day chart and market summary
- Phantom connection and signed local research receipts
- Graceful rate-limit fallback with explicit demo-data labeling

### Competition upgrade

- Server-side CoinGecko Analyst proxy and caching — complete
- Token info: GT Score and holder count — complete
- Browser-local autonomous monitoring and threshold-based run ledger — complete
- Pool-level liquidity, pool age, volume, and OHLCV
- Wallet PnL context for connected wallet
- Natural-language brief that cites the exact input signals
- Shareable read-only brief URL

## Three-minute demo script

**0:00–0:25 — Problem.** “Solana makes token discovery instant, but due diligence still means stitching together tabs and interpreting raw metrics. SignalMint turns that first pass into a 20-second, evidence-backed brief.”

**0:25–1:10 — Live data.** Open Jupiter, point to the CoinGecko status and attribution, then show the seven-day trend, market cap, turnover, and 24-hour momentum.

**1:10–1:55 — Explainability.** Contrast Jupiter and a thinner token. Show how each component changes and emphasize that SignalMint exposes evidence instead of inventing a buy/sell recommendation.

**1:55–2:30 — Solana proof.** Connect Phantom, sign the research receipt, and show the timestamped wallet-linked record. Clarify that no transaction or custody is requested.

**2:30–2:55 — Roadmap and close.** Show the planned Analyst endpoints: GT Score, token authorities, holders, DEX pool depth, and wallet PnL. End with: “SignalMint helps people know what to verify before they care.”

## Submission assets still requiring the builder

1. Claim the complimentary Analyst key by December 12 at 23:59 UTC.
2. Create or select the public GitHub repository.
3. Capture 2–4 screenshots after the final production-data pass.
4. Record and publish the demo video.
5. Post the build-in-public update on X.
6. Submit through Superteam Earn by December 15 at 23:59 UTC.
