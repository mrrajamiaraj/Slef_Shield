# SelfShield

[![CI](https://github.com/mrrajamiaraj/Slef_Shield/actions/workflows/ci.yml/badge.svg)](https://github.com/mrrajamiaraj/Slef_Shield/actions/workflows/ci.yml)

A clickable prototype of a money assistant for international students. It answers one question first: **how many months can you keep studying if something goes wrong?** Then it shows what you could do about it, and asks before anything moves.

**[Open the live demo](https://mrrajamiaraj.github.io/Slef_Shield/)**

![The dashboard: 4.6 months of runway on a dark airport-style board, with a warning, account balances and the first possible shortfall](docs/dashboard.png)

> **This is a front-end prototype.** The student, accounts, balances and transfers are made up, there is no server, and no real money or bank is involved.

## What you can try

| Screen | What it shows |
|---|---|
| Dashboard | Months of "runway" left, the earliest shortage, and upcoming payments on a departure board |
| Scenarios | Ten setbacks, such as a blocked transfer, a falling home currency, illness or lost work. Change how long one lasts, combine it with others, and compare responses |
| Action centre | Suggested transfers as boarding passes, each needing your approval |
| Recovery | A step-by-step plan after a setback |
| Plan, Credit, Settings | Budget and work hours, credit history, limits and family sharing |
| Assistant | A chat panel with prepared answers |

It has light and dark themes, works by keyboard and swipe, and respects the reduced-motion setting.

## How the scenario numbers work

`lib/scenario-model.ts` does not simulate a budget. The design defines results for losing work for 4, 8 and 12 weeks; other lengths are interpolated between those points, and other setbacks shift the same curve. The figures show how the interface behaves and are not financial advice.

## Run it

You need Node.js 20 or newer.

```bash
git clone https://github.com/mrrajamiaraj/Slef_Shield.git
cd Slef_Shield
npm ci
npm run dev
```

Open <http://localhost:3000>.

## Built with

Next.js 14, React 18, TypeScript, Tailwind CSS and Recharts, exported as a static site. Pushing to `main` publishes it to GitHub Pages.

| Folder | Contents |
|---|---|
| `app/` | One folder per screen |
| `components/ui/` | Building blocks such as the split-flap board, boarding pass and status pills |
| `components/sections/` | Larger parts of each screen |
| `lib/mock-data.ts` | Every name and number shown |
| `lib/scenario-model.ts` | The scenario curves |

## Author

Designed and built by [Md. Raja Mia Raj](https://github.com/mrrajamiaraj).
