# Kimetsu No Gakusha — project report

Kimetsu No Gakusha is a fan-made study game. A player enrolls as a slayer, practises three drills, and fights a boss by answering questions about breathing forms and corps facts. Rank and experience come from the answers the server records.

## Aims

The project has four aims.

1. A marker can clone the repository, start MongoDB, seed it, and play the path from the landing page to the leaderboard.
2. The three drills teach different question sets. A study note appears before the answer. The correct form is named only after the player commits.
3. A win, a grade, and the experience are decided on the server from stored answers. Posting a victory flag is not enough.
4. The landing hall and the in-app board show the same live ranking.

The questions are franchise knowledge: form names, where a cut lands, what a Nichirin blade is, what Total Concentration Breathing is. They are not a school syllabus. The aim is to make that knowledge the thing the player has to use in order to progress.

## Why the fight is the lesson

The combat loop is the learning mechanic. Each hit is a multiple-choice question.

In a drill, the screen shows a short study note first. The note describes the idea and does not name the correct option. The player then picks a form. The server checks the stored key, tells the player whether the pick was right, and only then names the form. Six questions make one drill. The summary shows the grade and the experience the server saved.

In a boss fight the same pattern is the attack. A correct form removes a slice of the boss's health. A wrong form costs the slayer health. The bars on screen follow the hit points the server returns after each answer. When the fight ends, the server ignores any victory flag in the request and uses the hit points it already stored. Experience is paid only if that record actually beats the boss.

The loop is there so reading the note and remembering the form are what move the game forward. A guess that the server marks wrong does not pay, and a request that claims a win without stored hits pays nothing.

## Design

The play sequence is enroll, drill, boss, leaderboard.

**Enroll.** The landing page offers flame, water, and sun. Choosing a card opens signup with that style already selected. The account stores the style, the slayer name, the title, and the affiliation. A new slayer is level 1, rank Mizunoto, with 0 XP.

**Drill.** Breathing, sword, and focus are three cards. Each opens its own six questions, two in each of Foundation, Refinement, and Mastery. Sword stays locked until level 2 and focus until level 3. The dojo cards show that lock, and the training API refuses the same modules: it will not return that module's questions, and it will not start the session. Fetching one question or verifying an answer uses the same levels. `GET /api/v1/quiz/:id` and `POST /api/v1/quiz/:id/verify` will not return a locked drill's prompt or its answer. Breathing stays available at level 1. A slayer at level 2 can start sword. Focus stays locked until level 3.

A correct answer pays the phase rate from the seed: 100, then 150, then 200 XP, two questions each. Six correct answers are 900 XP and grade S. That 900 XP reaches level 2, which opens the sword card. A second perfect drill reaches level 3, which opens focus. Grades below a perfect run are A at 83% and above, B at 66%, C at 50%, and D below that.

Each phase also carries a `phaseBonus` (75, 100, and 150). The session response includes it. The XP added at the end does not.

**Boss.** Four bosses, unlocked by level: Hand Demon at 1, Rui at 3, Enmu at 5, Akaza at 8. The server refuses to start a locked fight. Hand Demon loses 20% health per correct hit, so five correct hits empty the bar and pay 300 XP. The four Hand Demon questions repeat until the fight ends. During the fight the health bars follow the server. The result page opens only after a recorded win. A completion with no stored hits is a defeat, pays 0 XP, and the victory page does not announce a win.

**Leaderboard and settings.** The landing hall and the in-app board read the live season ranking. Settings save the name, title, affiliation, breathing style, portrait address, and banner address.

Detail of the collections and of which rule lives where is in [architecture.md](architecture.md).

## Implementation

The API is a Flask application factory in `backend/app/__init__.py`. Blueprints stay thin. Services hold the rules. MongoEngine documents are the collections listed in the architecture note. Passwords are bcrypt hashes. Sessions use JWT access and refresh tokens.

`backend/app/services/training_service.py` grades a drill from the answers stored on the session. The phase and the XP for each answer come from the question text, not from a phase number sent by the browser. `backend/app/services/battle_resolver.py` resolves each hit, and completion reads the hit points that call stored. `backend/app/services/battle_resolution.py` replays the same damage numbers, including Volt Dash (15% boss health) and Sun Burst (25% boss health and a 15% heal). `backend/app/utils/helpers.py` turns total XP into a level and a rank. Leaving a level costs `int(500 × 1.4 ^ (level − 1))` XP, up to level 10, Hashira.

The web app is Next.js 15 (App Router) and React 19. `frontend/src/lib/api.ts` calls the API. Next rewrites `/api` to the Flask process on port 5000. The drill screen and the arena both wait for the server's grade before they move on. The victory page reads a value written in this browser tab only after the server returned a win.

`backend/seed.py` loads the bosses, the three phases, 14 battle questions, and 18 drill questions. Question text is franchise material. The study notes were written for this project so that the note teaches the idea without giving the option away.

GitHub Actions (`.github/workflows/tests.yml`) runs the pytest suite on Python 3.12. It does not run the frontend typecheck. The typecheck command is `npm run typecheck` in `frontend/`.

## Tests

The suite is 24 tests. They do not need MongoDB. Ten of them call the replay function, the question serializer, the rank function, and the drill level gate. One of those calls `GET /api/v1/quiz/:id` and `POST /api/v1/quiz/:id/verify` with stand-in questions, so those routes are checked without MongoDB. Fourteen more, in `tests/test_core_rules.py`, check XP inside the current level, boss phase changes, ability spirit costs, question-cycle repeats, training phase labels, hidden answers, profile URL checks, and the production boot guard.

