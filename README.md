# QuietInvoice

Private invoices for freelancers and creators, built for the **BNB Privacy
Hackathon — AnomaPay track ("Onchain Privacy Made Easy")**.

Getting paid on a public chain means your income, client list, and rates are
public forever. QuietInvoice keeps the familiar invoice flow — send a link,
client clicks and pays — while the amount and the payer/payee relationship
stay off the public ledger via AnomaPay shielded transfers. When you need
accounting records, export a **selective-disclosure receipt** that shows only
what your accountant needs.

## Flow

1. **Create** — enter client name, amount (USDT), memo, due date; get a
   payment link (contains a Pay Address and invoice details, never keys).
2. **Pay** — the client opens the link, sees the amount plus a plain-language
   "who can see what" explainer, and pays with one shielded transfer.
3. **Reconcile** — invoice flips to *paid*; export a selective-disclosure
   receipt, and optionally split the payout to collaborators by percentage.

## Run the prototype

No build step — open `index.html` in any browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Status — honest labeling

This is a **front-end prototype**: invoice creation, payment-link
encode/parse, the shielded-payment step sequence, receipts, split math, and
the privacy comparison table all work locally, but every on-chain action is
**simulated** (the page says so in a banner) and the Pay Address is a demo
placeholder.

The real integration path uses `@anomaorg/anoma-app-sdk`: passkey-derived
keyring → Pay Address → `TransferBuilder` shielded transfer with backend
proof generation → settlement on BNB Chain. Live transfers additionally
require Heliax-issued backend/indexer credentials, which is the next step.
