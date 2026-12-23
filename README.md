# AccessMap

A campus accessibility map for the University of Birmingham. Students can see
which lifts, ramps, automatic doors and other features are working, report
problems, and get notified when something they rely on changes.

Built by team BinaryBandits as a 2025-26 Software Engineering group project.

![Campus map with status markers for each building](tests/integration/screenshots/IT-7.2-moderator-moderation-page-accessible.png)

## Features

- Interactive map and an accessible list view, with search and status filters
- Personal accessibility preferences, including a high contrast mode
- Issue reporting for individual features
- Moderation page to approve or reject reports and update feature status
- Live notifications

| Feature details | Moderation |
|---|---|
| ![Building popup listing accessibility features](tests/unit/screenshots/UT-5.2.2-yellow-marker-under-repair.png) | ![Pending report on the moderation page](tests/integration/screenshots/IT-6.2-moderation-page-after-report-submitted.png) |

## Built with

React, Vite, React Router, Leaflet with OpenStreetMap, styled-components and
Supabase (Postgres, authentication and realtime). Tested with Vitest,
Playwright and axe-core.

## Running it locally

You need a recent version of Node.js (20.19+ or 22.12+) and your own Supabase project.

```sh
git clone https://github.com/cpu-espiritu/campus-access-map.git
cd campus-access-map
npm install
cp .env.example .env
```

Follow [database/SUPABASE.md](database/SUPABASE.md) to set up the database, fill
in `.env`, then run:

```sh
npm run dev
```

## Testing

```sh
npm test                   # unit and component tests
npx playwright install     # first time only
npm run test:browsers      # end-to-end tests
```

The [test plan](tests/TESTPLAN.md) has the full results and screenshots. Two
evidence videos are left out because they are over GitHub's file size limit, and
some screenshots are cropped to remove browser bars.

## Team

Cat Tran, Charles East, Nurmuhammad Nazmi, Ollie Bignell, Paulino Espiritu,
br1an11 and migam830.

## About this copy

This is a public copy of a private university repository. Commit authors, dates
and messages are preserved, but credentials and teammates' email addresses have
been removed from the history. Feature statuses are demo data, not live campus
information.
