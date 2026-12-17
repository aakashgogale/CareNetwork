# Marketplace (interactive demo)

Search, caregiver profiles, bookings, reviews and accounts. Everything runs in
the browser against **simulated** data until a real backend is connected.

## What is simulated

| Area | Demo behaviour | Real integration needed |
| --- | --- | --- |
| Data | Seeded caregivers, families, reviews and bookings (`data/seed.ts`), stored in `localStorage` (`carenetwork.demo.db.v1`), synced across tabs | Database and API |
| Network | Random 40–800 ms latency per call (`api/mock/mockApi.ts`) | HTTP client |
| Sign-in | Password-less persona switch and sign-up (`carenetwork.demo.session.v1`) | Auth provider (sessions/cookies, verification) |
| Other party | "Demo control" buttons accept, decline, confirm or complete as the other side; those events are flagged `simulated` | Real caregiver/family accounts and notifications |
| Payments | Price breakdown only, no card, labelled "No payment" | Payments and payouts |
| Verification badges | Sample dated badges | Background-check provider results |
| Messages | None sent | Email/SMS/push, in-app messaging |

The UI marks all of this. The **Demo mode** pill (bottom left) explains it, switches persona and resets data. Dashed **Simulated** tags sit next to demo-only data, payments and controls.

## Architecture

```
api/
  types.ts        Domain model shared by UI and backend
  contract.ts     CareNetworkApi (what a backend must implement), DemoControls (demo-only), ApiError
  mock/           SIMULATED backend: mockStore (localStorage), mockApi (rules, auth, latency)
  index.ts        The single swap point: `api`, `demoControls`, `isSimulated`
data/seed.ts      Deterministic sample data (seeded PRNG; bookings placed relative to today)
lib/              Pure logic: search + synonyms, availability slots, booking state machine, URL filters, formatting
hooks/queries.ts  TanStack Query keys, queries and mutations (targeted invalidation)
components/       Search combobox + palette, filters, provider card, booking card, tracker, forms, demo panel
pages/            /find-care/search, /caregivers/:id, /bookings/:id, /account
```

- The booking state machine lives in `lib/bookingRules.ts`. The mock server enforces it, and the UI reads the same table to decide which actions to show.
- Search (`lib/search.ts`) is a pure function: token-prefix matching over each caregiver's name, headline, city, skills and service synonyms (e.g. "babysitter", "elderly care", "dog walker"), then filters, counts and a confidence-weighted sort.
- Filters live in the URL (`hooks/useSearchFilters.ts`), so searches are shareable and Back works.

## Connecting a real backend

1. Implement `CareNetworkApi` in e.g. `api/http/httpApi.ts`, calling `import.meta.env.VITE_API_BASE_URL`. Map HTTP errors to `ApiError` codes (`UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `VALIDATION`).
2. In `api/index.ts`, set `isSimulated = false`, `api = httpApi` and `demoControls = null`. The demo pill, the persona picker and the simulate buttons then disappear on their own.
3. Make `subscribe` listen to server push (WebSocket/SSE) so open screens refresh when the other party acts.

No component imports from `api/mock/`; only `api/index.ts` does.

## Booking lifecycle

```
requested ─accept→ accepted ─confirm→ confirmed ─complete→ completed → review
    └─decline / cancel──┴──────cancel──────┘→ declined | cancelled
```

Requests are validated against live availability. If two people take the same slot, the second gets a `CONFLICT` and the calendar refreshes.
