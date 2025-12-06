# Jemikujji (“じぇみくじ”)

A minimalist fortune-telling web service whose concept is:
**“A cheerful older brother and a gloomy younger brother (twin spirits) freely tell your fortune.”**  
Users enter a short wish/goal for the new year, and the backend generates two contrasting fortunes using Gemini.

## Overview

- **Frontend**: Next.js (Vercel)
- **Backend**: Next.js Server Actions / Route Handlers  
- **AI**: Google Gemini
- **Database**: Turso (SQLite)
- **Storage**: Cloudflare R2 (for OGP images)
- **OGP**: Generated on-demand when `/ogp/[slug].png` is first accessed, then stored in R2

The service is intentionally kept small, synchronous, and without authentication.

## Architecture Summary

```
Next.js (Frontend + Route Handler)
│
├── POST /api/v1/fortune → Gemini (Streaming) → Client (Real-time render) → Turso save (Async)
│
└── GET /ogp/[slug].png → (Worker/Cloud Run)
├─ Render HTML → PNG
├─ Save to R2
└─ Serve cached PNG
```

## API List

### `POST /api/v1/fortune`
- Input: `{ "user_prompt": string }`
- Output: `{ slug, prompt, result_brother, result_younger, created_at }`
- Synchronously generates fortune using Gemini and stores it in Turso.

### `GET /fortune/[slug]`
- Public result page showing both fortunes.

### `GET /ogp/[slug].png`
- On-demand PNG OGP image generator (cached in R2).

## Database Schema (Turso)

### `fortunes`
| Column        | Type        | Note                         | Constraints |
|---------------|-------------|------------------------------|-------------|
| id            | TEXT (PK)   | internal key (UUID)          | PRIMARY KEY |
| key           | TEXT        | external key (base62)        | UNIQUE AND NOT NULL |
| version       | TEXT        | App version-prompt version (semver-semver) | NOT NULL |
| prompt        | TEXT        | user input                   | NOT NULL |
| brother_rank  | TEXT        | fortune rank of cheerful brother             | NOT NULL |
| brother_text  | TEXT        | comment from cheerful brother             | NOT NULL |
| younger_rank  | TEXT        | fortune rank of gloomy younger               | NOT NULL |
| younger_text  | TEXT        | comment from gloomy younger               | NOT NULL |
| created_at    | TEXT        | ISO timestamp                | NOT NULL |

```sql
CREATE TABLE fortunes (
    id TEXT PRIMARY KEY,
    key TEXT NOT NULL UNIQUE,
    version TEXT NOT NULL,
    prompt TEXT NOT NULL,
    brother_rank TEXT NOT NULL,
    brother_text TEXT NOT NULL,
    younger_rank TEXT NOT NULL,
    younger_text TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE INDEX idx_key ON fortunes(key);
```


