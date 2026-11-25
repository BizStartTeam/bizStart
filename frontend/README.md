# Biashangu frontend

React + TypeScript + Vite. A lightweight interface for preparing a small-business start-up budget in Kakuma, with amounts in Kenyan shillings.

## Run locally

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. `npm run build` checks TypeScript and builds the production files in `dist/`.

## Current features

- Responsive home, saved plans and quick guide views.
- English, Kiswahili and French language selection.
- Budget editor with item names, unit prices, quantities and units.
- Totals and remaining funding requirement in KES.
- Create, edit and delete budgets stored in IndexedDB through Dexie.

## Source layout

- `src/components/` — shared icons, start panel, instructions and budget editor.
- `src/lib/copy.ts` — interface translations; Kiswahili and French require native-speaker review before release.
- `src/lib/db.ts` — versioned local database and budget types.
- `src/lib/money.ts` — calculations in integer cents and currency formatting. Item totals round to the nearest cent before summing. Input limits keep arithmetic within JavaScript's safe integer range.
- `src/App.tsx` — navigation, local loading and save/delete actions.

## Integration boundaries

This version saves only in this browser. Clearing site data or losing the device can remove plans. There is no cloud backup, authentication, Django API integration, AI service or service worker yet. The installed PWA dependency is not configured, so reloading the application itself offline is not supported yet.

For the next iteration, replace the local-only persistence actions with a per-user repository and synchronization queue. Agree on server IDs, versions, validation and rounding rules before integrating Django. The current local types are UI models, not a final API contract.

Never put API secrets into Vite environment variables exposed to the browser. Keep provider calls in Django.
