# Sprint audit — 13 Dec 2026

This note was written on `cursor/sprint-hardening-75f9`. Those fixes now live on `development`, together with the study-dojo work from `cursor/development-de18`. `main` was not edited.

The app is Kimetsu No Gakusha: a Next.js client and a Flask + MongoDB API for accounts, quizzes, training, battles, and a leaderboard.

## Resolved

### Critical and major

- Battle victory XP followed the client's `outcome` flag. Completion now uses server-tracked HP. A session with no recorded actions cannot be completed.
- The arena always posted `selectedOptionId: 0`, so the server could not score the real choice. The client now sends the chosen option and applies the HP, spirit, combo, and stage returned by the server. Abilities are recorded the same way.
- Multi-phase bosses jumped to the final phase on the first hit because phase detection walked the phase list backwards. Phase detection now stays on a phase until boss HP falls through that phase's floor. The server uses the same rule.
- Quiz list responses included `correct` on every option. Public question payloads omit it. `POST /quiz/:id/verify` only confirms an attempt already stored on a battle or training session.
- A known-correct battle question could be submitted on every hit. Each pass through the question pool must use a technique once before it can repeat. The question must also belong to the battle's allowed tiers.
- Training XP used the client-supplied phase number, so every answer could be priced as the hardest phase. Phase and XP now come from the question text (`Phase N`) and the stored phase config. The same question cannot be submitted twice in one session. A perfect phase now receives its configured bonus when the session is completed.
- The training finale granted a local +500 XP that the server never stored. That grant was removed.
- The level bar divided career XP by the current level's requirement, so it sat at 100% after the first level. Profiles now include `xpInLevel`, and the sidebar and Soul Sync bars use it. The client XP curve matches the server.
- Profile responses omitted email, so Settings showed a blank identity. The signed-in user's email is included on their own profile.
- Error handlers and the auth middleware returned raw exception text. Those responses now use stable error codes. Production startup refuses default secrets, debug mode, and `CORS_ORIGINS=*`.
- Refresh tokens were accepted for missing or inactive users. Refresh now requires an active account.
- Login honored an unchecked `redirect` query. Redirects must be same-site paths.
- Avatar uploads reused the original filename and were not served through the API proxy. Files are stored under a random name and served from `/api/v1/uploads/...` with `X-Content-Type-Options: nosniff`.
- `backend/.env` and compiled `__pycache__` files were tracked even though gitignore already excluded them. They are removed from the index. The working copy of `.env` is left in place. Its values match the example placeholders, except `CORS_ORIGINS`, which is a single character and should be set to real frontend origins before any shared deployment.

### Moderate and minor

- Auth register, login, and password change are rate limited inside each server process.
- Invalid document ids and non-object JSON bodies return 4xx responses instead of 500s.
- Profile image URLs must be an uploaded path or `https`.
- Battle completion retries up to three times before giving up.
- Starting a battle no longer depends on `player.level`, so a level-up during the victory screen does not open a second session.
- The communications badge started at 2 while the inbox was empty. It starts at 0. The panel fits a phone width.
- The mobile menu scrim is a button with an accessible name. Login fields expose errors to assistive tech, and the password visibility control has a name.
- A `console.log` in the combat quiz was removed.
- App-router `not-found` and `error` screens were added.
- The pagination component did not typecheck against the current button variants. `npm run typecheck` now passes.
- The backend README listed port 8000. The server default is 5000.

## Tests and build

- `python3 -m unittest tests.test_core_rules` — 14 tests, all passed. They cover the XP curve, phase changes, abilities, hidden quiz answers, question-cycle repeats, and training phase parsing. They do not connect to MongoDB.
- `npx tsc -p tsconfig.json --noEmit` — passed.
- `npm run build` — passed. Next.js prints that ESLint is not installed, then continues and finishes the production build.
- The battle, training, and auth flows were not exercised in a browser. This environment has no MongoDB service, so the API was not booted against a database.

## Deferred

- Optimistic training XP is still applied in the browser at the end of a phase. The server writes XP only when the session is completed, and that response replaces the local total. Leaving mid-session drops the unsaved XP.
- Rate limits are per process, not shared across Gunicorn workers.
- Password changes do not revoke tokens that were already issued.
- `npm audit` reports existing dependency advisories. They were not force-upgraded.
- ESLint is not in `package.json`, so the production build cannot lint.
- Several shadcn components and `frontend/src/components/entrance/entrance-form.tsx` are unused. The live login form is `enrollment-form.tsx`.
- Landing and background art still depend on external image URLs.
- Notifications are an empty local inbox. There is no notification API.
- No Docker or host-specific deploy manifest was added. Set `MONGODB_URI`, unique secrets, `FLASK_ENV=production`, `FLASK_DEBUG=false`, `CORS_ORIGINS`, and `BACKEND_URL` for the host you choose. `GET /api/v1/health` is the liveness check.
