# Submission sheet

Kimetsu No Gakusha, branch `development`. Read this with the root [README](../README.md), the [architecture note](architecture.md), the [report](report.md), and the [demo script](demo/script.md).

## Versions

The repository declares ranges. It does not pin every install to one number.

| Piece | What the repo says | What was used to re-run the tests |
| --- | --- | --- |
| Python | 3.11 or newer. GitHub Actions uses 3.12 | 3.12.3 |
| pytest | `pytest>=8.0.0` | 9.2.0. **24 passed** |
| Flask | `flask>=3.0.0` | 3.1.3 |
| Flask-CORS | `flask-cors>=4.0.0` | 6.0.5 |
| Flask-JWT-Extended | `flask-jwt-extended>=4.6.0` | 4.7.4 |
| Flask-Bcrypt | `flask-bcrypt>=1.0.1` | 1.0.1 |
| MongoEngine | `mongoengine>=0.27.0` | 0.29.3 |
| PyMongo | `pymongo>=4.6.0` | 4.20.3 |
| python-dotenv | `python-dotenv>=1.0.0` | 1.2.4 |
| Gunicorn | `gunicorn>=21.2.0` | 27.0.1 (not used to run the app here) |
| Node.js | 20 or newer | 22.24.0. `npm run typecheck` passed |
| Next.js | `^15.5.18` in `frontend/package.json`. The lockfile resolves 15.5.18 | not started here |
| React | `^19.0.0`. The lockfile resolves 19.2.4 | not started here |
| TypeScript | `^5.8.2`. The lockfile resolves 5.9.3 | `npm run typecheck` passed (`tsc --noEmit`) |
| MongoDB | The run instructions start the `mongo:7` image | not installed here. The earlier browser walkthrough used MongoDB 8 on localhost |

`backend/requirements.txt` uses `>=` lower bounds. A later install can pick newer releases than the column on the right.

## Commands

From a clean checkout, with Docker available:

```bash
docker run -d --name gakusha-mongo -p 27017:27017 mongo:7

cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python seed.py --force
python run.py
```

`python seed.py --force` is run in `backend/`. It deletes the existing bosses, phases, and questions, then loads the current set. Use it for a marker run so the three drills and the study notes are the ones these notes describe. Plain `python seed.py` refuses to overwrite a database that already has content.

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. Flask listens on port 5000. The web app proxies `/api` to `http://127.0.0.1:5000`.

Tests, from `backend/`, with the virtualenv active:

```bash
python -m pytest
```

The 24 tests do not need MongoDB. Frontend typecheck, from `frontend/`:

```bash
npm run typecheck
```

GitHub Actions runs `python -m pytest` on Python 3.12. It does not run `npm run typecheck`.

## Known limits

- During a fight the health bars follow the hit points the server returns. The result page, the XP, and the win follow the hit points the server stored.
- A drill session returns `phaseBonus` (75, 100, 150). That bonus is never added. A perfect drill is 900 XP.
- Portraits, banners, and the card art are remote `lh3.googleusercontent.com` addresses. They are not in the repository, and no creator or licence is recorded here. If the addresses fail, the art disappears. Play does not depend on the files being local. An uploaded portrait is stored under a random name and served from `/api/v1/uploads/...`.
- The 24 tests cover rank math, hidden answer keys, the battle replay, phase changes, ability costs, question cycles, and the drill level locks, including fetch and verify of one question. They do not grade a drill, and they do not open a browser. The drill grade and the screens were checked in the browser walkthrough cited in the report.
- This copy of the demo has no screenshots. MongoDB was not available when the notes were written, so the app was not started again for pictures.
- `backend/requirements.txt` is minimum versions, not a lock. The production note in `backend/README.md` runs Gunicorn on port 5000, the same port as `python run.py`.

## Do the notes describe the same behavior?

Checked against the code on this branch. Where a note and a test talk about the same rule, they agree. The tests do not cover every screen.

| Behavior | README | Architecture | Report | Tests or walkthrough |
| --- | --- | --- | --- | --- |
| Landing card carries flame, water, or sun into signup | Yes | Yes | Yes | Browser walkthrough |
| Three drills, own questions, study note first, form named after commit | Yes | Yes | Yes | Browser walkthrough |
| Sword locked until level 2, focus until level 3 | Yes | Yes. The server refuses the module, including one question | Yes | `test_a_drill_below_its_level_is_refused_and_a_high_enough_level_is_accepted` and `test_fetching_and_verifying_a_drill_question_follows_the_level_gate`. The cards were checked in the earlier browser walkthrough |
| Perfect drill is grade S and 900 XP. `phaseBonus` is returned and not added | Yes | Yes | Yes | Browser walkthrough. The 900 is also the seeded rates (2×100 + 2×150 + 2×200). No pytest covers the drill grade |
| Five correct hits beat Hand Demon and pay 300 XP | Yes | Yes | Yes | `test_five_correct_answers_defeat_the_hand_demon` |
| No stored hits: defeat, 0 XP, victory page does not announce a win | Yes | Yes | Yes | `test_no_actions_is_a_defeat_with_no_xp` for the XP and the defeat. The page is the browser walkthrough |
| Health bars follow the server. The result follows the stored hits | Yes | Yes | Yes | `test_five_correct_answers_defeat_the_hand_demon` and the phase tests in `test_core_rules.py`. The earlier browser walkthrough used a local preview; this branch applies the server's hit points |
| Live leaderboard, including the landing hall | Yes | Yes | Yes | Browser walkthrough |
| Settings save name, title, affiliation, style, portrait URL, banner URL | Yes | Yes | Yes | Browser walkthrough |
| Public questions hide the answer key | Backend README | Yes | Yes | `test_public_question_hides_the_answer_key` |
| 0 XP is Mizunoto. 500 XP is Mizunoe | Not in the short README | Yes | Yes | `test_new_slayer_starts_as_mizunoto`, `test_five_hundred_xp_reaches_the_next_rank` |
| API on port 5000, web app on port 3000, seed with `python seed.py --force` in `backend/` | Yes | Yes | Demo script | Not a test |
| Pictures are remote addresses, not files in the repo | Yes | Yes | Yes | Not a test |

The other two battle tests, `test_wrong_answers_can_drop_the_slayer`, `test_later_phases_use_their_own_damage`, and `test_volt_dash_is_counted`, match the damage rules in the architecture note. They are named in the report.

Nothing in these four documents describes a different XP total, a different Hand Demon reward, or a victory that the server did not record.
