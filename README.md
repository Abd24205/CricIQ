# CricIQ

**Cricket Intelligence and Analytics Platform**

CricIQ is a full-stack cricket analytics application designed to help users explore player performance, compare cricketers, analyse matchups, and understand team statistics.

## Features

- Overview dashboard led by the latest match and the leading figures in the dataset
- Match list, with a full scorecard for every match
- Player search and profiles
- Batting and bowling statistics
- Player comparison
- Batter-versus-bowler matchups
- Team analytics and head-to-head comparisons
- Shot analysis
- Player strengths and weaknesses insights

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript |
| Backend | Python, FastAPI |
| Database | MySQL |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Data processing | Pandas, NumPy |
| Data source | Cricsheet |

## API

Everything is served under `/api/v1`:

| Endpoint | What it returns |
|---|---|
| `GET /dashboard` | Counts read straight from the database |
| `GET /insights` | Leading run scorers, leading wicket takers and highest team totals, each with the sample behind it |
| `GET /matches` | Match list, newest first. Filters: `team_id`, `match_format`, `season`, `limit`, `offset` |
| `GET /matches/{id}` | One match with innings totals, batting and bowling scorecards, and the top performer in each innings |
| `GET /players/search?q=` | Player search across names, aliases and profiles |
| `GET /players/{id}` | Player profile |
| `GET /players/{id}/batting` | Batting statistics, optional `match_format` |
| `GET /players/{id}/bowling` | Bowling statistics, optional `match_format` |
| `GET /players/{id}/shot-analysis` | Scoring distribution and phase splits |
| `GET /players/{id}/insights` | Strengths and weaknesses, with minimum-sample gates |
| `POST /players/compare` | Two to four players side by side |
| `GET /matchups/?batter_id=&bowler_id=` | Batter versus bowler record |
| `GET /teams/` | Teams, with matches played |
| `GET /teams/{id}` | Team overview |
| `GET /teams/{id}/head-to-head/{opponent_id}` | Head to head record |

## Project Structure

```text
CricIQ/
├── backend/
│   ├── app/
│   │   ├── analytics/
│   │   ├── api/
│   │   ├── core/
│   │   ├── ingestion/
│   │   ├── models/
│   │   └── schemas/
│   ├── migrations/
│   ├── requirements.txt
│   └── .env.example
├── data/
│   └── processed/
├── frontend/
│   ├── app/
│   ├── lib/
│   └── package.json
├── scripts/
├── alembic.ini
└── README.md
```

## Prerequisites

- Python 3.12
- Node.js and npm
- MySQL
- Git

## Backend Setup

Open a terminal in the project root:

```powershell
cd backend
py -3.12 -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create your environment file:

```powershell
Copy-Item .env.example .env
```

Update `backend/.env` with your local MySQL credentials.

Create the database in MySQL, then run migrations:

```powershell
alembic upgrade head
```

Start the backend:

```powershell
uvicorn app.main:app --reload
```

Backend: http://localhost:8000

API documentation: http://localhost:8000/docs

## Frontend Setup

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:3000

## Database Configuration

The backend expects these environment variables:

- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`

Never commit your actual `.env` file or database credentials.

## Data

Raw cricket datasets and local database files are excluded from this repository. Obtain the required source data separately and follow the applicable data-source licensing and attribution requirements.

## Project Status

CricIQ is under active development. Features, analytics and data coverage may evolve as the platform grows.
