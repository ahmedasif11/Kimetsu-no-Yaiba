# Architecture

Kimetsu No Gakusha is a small study game. A player enrolls as a slayer, drills three disciplines, fights a boss by answering questions, and appears on a leaderboard. Experience and wins come from answers the server has stored.

The web app is Next.js. The API is Flask. The database is MongoDB. Every JSON response uses the same envelope: `success`, `message`, `data`, and `errors`.

This is an unofficial fan project. The disclaimer is in the [report](report.md).

## Layout

```
backend/
  run.py                         Flask on port 5000
  seed.py                        tiers, phases, and questions
  requirements.txt               minimum versions, not exact pins
  tests/
    test_battle_resolution.py    replay of a fight
    test_questions_and_rank.py   hidden answers and rank math
    test_training_locks.py       sword and focus level gates, including one question
  app/
    __init__.py                  application factory and blueprints
    config/                      environment
    extensions/                  MongoEngine, JWT, bcrypt
    middlewares/                 JWT guard, error handlers
    models/                      MongoEngine documents
    routes/                      HTTP only
      auth/  users/  battles/  training/  leaderboard/  quiz/
      uploads/                   empty package, not registered
    services/                    the rules
    utils/                       response envelope, validators, rank math

frontend/
  src/app/                       pages (App Router)
  src/components/                screens
  src/lib/api.ts                 HTTP client
  src/lib/battle/                fight preview and boss fallbacks
  src/lib/dojo/                  drill cards, phases, question mapping
```

Routes call services. Services call models. The route files do not award experience themselves.

The Next.js dev server rewrites `/api/*` to `BACKEND_URL`, or to `http://127.0.0.1:5000` when that variable is unset.

## Data model

MongoEngine collections:

| Document | Collection | What it keeps |
| --- | --- | --- |
| `User` | `users` | Email, password hash, slayer name, title, affiliation, breathing style (`flame`, `water`, or `sun`), portrait URL, banner URL, level, rank, XP, demons slain, battle count |
| `QuizQuestion` | `quiz_questions` | Prompt, study note (`lesson`), options, the correct flag, tier, and for drills the module (`breathing`, `sword`, or `focus`) |
| `BattleTier` | `battle_tiers` | Boss name, level required to enter, victory XP, and the damage for each phase |
| `BattleSession` | `battle_sessions` | The slayer, the tier, each recorded hit (question, chosen option, whether it was correct, ability if any), and the outcome written at the end |
| `TrainingPhase` | `training_phases` | Name, XP per correct answer, and a `phase_bonus` figure |
| `TrainingSession` | `training_sessions` | Each answer, the grade, and the XP total that was actually added |
| `LeaderboardEntry` | `leaderboard` | One row per slayer for `season-1`: name, style, XP, demons slain, portrait URL |

A fresh seed loads 4 bosses, 3 training phases, 14 battle questions, and 18 drill questions (6 for each module). Re-seed with `python seed.py --force` in `backend/` if an older database is still there. The script refuses to overwrite unless `--force` is passed.

Public question payloads omit the `correct` flag. `to_dict()` still has it, for the server only. After the player commits, the answer route returns `reveal` with the form name.

## Enroll, then drill, then boss, then the board

### Enroll

The landing page has three path cards. Choosing one opens `/auth/signup?style=flame`, `water`, or `sun`, and the form selects that style.

`POST /api/v1/auth/register` stores the email, a bcrypt password hash, the slayer name, the title, the affiliation, and the breathing style. The password must be 8–128 characters. A duplicate email or slayer name is rejected. Login returns one generic failure for a bad email or a bad password.

A new slayer is level 1, rank Mizunoto, with 0 XP.

### Drill

The dojo has three cards. Breathing is open at level 1. Sword stays locked until level 2. Focus stays locked until level 3. The cards use `MODULE_MIN_LEVEL` in `frontend/src/components/dojo/training-modules.tsx`. The server uses the same thresholds in `backend/app/services/training_locks.py`.

`GET /api/v1/quiz/training?module=sword` returns an error while the slayer is below level 2, so the sword questions are not sent. `POST /api/v1/training/sessions` with `{ "module": "sword" }` returns the same kind of error, and no session is created. Focus is refused until level 3. Breathing is accepted from level 1. A request that names no module returns only questions from drills this level can start. Opening `/dojo/training?module=sword` directly does not load the sword questions until level 2.

`GET /api/v1/quiz/:id` and `POST /api/v1/quiz/:id/verify` use the same rule for one question. A sword question is refused below level 2, and a focus question below level 3, so the prompt and the answer are not sent. Breathing is returned at level 1. A question with no module, such as a battle question, is not a drill and is not refused here. These two routes do not award XP.

Each card opens `/dojo/training?module=breathing`, `sword`, or `focus`. The page asks `GET /api/v1/quiz/training?module=...` and, when the module is open, shows that module's six questions: two Foundation, two Refinement, two Mastery. A study note is on the question before the player answers.

The screen posts every answer, including a skip:

1. `POST /api/v1/training/sessions` starts a session for the `module` in the body. A locked module is refused. The response includes each phase, with `xpPerCorrect` and `phaseBonus`.
2. `POST /api/v1/training/sessions/:id/answers` sends the phase number, the question id, and the chosen option. The server compares the option with the stored key. A correct answer adds that phase's per-answer XP. A skip adds 0. A question from another module is refused, so a breathing session cannot record a sword answer.
3. `POST /api/v1/training/sessions/:id/complete` grades the stored answers and adds `total_xp_earned` to the slayer.

