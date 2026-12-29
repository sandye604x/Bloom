# Bloom – New Year's Resolution Tracker

**Small steps. Meaningful growth.**

A single-page React 18 / Vite application. Navigation switches panels without changing routes. All data is stored in browser `localStorage`; no accounts, backend or backup feature.

## Run locally

Requires Node.js 18+ and npm. Open this Bloom folder in VS Code and run:

```bash
npm install
npm run dev
```

Open the local address Vite prints, usually http://localhost:5173.

Build for production:

```bash
npm run build
```

## Features

- Dashboard with annual average progress, monthly trend, categories, targets and status-change history.
- Create, edit, view, search, filter and delete resolutions. All three status transitions require a nonempty explanation; every explanation is timestamped and retained.
- Monthly check-ins with reflection, achievements, challenges, priorities, rating and resolution selection.
- Analytics with live charts, status breakdown, category analysis and overdue goals.
- Annual reflection, shareable progress summary, clipboard, download and print.
- Year selector and reset control in Settings.
- Illustrative sample resolutions on first launch. To clear them, go to Settings → Clear all data.

## Calculations

Completed resolutions count as 100%. Overall annual progress is the arithmetic mean of effective progress across the selected year's resolutions. Empty years display 0%. Monthly historical progress uses recorded snapshots, not fabricated values; historical months without a snapshot show zero.

## Storage

`localStorage` key: `bloom-v2`. Data remains after refresh on the same browser unless browser site data is cleared. The app does not synchronize across devices. There is intentionally no JSON import/export backup functionality.

## Source files

- `src/App.jsx`: complete React UI and actions
- `src/data.js`: helpers and sample data
- `src/index.css`: responsive styling
- `src/main.jsx`: entry point
