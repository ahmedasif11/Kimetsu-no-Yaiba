# Kimetsu No Gakusha — Flask Backend

Production-ready REST API built with Flask, MongoDB, and JWT auth.

## Quick Start

```bash
# 1. Make sure MongoDB is running (local or Atlas)
# 2. Copy the example env and fill in your values
cp .env.example .env

# 3. Run the server (port 5000, which the Next.js app proxies to)
cd backend
python run.py

# 4. Seed database (battle tiers, training phases, quiz questions)
python seed.py
# Re-seed from scratch:
python seed.py --force
```

## Architecture

```
Routes → Services → Models
```

| Layer        | Responsibility                              |
|--------------|---------------------------------------------|
| **Routes**   | HTTP request/response only — no logic       |
| **Services** | All business logic and DB orchestration     |
| **Models**   | MongoEngine documents — schema + serialise  |
| **Utils**    | Pure helpers: response, validators, paging, rank math |
| **Middlewares** | JWT auth guard, global error handlers    |

Quiz responses omit the answer key. `POST /battles/sessions/:id/complete` ignores a client-supplied outcome and replays stored answers. Training grades use those recorded answers too. After pulling this version, re-seed with `python seed.py --force`.

## API Reference  `BASE: /api/v1`

### Auth
| Method | Path                        | Auth | Description           |
|--------|-----------------------------|------|-----------------------|
| POST   | `/auth/register`            | —    | Create account        |
| POST   | `/auth/login`               | —    | Login, get tokens     |
| POST   | `/auth/refresh`             | JWT (refresh) | Rotate tokens |
| POST   | `/auth/change-password`     | JWT  | Change password       |
| GET    | `/auth/me`                  | JWT  | Current user profile  |

### Users
| Method | Path               | Auth | Description           |
|--------|--------------------|------|-----------------------|
| GET    | `/users/profile`   | JWT  | Get full profile      |
| PATCH  | `/users/profile`   | JWT  | Update profile fields |
| GET    | `/users/stats`     | JWT  | Combat stats summary  |

Portraits and banners are image URLs stored on the profile. The API does not accept file uploads.

### Battles
| Method | Path                                    | Auth | Description              |
|--------|-----------------------------------------|------|--------------------------|
| GET    | `/battles`                              | JWT  | All battles + unlock status |
| POST   | `/battles/sessions`                     | JWT  | Start battle session     |
| POST   | `/battles/sessions/:id/actions`         | JWT  | Record quiz answer       |
| POST   | `/battles/sessions/:id/complete`        | JWT  | Finish battle + award XP |
| GET    | `/battles/history`                      | JWT  | Paginated battle history |

### Training
| Method | Path                                      | Auth | Description               |
|--------|-------------------------------------------|------|---------------------------|
| POST   | `/training/sessions`                      | JWT  | Start a drill. Body `module` is `breathing`, `sword`, or `focus`. Sword needs level 2. Focus needs level 3 |
| POST   | `/training/sessions/:id/answers`          | JWT  | Submit answer             |
| POST   | `/training/sessions/:id/complete`         | JWT  | Finish session + award XP |
| GET    | `/training/history`                       | JWT  | Paginated training history|

### Leaderboard
| Method | Path               | Auth | Description            |
|--------|--------------------|------|------------------------|
| GET    | `/leaderboard`     | —    | Paginated rankings     |
| GET    | `/leaderboard/top` | —    | Top 3 players          |
| GET    | `/leaderboard/me`  | JWT  | Authenticated player rank |

### Quiz
| Method | Path                        | Auth | Description                     |
|--------|-----------------------------|------|---------------------------------|
| GET    | `/quiz/battle?tier=normal`  | JWT  | Questions for a battle tier     |
| GET    | `/quiz/training?module=`    | JWT  | Questions for one drill. A locked module is refused |
| GET    | `/quiz/:id`                 | JWT  | Single question (no answer)     |
| POST   | `/quiz/:id/verify`          | JWT  | Re-check an answer already recorded in a session |

## Standard Response Format

```json
{
  "success": true,
  "message": "Success",
  "data": {},
  "errors": []
}
```

Paginated responses also include a `meta` block:

```json
{
  "meta": { "total": 100, "page": 1, "per_page": 20, "pages": 5 }
}
```

## Frontend Integration (React/Axios)

```typescript
// src/lib/api-client.ts
import axios from 'axios';

const api = axios.create({ baseURL: '/api/v1' });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('accessToken');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  async err => {
    if (err.response?.status === 401) {
      const refresh = localStorage.getItem('refreshToken');
      if (refresh) {
        const { data } = await axios.post('/api/v1/auth/refresh', {}, {
          headers: { Authorization: `Bearer ${refresh}` }
        });
        localStorage.setItem('accessToken', data.data.accessToken);
        err.config.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return axios(err.config);
      }
    }
    return Promise.reject(err);
  }
);

export default api;
```

### Auth examples

```typescript
// Register
const { data } = await api.post('/auth/register', {
  email: 'slayer@kng.app',
  password: 'mysecret1',
  slayerName: 'RENGOKU',
  breathingStyle: 'flame',
});
localStorage.setItem('accessToken',  data.data.accessToken);
localStorage.setItem('refreshToken', data.data.refreshToken);

// Get profile
const { data: profile } = await api.get('/users/profile');
console.log(profile.data.slayerName);

// Start a battle
const { data: session } = await api.post('/battles/sessions', { tier: 'normal' });
// -> session.data.sessionId

// Complete battle. The server ignores outcome, bossHpFinal, playerHpFinal,
// and comboPeak. It replays the hits it stored.
await api.post(`/battles/sessions/${sessionId}/complete`, {
  outcome: 'victory',
  bossHpFinal: 0,
  playerHpFinal: 650,
  comboPeak: 5,
});
```

## Environment Variables

| Variable                  | Default                                         | Required |
|---------------------------|-------------------------------------------------|----------|
| `SECRET_KEY`              | `change-me-in-production`                       | **Yes**  |
| `JWT_SECRET_KEY`          | `jwt-secret-change-me`                          | **Yes**  |
| `MONGODB_URI`             | `mongodb://localhost:27017/kimetsu_no_gakusha`  | **Yes**  |
| `PORT`                    | `5000`                                          | No       |
| `FLASK_ENV`               | `development`                                   | No       |
| `CORS_ORIGINS`            | `*`                                             | No       |
| `JWT_ACCESS_EXPIRES_HOURS`| `24`                                            | No       |
| `JWT_REFRESH_EXPIRES_DAYS`| `30`                                            | No       |

## Production Checklist

- [ ] Change `SECRET_KEY` and `JWT_SECRET_KEY` to long random strings
- [ ] Set `MONGODB_URI` to your Atlas/production cluster
- [ ] Set `CORS_ORIGINS` to your frontend domain(s) only
- [ ] Set `FLASK_ENV=production` and `FLASK_DEBUG=false`
- [ ] Run with Gunicorn on the same port the web app expects: `gunicorn -w 4 -b 0.0.0.0:5000 "app:create_app()"`
- [ ] Enable MongoDB authentication on the cluster

`FLASK_ENV=production` refuses to boot when the secret keys are still the template values, debug is on, or `CORS_ORIGINS` is `*`. Auth routes are rate limited per process. Liveness: `GET /api/v1/health`. Uploaded avatars are served from `/api/v1/uploads/...`.
