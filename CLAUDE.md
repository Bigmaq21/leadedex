# GITEX Leadedex

Mobile-first installable web app (PWA): scan a business card, extract details with Gemini, tag the lead, draft a follow-up, export to CSV or vCard. Plain HTML, CSS and JavaScript in `app/`, with no framework, build step or `package.json`.

## Goals
- Good UI/UX: minimalist and uncluttered, with animations and interactions that feel like popular apps.
- Updates reach every installed device seamlessly.
- Leads stay in `localStorage` for now. Sync comes only after the look and features are final.

## Plan
Check `PLAN.md` before starting a feature, follow its branch workflow, and update its progress when you finish.

## Run and deploy
- Preview: `python -m http.server 8080 --directory app`
- Deploy: `firebase deploy`

## Rules
- No need to bump `CACHE_NAME` in `app/sw.js` by hand; `scripts/stamp-sw-version.js` sets it on every deploy.
- App updates wait for the user: a new version downloads in the background, then `app/app.js` shows a "New version available" banner, and tapping Refresh sends `SKIP_WAITING` to `app/sw.js`. Don't call `skipWaiting()` on install, and keep pages served from the cache so HTML, CSS and JavaScript stay on the same version.
- Add any new app file to `APP_SHELL_ASSETS` in `app/sw.js`, or it won't be available offline.
- Changes to the lead format must still load leads already saved.
- Each user enters their own Gemini API key. Never hardcode one.
- Show card and AI text with `textContent`, never `innerHTML`.
- Cards can be English, Arabic or both; keep right-to-left display working.
- AI prompts must not invent details.

## External services
- Gemini model: `GEMINI_MODEL` in `app/app.js`.
