# Plan: redesign, then data protection

Redesign the app to be minimalist with animations like popular apps, then protect saved leads. This file holds the tasks, tests and progress. `DESIGN.md` (created in step 1) holds design rules only.

## Progress
Tick a box once its branch is merged into `main`.

- [x] Contest button removed
- [ ] 1. Visual style (`design/visual-style`)
- [ ] 2. Restyle Scan (`restyle/scan`)
- [ ] 2. Restyle Review (`restyle/review`)
- [ ] 2. Restyle My Leads (`restyle/my-leads`)
- [ ] 2. Restyle Lead Detail (`restyle/lead-detail`)
- [ ] 2. Restyle AI Follow-up (`restyle/ai-follow-up`)
- [ ] 2. Restyle Settings (`restyle/settings`)
- [ ] 3. Animations (`feature/animations`)
- [ ] 4. Protect saved leads (`feature/protect-leads`)

## Branch workflow
One feature at a time, each in a new session and on its own branch.
1. Create the branch from an up-to-date `main`.
2. Build, run that feature's tests, commit on the branch.
3. The owner tries it. **Merge into `main` only when they say they are happy.**
4. Tick the box above, then start the next branch.

Deploy only from `main`, and only when asked. Deploying rewrites `CACHE_NAME` in `app/sw.js`, so commit that change.

## 1. Visual style
Mock up the Scan screen (colours, spacing, type, icons instead of emoji, animation style). After approval, write `DESIGN.md` and add "Read DESIGN.md before any UI work" to `CLAUDE.md`.

| # | Test | Expected |
|---|---|---|
| V1 | Owner reviews the mock-up at phone width | Uncluttered, main action obvious |
| V2 | Check text and button colour contrast | At least 4.5:1 for normal text |
| V3 | Open `DESIGN.md` in a new session | Enough to restyle a screen without earlier chats |

## 2. Restyle screens
Follow `DESIGN.md` and change only that screen and the shared styles it needs. Keep the saved lead format as it is.

| # | Test (each screen) | Expected |
|---|---|---|
| S1 | Use every button and input | Same behaviour as before |
| S2 | View at 375px and desktop widths | No overlap or sideways scrolling; bottom navigation hides nothing |
| S3 | Show Arabic and bilingual leads | Right-to-left text correct |
| S4 | Show long names and empty states | Layout holds |
| S5 | Recheck screens already restyled | Unchanged |
| S6 | Settings only: look at the version label | Centred and readable |

## 3. Animations
Screen transitions, button press feedback and loading placeholders, as set out in `DESIGN.md`.

| # | Test | Expected |
|---|---|---|
| M1 | Move between all screens, including quick repeated taps | Smooth, correct screen, nothing stuck |
| M2 | Scan a card and draft a follow-up | Placeholder shows, then clears on success and failure |
| M3 | Turn on "reduce motion" | Movement removed or minimal |

## 4. Protect saved leads
- Call `navigator.storage.persist()`, if available, after a lead is saved.
- Catch errors in `saveLeads`; show them with `showToast` and keep the Review form filled in. Save, update and delete must not report success on failure.
- Add "Download backup" and "Restore backup" in Settings, styled per `DESIGN.md`. Backup is JSON of leads and About Me, **without the API key**, via `triggerFileDownload`. Restore validates the file, merges by lead `id` keeping the newer `updatedAt`, then calls `renderLeadsList`.

| # | Test | Expected |
|---|---|---|
| P1 | Save a lead, reload | Still there; no console errors, even where `persist` is unsupported |
| P2 | Make `setItem` throw, then save, update and delete | Error shown, no success message, form and stored leads unchanged |
| P3 | Download backup | All leads and About Me, no API key |
| P4 | Delete all data, restore | Leads, Arabic names, thumbnails and About Me return |
| P5 | Restore the same file twice | No duplicates |
| P6 | Restore a backup older than an edited lead | Newer edit kept |
| P7 | Restore an invalid file | Error shown, data unchanged |

## Release checks (after each deploy)
| # | Test | Expected |
|---|---|---|
| R1 | Open an installed older version | "New version available" banner; Refresh updates |
| R2 | Check leads after updating | All still there |
| R3 | Open in airplane mode | App loads, saved leads show |

## Testing notes
Preview locally with made-up leads and check the console. The owner runs the tests that need a real phone or a Gemini key (V1, M2, R1 to R3).
