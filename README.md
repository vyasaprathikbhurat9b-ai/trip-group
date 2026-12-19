# Trip Group

Split trip expenses fairly between friends. Everyone logs what they spend, whenever they spend it, and Trip Group shows who pays whom.

## Features

- Start a group and share one invite link. No signup, friends join with just a name.
- Log expenses on any day, and choose exactly who each one is split between.
- Live updates: new expenses appear for everyone in the group.
- A settle-up screen that works out balances and the payments needed to even everyone out.

## Setup

1. Install [Node.js](https://nodejs.org) (LTS version).
2. Install the packages:
   ```
   npm install
   ```
3. Create a free project at [supabase.com](https://supabase.com), then:
   - Open **SQL Editor**, paste the contents of `supabase/schema.sql`, and run it once.
   - Open **Authentication**, then **Sign In / Providers**, and turn on **Anonymous Sign-Ins**.
4. Copy `.env.example` to a new file named `.env` and fill in your Supabase project URL and public (anon / publishable) key. Never use the secret or service_role key.
5. Start the app:
   ```
   npm run dev
   ```

## Scripts

| Command         | What it does                 |
| --------------- | ---------------------------- |
| `npm run dev`   | Starts the app locally       |
| `npm test`      | Runs the settle-up tests     |
| `npm run build` | Builds the app for deploying |

## How settling works

All money is stored in paise (whole numbers) to avoid rounding bugs. For each person the app adds up what they paid and what their share of everything was. The difference is their balance. Then it repeatedly matches the person who owes the most with the person owed the most, which never needs more than (people - 1) payments. The logic lives in `src/lib/settle.js` and is covered by tests in `src/lib/settle.test.js`.

## Deploying

The app is a static React site, so it works on Vercel's free plan. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables in the Vercel project settings. The included `vercel.json` makes invite links work when opened directly.

## Project structure

- `src/pages`: one file per screen
- `src/components`: small reusable pieces
- `src/lib`: settle-up logic, money helpers, Supabase connection
- `supabase/schema.sql`: database tables, security rules and functions
