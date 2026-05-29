# Little Logs 💊🌡️📋
### Family illness tracker — built for co-parents

---

## What this is
A full React web app that works as a Progressive Web App (PWA) on any iPhone or Android. 
Both parents see the same logs in real time. No App Store needed.

---

## Deploy in 5 steps (free, no coding required)

### Step 1 — Create a GitHub account
Go to github.com and sign up for a free account if you don't have one.

### Step 2 — Upload this project to GitHub
1. Go to github.com → click the green "New" button → name it `little-logs`
2. Click "uploading an existing file" 
3. Drag and drop ALL the files from this folder into the upload area
4. Click "Commit changes"

### Step 3 — Connect to Netlify
1. Go to netlify.com → sign up free with your GitHub account
2. Click "Add new site" → "Import an existing project"
3. Choose GitHub → select your `little-logs` repo
4. Build settings will auto-fill from netlify.toml — just click "Deploy site"
5. Netlify gives you a free URL like: `little-logs-abc123.netlify.app`

### Step 4 — Set up Supabase (for real-time partner sync)
1. Go to supabase.com → create a free account → New Project → name it `LittleLogs`
2. Go to Settings → API → copy your Project URL and anon public key
3. In Netlify: go to Site Settings → Environment Variables → add:
   - `REACT_APP_SUPABASE_URL` = your Project URL
   - `REACT_APP_SUPABASE_ANON_KEY` = your anon public key
4. In Supabase, run this SQL in the SQL Editor to create your tables:

```sql
create table children (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  age text,
  weight_lbs numeric,
  avatar text,
  color text,
  created_at timestamp default now()
);

create table logs (
  id uuid primary key default gen_random_uuid(),
  child_id uuid,
  logged_by text,
  type text not null,
  medicine text,
  dose text,
  interval_hours numeric,
  next_dose_at timestamp,
  temperature numeric,
  symptoms text,
  severity numeric,
  notes text,
  logged_at timestamp default now()
);
```

5. In Netlify, trigger a redeploy: Deploys → "Trigger deploy"

### Step 5 — Install on your iPhones
1. Open Safari on your iPhone
2. Go to your Netlify URL (e.g. little-logs-abc123.netlify.app)
3. Tap the Share button (box with arrow) → "Add to Home Screen"
4. Name it "Little Logs" → tap Add
5. The app icon appears on your home screen — tap it to open!
6. Share the same URL with your partner so they can install it too

---

## Using the app without Supabase
The app works 100% without Supabase — all data saves to your phone's local storage.
The only difference is partner sync won't be live — your partner won't see your logs in real time.
You can add Supabase later at any point without rebuilding anything.

---

## Adding children
When you first open the app, it asks you to add a child.
You can add more children any time by tapping the + button next to the child cards.

---

## Features
- 💊 Medicine logging with dose timer and next-dose countdown
- 🌡️ Temperature tracking with fever trend chart  
- 📋 Symptom logging with severity scale
- 👫 Co-parent activity feed
- 🔔 In-app dose reminders
- 💛 Motivational messages after each log
- ☀️ Dark/light mode toggle
- 📱 Installs on iPhone as a PWA (no App Store needed)

---

## Need help?
The Netlify community forum (answers.netlify.com) and Supabase docs (supabase.com/docs) 
both have active communities that answer beginner questions quickly.
