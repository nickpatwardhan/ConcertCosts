# Concert Cost Tracker

A friendly web app for logging concerts you went to, what you spent, and how fun they were — with a dashboard of totals and charts. Built with **Next.js**, **Tailwind CSS**, **daisyUI**, **Supabase**, and **Recharts**.

## Run it on your computer

### 1. Environment variables

1. Copy `.env.local.example` to a new file named `.env.local` (same folder as this README).
2. In [Supabase](https://supabase.com), open your **ConcertCosts** project.
3. Go to **Project Settings → API** (or use the **Connect** dialog).
4. Copy the **Project URL** into `NEXT_PUBLIC_SUPABASE_URL`.
5. Copy the **publishable** (or **anon public**) key into `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

**Important:** Use only the public anon/publishable key in this app. Do **not** put the **service role** or any secret key here — those belong only on a trusted server.

### 2. Install and start

```bash
npm install
npm run dev
```

After you create or change `.env.local`, **stop** the dev server (Ctrl+C in the terminal) and run `npm run dev` again so Next.js picks up the new values.

Open the address shown in the terminal (usually [http://localhost:3000](http://localhost:3000)).

### 3. Try the app

1. Click **Create account** on the login page, enter email and password, then sign in (if your project asks you to confirm email, check your inbox).
2. Use **Add Concert** to save a show.
3. Open **My Concerts** and **Dashboard** to see your data and charts.

Your concert rows are private: Supabase **Row Level Security** means each account only sees its own concerts.

## Scripts

| Command        | What it does              |
| -------------- | ------------------------- |
| `npm run dev`    | Local development server  |
| `npm run build`  | Production build          |
| `npm run start`  | Run production build      |
| `npm run lint`   | ESLint                    |

## Tech stack

- Next.js (App Router), React, TypeScript  
- Tailwind CSS + daisyUI (themes)  
- Supabase Auth + Postgres  
- Recharts  

## Deploy

This version is meant for **localhost** only; deployment is out of scope for now.