Run from `backend/`:

```bash
python -m pytest
```

On Python 3.12.3, with pytest 9.2.0, that command reported **24 passed**.

| Test | What it checks |
| --- | --- |
| `test_public_question_hides_the_answer_key` | A public question has the study note and no `correct` flag. The server-side dict still has the flag. |
| `test_new_slayer_starts_as_mizunoto` | 0 XP is level 1, Mizunoto, with 500 XP to the next rank. |
| `test_five_hundred_xp_reaches_the_next_rank` | 500 XP is level 2, Mizunoe. |
| `test_no_actions_is_a_defeat_with_no_xp` | A fight with no stored hits is a defeat, boss health stays at 100, and the XP is 0. |
| `test_five_correct_answers_defeat_the_hand_demon` | Five correct hits empty Hand Demon and pay 300 XP. |
| `test_wrong_answers_can_drop_the_slayer` | Nine wrong answers on Hand Demon drop a level-1 slayer and pay 0 XP. |
| `test_later_phases_use_their_own_damage` | Akaza's second phase uses that phase's damage, not the first phase's. |
| `test_volt_dash_is_counted` | A stored Volt Dash is counted in the replay. Four correct hits plus Volt Dash leave Hand Demon at 5% and are not a win. |
| `test_a_drill_below_its_level_is_refused_and_a_high_enough_level_is_accepted` | Level 1 can start breathing and cannot start sword. Level 2 can start sword and cannot start focus. Level 3 can start focus. |
| `test_fetching_and_verifying_a_drill_question_follows_the_level_gate` | `GET /api/v1/quiz/:id` and `POST /api/v1/quiz/:id/verify` refuse sword below level 2 and focus below level 3. Level 2 may open sword, level 3 may open focus, and breathing is open at level 1. A question with no module is not refused. A refusal does not return the prompt or the answer, and it does not award XP. |

These tests do not grade a drill and do not open a browser. The drill total of 900 XP follows from the seeded rates (2 × 100 + 2 × 150 + 2 × 200) and from `complete_training_session`, which adds only the per-answer XP. Hand Demon still pays 300 XP.

### Browser walkthrough

A browser walkthrough of this branch was run against MongoDB on localhost, seeded with `python seed.py --force`, Flask on port 5000, and Next.js on port 3000. It checked the path a marker plays:

- Water enrollment from the landing card stored the style, the title, and the affiliation. Flame enrollment did the same.
- Each drill graded six different questions on the server. A perfect run was grade S and +900 XP.
- Sword stayed locked until level 2 and focus until level 3. A perfect breathing drill opened sword. A perfect sword drill opened focus.
- Hand Demon paid +300 XP only after five recorded hits, and the victory page showed that total.
- Completing a session with no hits returned a defeat and 0 XP. The victory page did not claim a win.
- The leaderboard listed the slayers.
- Settings (name, title, affiliation, style, portrait address, banner address) were still there after a reload.
- `phase_bonus` came back with the session and was not added to the experience.
- The health bars moved during the fight. The result page followed the server.

That walkthrough is the source for the drill grade, the card locks, the victory page, the leaderboard, and settings. This merge re-ran the tests (24 passed) and the frontend typecheck. It did not repeat the browser session. The server refusal of a locked drill is `test_a_drill_below_its_level_is_refused_and_a_high_enough_level_is_accepted` and `test_fetching_and_verifying_a_drill_question_follows_the_level_gate`, not a new browser check. MongoDB is not installed in the environment where these notes were written, so there are no new screenshots. The steps are in [demo/script.md](demo/script.md).

## Limitations

**Health bars follow the server.** Each answer and ability is resolved in `battle_resolver.py`. The arena applies the hit points, spirit, and cooldowns that response returns. Spirit cost, cooldowns, and the level-3 gate on Sun Burst are checked on the server. Completing the fight ignores any outcome in the request and uses the hit points already stored. The victory page opens only after that response says the fight was won.

**The phase bonus is not paid.** Starting a drill returns `phaseBonus` for Foundation (75), Refinement (100), and Mastery (150). Completing the drill adds only the per-answer XP. A perfect run is 900 XP, not 900 plus those bonuses.

**Pictures are remote addresses.** Portraits, banners, path cards, dojo cards, and the fight backgrounds are `https://lh3.googleusercontent.com/...` URLs. The files are not in this repository. Nothing here records who made them or under what licence. If those addresses stop working, the screens lose their art. The game rules do not depend on the pictures loading.

## References

These are the works and the manuals this project actually uses. There are no quoted papers.

- Gotouge, Koyoharu. *Kimetsu no Yaiba*. Shueisha, 2016–2020. The slayer ranks, the boss names, and the breathing-form questions come from this series.
- Pallets Projects. *Flask documentation*. https://flask.palletsprojects.com/
- MongoDB, Inc. *MongoDB manual*. https://www.mongodb.com/docs/manual/
- MongoEngine. *MongoEngine documentation*. https://docs.mongoengine.org/
- Vercel. *Next.js documentation*. https://nextjs.org/docs
- pytest development team. *pytest documentation*. https://docs.pytest.org/

The study notes in `backend/seed.py` were written for this project. They are not quotations from the manga.

## Fan-work disclaimer

Kimetsu No Gakusha is an unofficial student project. It is not affiliated with, endorsed by, or connected to Koyoharu Gotouge, Shueisha, Aniplex, ufotable, or any other rights holder of *Demon Slayer: Kimetsu no Yaiba*. Names, ranks, and breathing forms are used here as fan material for a coursework game. The pictures linked from Google image addresses are not owned by this project.
