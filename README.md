# GITEX Leadedex

A mobile-first business card scanner and mini contact manager. Photograph a card, let Google's Gemini AI read it, save the contact as a lead, and draft a follow-up message.

**Try it:** https://gitex-leadedex.web.app

## Why I'm building this

This is a portfolio piece, and my way of learning app development and hosting without a coding background. It is a work in progress. Next up is a cleaner, more minimalist design with smoother animations, and later possibly syncing leads between devices.

## What it does

- Reads English, Arabic and bilingual business cards
- Lets you check and correct the details before saving
- Tags leads as Hot, Warm or Cold, with notes on where you met
- Searches and filters your leads
- Drafts follow-ups for WhatsApp, email or LinkedIn in a friendly, professional or short tone
- Exports to CSV (spreadsheets) or vCard (phone contacts)

## Getting started

### 1. Install the app

Installing is optional, but it gives you a home screen icon and a full-screen app.

**iPhone or iPad**
1. Open https://gitex-leadedex.web.app in Safari.
2. Tap the **Share** button.
3. Tap **Add to Home Screen**, then **Add**.

**Android**
1. Open https://gitex-leadedex.web.app in Chrome.
2. Tap the **⋮** menu.
3. Tap **Install app** or **Add to Home screen**, then confirm.

Menu names can differ slightly between versions. Add your API key *after* installing, from the home screen icon: on iPhone, the installed app doesn't share saved data with Safari.

### 2. Get a Gemini API key

An API key is like a password that lets the app use Gemini on your behalf.

1. Go to [Google AI Studio](https://aistudio.google.com/apikey) and sign in with a Google account.
2. Click **Create API key**, and choose or create a project if asked.
3. Copy the key.
4. In the app, open **Settings**, paste the key and tap **Save API Key**.

Google offers a free tier with usage limits. Check Google's current pricing and terms, including how data sent on the free tier may be used. Don't share your key.

### 3. Tell it about you (optional)

In **Settings**, fill in **About Me** so follow-up drafts mention who you are and what you're looking for.

## Using the app

1. **Scan:** tap **Scan a Card** to use the camera, or **Upload Photo**.
2. **Review:** correct any mistakes, choose a priority, add a note and tap **Save Lead**.
3. **Find:** open **My Leads** to search or filter.
4. **Follow up:** open a lead and tap **Write AI Follow-up**. Edit the draft, then copy it or send it by WhatsApp or email. For LinkedIn, copy and paste it. Nothing is sent without you.
5. **Export:** in **Settings**, download a CSV or vCard file.

### Updates

When a new version is available, the app shows a banner. Tap **Refresh** to update.

### Your data

- Leads, your profile and your API key are stored only in your browser on your device. There is no account or sync.
- To read a card, its photo is sent to Google's Gemini API. To draft a follow-up, the lead's name, job title, company and your notes are sent, along with your About Me details.
- Clearing browser data or removing the app can erase your leads, so export them regularly.
- **Delete All Data** in **Settings** removes everything from the device.

## Project files

Built with plain HTML, CSS and JavaScript: no framework and no build step.

| File | What it does |
| --- | --- |
| `app/index.html` | The structure of every screen |
| `app/style.css` | Colours, layout and appearance |
| `app/app.js` | How the app behaves: scanning, Gemini requests, saving leads, follow-ups, exports and the update banner |
| `app/sw.js` | Service worker: keeps a copy of the app on the device so it opens offline, and handles updates |
| `app/manifest.json` | Tells phones the app's name, icon and colours when installed |
| `app/icons/` | Home screen and browser icons |
| `scripts/stamp-sw-version.js` | Gives each deployment a new version number so installed apps notice the update |
| `firebase.json` | Firebase Hosting settings: which folder to publish and how files are cached |
| `Assets/` | Sample business card images for trying out scanning |
| `.claude/launch.json` | Local preview settings for Claude Code |
| `CLAUDE.md` | Project notes and rules for the Claude Code AI assistant |
| `.gitignore` | Lists files that Git should not upload |
| `README.md` | This page |

## Running it yourself

You need [Python](https://www.python.org/) for a local preview. From the project folder:

```
python -m http.server 8080 --directory app
```

Then open http://localhost:8080. Scanning and follow-ups need an internet connection and your API key.

To host your own copy, install [Node.js](https://nodejs.org/) and the [Firebase CLI](https://firebase.google.com/docs/cli), create a Firebase project, then run:

```
firebase login
firebase deploy --project YOUR_PROJECT_ID
```

## Version history

| Version | Features | Next steps |
| --- | --- | --- |
| 0 | <ul><li>Reads English, Arabic and bilingual cards</li><li>Review and edit before saving</li><li>Hot, Warm and Cold tags with notes</li><li>Search and filter</li><li>AI follow-ups for WhatsApp, email and LinkedIn</li><li>CSV and vCard export</li><li>Installable, opens offline, with an update banner</li></ul> | <ul><li>Cleaner, minimalist design</li><li>Smoother animations and interactions like popular apps</li><li>Later: explore syncing leads between devices</li></ul> |
