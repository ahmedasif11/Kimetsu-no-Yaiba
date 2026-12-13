# Demo script

A short path for a marker: register, one drill, one battle, the leaderboard, then settings. Setup is the same as the root [README](../../README.md). Use a fresh seed.

This folder has the script only. Screenshots were not taken. The machine that wrote these notes has no MongoDB, so the app was not started here. The browser walkthrough already recorded for this branch is described in the [report](../report.md).

## Start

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

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. The API is on port 5000. The web app proxies `/api` to it.

`python seed.py --force` is run from `backend/`. It wipes bosses, phases, and questions, then loads them again. Use it whenever the database might still hold an older seed.

## 1. Register

1. On the landing page, choose a path card (flame, water, or sun).
2. Signup opens with that style already selected. Check the selected card before you continue.
3. Enter an email, a slayer name, and a password of at least 8 characters. Title and affiliation can stay as they are, or you can change them.
4. Finish enrollment. You should land in the app as level 1, Mizunoto.

## 2. Dojo

1. Open the dojo. Breathing is open. Sword says it needs level 2. Focus says it needs level 3.
2. Start the breathing drill. Read the study note, then answer. There are six questions, two in each phase.
3. The summary at the end is the server's grade and the server's XP. Six correct answers are grade S and +900 XP. That reaches level 2, and the sword card opens.
4. A second perfect drill (sword) reaches level 3, and the focus card opens. One drill is enough for this script if time is short. The sword card should still show the lock if you stop after looking and do not finish breathing.

## 3. One battle

1. Open the battle list and start Hand Demon. It is the only boss open at level 1. Rui needs level 3.
2. Answer the questions. Hand Demon has four of them, and they repeat. A correct answer takes 20% off the boss. Five correct hits empty the bar.
3. The health bars follow the hit points the server returns after each answer. When the fight ends, the result follows those stored hits.
4. After five recorded hits the victory page shows +300 XP. Opening `/battle/victory` in a tab that has no recorded win does not announce a win.
5. A finish with no stored hits pays 0 XP and is not shown as a win. You do not need to perform that case in the demo. The test `test_no_actions_is_a_defeat_with_no_xp` covers it.

## 4. Leaderboard

1. Open the in-app leaderboard. Your slayer should be listed with the XP from the drill and, if you won, from Hand Demon.
2. Sign out or open the landing page in a private window. The hall at the bottom reads the same live top three. It is empty only when nobody has XP yet.

## 5. Settings

1. Open settings.
2. Change the slayer name, the title, and the affiliation.
3. Pick another breathing style.
4. Pick a portrait and a banner. Both are image addresses, not file uploads. The buttons say so.
5. Seal the configuration, then reload the page. The name, title, affiliation, style, portrait, and banner should still be what you saved.
