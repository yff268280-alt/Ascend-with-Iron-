# ASCEND WITH IRON

ASCEND WITH IRON is a workout and strength-progress tracker published as a static Progressive Web App (PWA).

## Live website

https://yff268280-alt.github.io/Ascend-with-Iron-/

## Install on Android

1. Open the website in Google Chrome.
2. When the **Install ASCEND WITH IRON** button appears, tap it.
3. Confirm installation. If Chrome does not show the button, open the browser menu and choose **Install app** or **Add to Home screen** when available.

The app uses a web manifest and service worker for installation and app-shell caching. Account sign-in and cloud synchronization still require an internet connection.

## Google indexing

- `robots.txt` allows search crawlers.
- `sitemap.xml` lists the canonical website URL.
- Add the website to Google Search Console and submit `https://yff268280-alt.github.io/Ascend-with-Iron-/sitemap.xml` to request indexing. Google controls discovery, indexing, and ranking; this is not immediate or guaranteed.

## Supabase configuration

The app continues to read its existing `config.js`. Keep only the Supabase project URL and a browser-safe publishable/anon key in client-side code. Never put a Supabase secret or service-role key in this repository.
