
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import SessionLocal
from app.models.team import Team
from app.models.innings import Innings
from app.analytics.team_analytics import (
    get_team_overview,
    get_head_to_head
)

router = APIRouter(prefix="/teams", tags=["Teams"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/")
def get_teams(db: Session = Depends(get_db)):
    participation = (
        db.query(
            Innings.batting_team_id.label("team_id"),
            func.count(func.distinct(Innings.match_id)).label("matches_played")
        )
        .group_by(Innings.batting_team_id)
        .subquery()
    )

    rows = (
        db.query(
            Team,
            func.coalesce(participation.c.matches_played, 0).label("matches_played")
        )
        .outerjoin(participation, Team.id == participation.c.team_id)
        .order_by(Team.name)
        .all()
    )

    return {
        "status": "success",
        "count": len(rows),
        "data": [
            {
                "id": team.id,
                "name": team.name,
                "short_name": team.short_name,
                "team_type": team.team_type,
                "country": team.country,
                "matches_played": matches_played
            }
            for team, matches_played in rows
        ]
    }


@router.get("/{team_id}")
def get_team(team_id: int, db: Session = Depends(get_db)):
    result = get_team_overview(db, team_id)

    if not result:
        raise HTTPException(status_code=404, detail="Team not found")

    return {
        "status": "success",
        "data": result
    }


@router.get("/{team_id}/head-to-head/{opponent_id}")
def team_head_to_head(
    team_id: int,
    opponent_id: int,
    db: Session = Depends(get_db)
):
    result = get_head_to_head(db, team_id, opponent_id)

    if not result:
        raise HTTPException(
            status_code=404,
            detail="Team or opponent not found, or both IDs are identical"
        )

    return {
        "status": "success",
        "data": result
    }
