# QuietInvoice

Private invoice links with automatic collaborator splits — get paid on BSC without publishing your rates, clients, or income.

Built for the **BNB Privacy Hackathon · AnomaPay track** ("Onchain Privacy Made Easy") by NightCoder.

**Live demo:** https://quietinvoice.pages.dev

## What it does

1. **Create** — fill in client, amount (USDT), memo, due date, and optionally a collaborator split (name, %, their AnomaPay Pay Address). You get a shareable payment link. The link carries invoice details and Pay Addresses, never keys.
2. **Pay** — the client opens the link, sees exactly what will and won't be visible, and pays in one click. One shielded transfer settles the invoice and atomically splits the collaborator's share inside the pool.
3. **Reconcile** — the invoice flips to Paid. Export a selective-disclosure receipt (amount + date) for accounting that reveals nothing about who paid.

## Real vs. simulated (honest status)

- ✅ **Real AnomaPay SDK integration:** the demo runs the official `@anomaorg/anoma-app-sdk` v2.0.1 in the browser — `createUserKeyring()` generates a real keyring, `getPayAddressFromKeyring()` derives a real Pay Address, and `isValidPayAddress()` validates the payee, collaborator, and payer-side addresses.
- ✅ **Full front-end flow:** create → share link → payer view → Paid status → selective-disclosure receipt, persisted in localStorage.
- ⚠️ **Simulated:** the shielded transfer itself is simulated locally and clearly labelled in the UI (banner + "Pay privately (simulated)" button), because the SDK's transfer backend and indexer require credentials issued by Heliax. Credentials have been requested; the real `TransferBackendClient.transfer()` flow drops into the same interface once granted.
- Privacy lives inside the shielded pool; mint/burn (deposit/withdraw) still touch the public EVM wallet. The in-app "Who sees what?" table says so up front.
- Demo keyring only, stored in your browser — **do not send real funds**.

## Run locally

```bash
npm install
npm run dev     # Vite dev server
npm run build   # production build to dist/
npm test        # SDK smoke test (keyring + Pay Address validation)
```

## Tech

- Vite + vanilla JS single-page app, localStorage persistence, static deploy (Cloudflare Pages)
- `@anomaorg/anoma-app-sdk` v2.0.1 — `initSdk`, `createUserKeyring`, `getPayAddressFromKeyring`, `isValidPayAddress`, keyring JSON (de)serialization
- Invoice links encode the payload (amount, memo, due date, split, Pay Addresses) in the URL hash — no server, no keys in the link
- Transfer integration target (pending Heliax credentials): `TransferBuilder` + `ParametersDraftResolver` (multi-receiver for splits) + `PayloadBuilder` → `TransferBackendClient.transfer()`, status polled to `Proven`; chain: BSC, asset: USDT

## Roadmap

- On credentials: real shielded transfer with multi-receiver split, balance discovery, mint/burn
- Passkey-derived keyring (`createUserKeyringFromPasskey`), recurring invoices, multi-collaborator splits, PDF receipts
