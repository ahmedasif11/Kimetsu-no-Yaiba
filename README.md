# Kimetsu No Gakusha

A fan-made study game. You enroll as a slayer, drill breathing, sword, and focus forms, then prove them in a boss fight. Rank and experience come from answers the server records.

This is an unofficial student project. It is not affiliated with the Demon Slayer / Kimetsu no Yaiba rights holders.

## What you can do

1. **Enroll** at `/auth/signup`. Flame, water, and sun are the three styles. Choosing one on the landing page carries that style into enrollment.
2. **Drill** in the dojo. Each discipline opens its own question set. A study note appears before you answer. The server says whether you were right, and names the form only after you commit.
3. **Fight** a boss. Correct forms damage the boss. Wrong forms cost health. Abilities are recorded too. Finishing the fight does not trust a victory flag from the browser.
4. **Rank** on the season leaderboard, including the hall on the landing page once someone has earned experience.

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

The tests cover rank math, hidden answer keys, and battle results (including a fight with no recorded hits, which awards no experience).

## Layout

| Folder | Role |
| --- | --- |
| `backend/` | Flask API, MongoEngine models, seed data |
| `frontend/` | Next.js app |

`backend/README.md` lists the HTTP routes.
