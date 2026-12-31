# My 2027 planner

React (Next.js) with your own sign-in, saving to Postgres.

## Run it

```bash
npm install
cp .env.example .env     # first time only
npm run db:setup         # makes the database and tables, safe to repeat
npm run build && npm start
```

Open http://localhost:3100 and create your account. Then Settings, Import a file brings in a backup.
Use `npm run dev` instead while changing the code.

## Where things are

- `app/`: pages and the API (`app/api`)
- `components/`: one file per page, plus the dialogs and shared pieces
- `lib/logic.ts`: streaks, XP, goals and other rules. `lib/store.ts`: saving, offline queue
- `db/schema.sql`: tables. Each habit, goal, day and so on is one row in `items`, tied to its owner
- `money_by_month`: a view for looking at your money with SQL

## Moving to Supabase

1. Download the SSL certificate from the project's database settings and leave it in Downloads.
2. `npm run db:connect` asks for the Session pooler address and the password, tries them and saves them in `.env`.
3. `npm run db:move` copies everything and compares every row. It only reads the database on this computer.
4. Change `DATABASE_URL` to the Supabase address and start the app again. To go back, change it back.

## Putting it on Vercel

1. Finish "Moving to Supabase" first. `npm run db:move` also makes the tables.
2. In Vercel, import this repository. `vercel.json` runs it in Dublin, next to the database.
3. Add `DATABASE_URL` (`npm run db:copy` puts the value on your clipboard) and deploy.

Anyone with the link can make an account and sees only their own planner. `ALLOW_SIGNUPS=false` closes that,
`SIGNUPS_PER_HOUR` (30) slows it down. Each person has 40 MB for photos.

## Forgot password

`npm run mail:connect` asks for a Gmail address and an app password (Google Account, Security, App passwords), tries them
and saves `MAIL_USER` and `MAIL_PASSWORD`. Add the same two in Vercel. Without them the link on the sign-in page is hidden.

## Reminders as notifications

`npm run push:setup https://your-site` starts a clock in the Supabase database (`pg_cron`). Every minute it looks for due
reminders and, only if there are any, calls `/api/push/run`, which sends them. `npm run push:setup off` stops it.
Each device is switched on in Settings. On an iPhone the planner has to be on the Home Screen first.

## Test

`npm test` builds a separate copy against the `planner_test` database, so it never touches your planner. It needs Google Chrome.

## Looks and movement

- `app/themes.css`: one block of colours per theme. `lib/theme-list.ts` holds the names. Add a theme by adding one entry to each.
- `app/motion.css` and `lib/motion.ts`: entrances, dialogs, sliding tabs, charts. All of it switches off when the device asks for less movement.
- `lib/meadow.ts`: the living landscape (grass, birds, butterflies, smoke, water). It pauses when off screen.
