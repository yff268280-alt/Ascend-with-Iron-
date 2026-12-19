# IRON TRACK PRO — Global Leaderboard starter

English-language responsive PWA starter. Includes local workout logging, Supabase email sign-up/sign-in, and reading the global leaderboard view.

## Configure Supabase
1. Open `www/config.js`.
2. Set `supabaseUrl` to your project's Project URL.
3. Set `supabasePublishableKey` to the `sb_publishable_...` key only.
4. Never put an `sb_secret_...` key in browser code.
5. Ensure the SQL setup has created `public.profiles`, the signup trigger, and `public.global_leaderboard` with RLS policies.

## Run
Serve the `www` folder from a local web server or deploy it to an HTTPS static host. Opening `index.html` directly may prevent some browser features from working.

## Important limitations
- Workout entries are currently stored in this browser's localStorage; they are not synced to the cloud.
- Rank points are not automatically awarded by this starter. Do not treat leaderboard scores as verified strength results until server-side scoring and anti-cheat validation are implemented.
- Email confirmation settings are controlled in Supabase Authentication.
