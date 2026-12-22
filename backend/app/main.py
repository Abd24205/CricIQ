
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.players import router as players_router
from app.api.v1.matchups import router as matchups_router

from app.api.v1.teams import router as teams_router

from app.api.v1.matches import router as matches_router
from app.api.v1.dashboard import router as dashboard_router
from app.api.v1.insights import router as insights_router

app = FastAPI(
    title="CricIQ API",
    description="Cricket Intelligence and Analytics Platform",
    version="0.1.0"
)

# Register API routers
app.include_router(players_router, prefix="/api/v1")
app.include_router(matchups_router, prefix="/api/v1")
app.include_router(teams_router, prefix="/api/v1")
app.include_router(matches_router, prefix="/api/v1")
app.include_router(dashboard_router, prefix="/api/v1")
app.include_router(insights_router, prefix="/api/v1")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to CricIQ",
        "status": "running",
        "version": "0.1.0"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "CricIQ Backend"
    }