The rates in a fresh seed are 100, 150, and 200 XP per correct answer, two questions each. Six correct answers are 900 XP. The grade is S when every stored answer is correct, A at 83% and above, B at 66%, C at 50%, and D below that. The summary on screen shows the grade and the XP the server saved.

`phaseBonus` is 75, 100, and 150 on the three phases. It is returned when the session starts. It is not added to the XP.

One perfect drill is 900 XP, which is enough to reach level 2, so the sword card opens. A second perfect drill reaches level 3, so the focus card opens. The rank table is below.

### Boss

`GET /api/v1/battles` lists four bosses. The server marks a boss locked when the slayer's level is below `requiredLevel`, and `POST /api/v1/battles/sessions` refuses to start it.

| Tier | Boss | Level | Victory XP | Correct hit | Wrong answer |
| --- | --- | --- | --- | --- | --- |
| `normal` | Hand Demon | 1 | 300 | 20% boss HP | 100 player HP |
| `elite` | Rui | 3 | 500 | 14%, then 11% | 120, then 180 |
| `lower-moon` | Enmu | 5 | 800 | 12%, then 9% | 140, then 200 |
| `upper-moon` | Akaza | 8 | 1200 | 10%, then 8%, then 6% | 150, then 200, then 260 |

Hand Demon has four questions. The arena repeats them until the fight ends, so the fifth hit is the first question again. Five correct hits are 5 × 20% = 100%, which empties the boss bar.

During the fight the browser moves the health bars. After each answer the server says whether it was correct, and the bars step by the damage in the table. Volt Dash removes 15% from the boss. Sun Burst removes 25% and heals 15% of the slayer's max HP. Spirit cost, cooldowns, and the level-3 gate on the Sun Burst button are checked in the browser. If an ability was stored on the session, the server replay counts that damage too.

Finishing calls `POST /api/v1/battles/sessions/:id/complete`. The body may include an outcome and hit points. The server ignores them. `resolve_battle` in `backend/app/services/battle_resolution.py` walks the stored hits from full health and decides the result:

- The boss is beaten only when the replay reaches 0 boss HP and the slayer still has HP. The reward is that boss's victory XP. Hand Demon pays 300. The slayer's demon count goes up by one.
- No stored hits is a defeat, boss HP stays at 100, and the XP is 0.
- Nine wrong answers on Hand Demon drop a level-1 slayer (max HP is 800 + 100 × level, so 900). The XP is 0.

The victory page reads `sessionStorage` key `kng-last-battle`. The arena writes that key only after the server returns `outcome: "victory"`. Opening `/battle/victory` with nothing stored does not announce a win. The numbers on that page are the XP, rank, level, and boss name from that recorded win.

### Leaderboard

`GET /api/v1/leaderboard` and `GET /api/v1/leaderboard/top` are public. The landing hall uses the top three. The in-app board uses the full list. Both read the live `season-1` rows, ordered by XP.

After a drill, a battle, or a profile save, the server upserts that slayer's row. If the write fails, the error is logged and the XP on the user document is left as it was saved.

### Settings

`PATCH /api/v1/users/profile` stores the slayer name, title, affiliation, breathing style, portrait URL, and banner URL. The same save updates the leaderboard row. There is no file upload. `backend/app/routes/uploads` is an empty package and is not registered.

## Where each rule lives

| Rule | Where it is decided |
| --- | --- |
| Password length, unique email and name, breathing style | Server, on register and on profile save |
| Style carried from the landing card | Browser puts `?style=` on the signup URL. The server stores the style the form submits |
| Sword locked until level 2, focus until level 3 | Server, when the questions are loaded, when one drill question is fetched or verified, and when the session starts. The dojo cards use the same levels |
| Boss locked until its required level | Server, when the session starts |
| Answer key hidden until the player commits | Server. The public payload has no `correct` flag. `reveal` comes back with the graded answer |
| Drill grade and drill XP | Server, from the answers it stored. The summary shows that grade and that total |
| `phaseBonus` | Returned when a drill session starts. Never added to XP |
| Health bars, spirit, and ability cooldowns during a fight | Browser. The bars are a preview that uses the same damage numbers as the seed |
| Win, defeat, battle XP, demons slain | Server replay of stored hits. A posted victory with no hits pays 0 XP |
| Victory page | Browser shows it only after the server recorded a win in this tab |
| Rank and level | Server, from total XP, in `compute_level_and_rank` |
| Leaderboard order | Server, by XP for `season-1` |
| Portrait and banner | URLs saved on the profile. The pictures themselves are remote |

## Rank and experience

`backend/app/utils/helpers.py` turns total XP into a level from 1 to 10. Leaving a level costs `int(500 × 1.4 ^ (level − 1))` XP. Level 1 needs 500 XP. Level 2 needs 700 more (1,200 total). The names are Mizunoto, Mizunoe, Kanoto, Kanoe, Tsuchinoto, Tsuchinoe, Hinoto, Hinoe, Kinoto, and Hashira.

A new slayer is Mizunoto. 500 XP is Mizunoe. A perfect drill (900 XP) reaches level 2 with 400 XP toward level 3.
