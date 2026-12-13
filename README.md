# Kimetsu No Gakusha

A fan-made study game. You enroll as a slayer, drill breathing, sword, and focus forms, then prove them in a boss fight. Rank and experience come from answers the server records.

This is an unofficial student project. It is not affiliated with the Demon Slayer / Kimetsu no Yaiba rights holders.

## What you can do

1. **Enroll** at `/auth/signup`. Flame, water, and sun are the three styles. Choosing one on the landing page carries that style into enrollment.
2. **Drill** in the dojo. Breathing, sword, and focus each open their own questions. Sword stays locked until level 2 and focus until level 3. The dojo cards show that, and the training API refuses a locked drill. A study note appears before you answer. The server says whether you were right, and names the form only after you commit. Six correct answers are grade S and 900 XP. Each phase also has a bonus figure in the session response; that bonus is not added to the XP.
3. **Fight** a boss. Each answer is scored on the server, and the health bars follow the hit points the server returns. Five correct hits beat the Hand Demon and pay 300 XP. A finish with no stored hits pays 0 XP and is not shown as a win.
4. **Rank** on the season leaderboard, including the hall on the landing page once someone has earned experience. Settings save the name, title, affiliation, breathing style, portrait address, and banner address.

## Run it

You need Python 3.11+, Node 20+, and MongoDB.

```bash
# Database
docker run -d --name gakusha-mongo -p 27017:27017 mongo:7

# API (port 5000)
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python seed.py
python run.py

# Web (port 3000) — proxies /api to http://127.0.0.1:5000
cd ../frontend
npm install
npm run dev
```

Open http://localhost:3000.

If the database already has an older seed, run `python seed.py --force` so the three drills and the study notes load.

## Tests

```bash
cd backend
python -m pytest
```

The tests cover rank math, hidden answer keys, battle results (including a fight with no recorded hits, which awards no experience), drill level locks, phase changes, ability costs, and the production boot guard. A perfect drill is still 900 XP. Hand Demon still pays 300 XP.

## Layout

| Folder | Role |
| --- | --- |
| `backend/` | Flask API, MongoEngine models, seed data |
| `frontend/` | Next.js app |

`backend/README.md` lists the HTTP routes.

## For a marker

- [Architecture](docs/architecture.md) — the data, the path from enroll to the leaderboard, and where each rule is decided.
- [Report](docs/report.md) — aims, design, the tests, the browser walkthrough, and the limits.
- [Submission sheet](docs/submission.md) — versions, the commands, and a check that these notes agree.
- [Demo script](docs/demo/script.md) — register, one drill, one battle, the board, and settings.

Portraits, banners, and the art on the cards are remote image addresses. They are not files in this repository.
