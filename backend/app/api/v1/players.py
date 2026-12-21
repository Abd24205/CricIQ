
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.models.player import Player

from app.analytics.player_batting import get_player_batting_stats
from app.analytics.bowling import get_player_bowling_stats
from app.analytics.player_comparison import compare_players

from sqlalchemy import or_

from app.models.player_alias import PlayerAlias
from app.models.player_profile import PlayerProfile

from app.analytics.shot_analysis import get_player_shot_analysis
from app.schemas.shot_analysis import ShotAnalysisResponse

from app.analytics.player_insights import get_player_insights

from app.schemas.player import (
    BattingStatsResponse,
    BowlingStatsResponse,
)


router = APIRouter(prefix="/players", tags=["Players"])


# Database dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Compare players
@router.post("/compare")
def player_comparison(
    player_ids: list[int],
    match_format: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    try:
        return compare_players(db, player_ids, match_format)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


# Search players by original name, alias, or display name
@router.get("/search")
def search_players(
    q: str = Query(min_length=2, max_length=100),
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    search_term = f"%{q.strip()}%"

    players = (
        db.query(Player)
        .outerjoin(PlayerAlias, Player.id == PlayerAlias.player_id)
        .outerjoin(PlayerProfile, Player.id == PlayerProfile.player_id)
        .filter(
            or_(
                Player.full_name.ilike(search_term),
                PlayerAlias.alias_name.ilike(search_term),
                PlayerProfile.display_name.ilike(search_term),
            )
        )
        .distinct()
        .order_by(Player.full_name)
        .limit(limit)
        .all()
    )

    results = []

    for player in players:
        profile = (
            db.query(PlayerProfile)
            .filter(PlayerProfile.player_id == player.id)
            .first()
        )

        results.append({
            "id": player.id,
            "full_name": player.full_name,
            "display_name": profile.display_name if profile else None,
            "country": (
                profile.country if profile and profile.country
                else player.country
            ),
            "batting_style": (
                profile.batting_style if profile and profile.batting_style
                else player.batting_style
            ),
            "bowling_style": (
                profile.bowling_style if profile and profile.bowling_style
                else player.bowling_style
            ),
            "playing_role": (
                profile.playing_role if profile and profile.playing_role
                else player.playing_role
            ),
        })

    return results

# Get individual player profile
@router.get("/{player_id}")
def get_player_profile(
    player_id: int,
    db: Session = Depends(get_db),
):
    player = db.query(Player).filter(Player.id == player_id).first()

    if not player:
        raise HTTPException(
            status_code=404,
            detail="Player not found",
        )

    profile = (
        db.query(PlayerProfile)
        .filter(PlayerProfile.player_id == player.id)
        .first()
    )

    return {
        "id": player.id,
        "full_name": player.full_name,
        "display_name": profile.display_name if profile else None,
        "country": (
            profile.country if profile and profile.country
            else player.country
        ),
        "batting_style": (
            profile.batting_style if profile and profile.batting_style
            else player.batting_style
        ),
        "bowling_style": (
            profile.bowling_style if profile and profile.bowling_style
            else player.bowling_style
        ),
        "playing_role": (
            profile.playing_role if profile and profile.playing_role
            else player.playing_role
        ),
        "profile_source": profile.profile_source if profile else None,
        "source_url": profile.source_url if profile else None,
    }

# Player batting statistics
@router.get("/{player_id}/batting", response_model=BattingStatsResponse)
def player_batting(
    player_id: int,
    match_format: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    try:
        return get_player_batting_stats(db, player_id, match_format)
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))


# Player bowling statistics
@router.get("/{player_id}/bowling", response_model=BowlingStatsResponse)
def player_bowling(
    player_id: int,
    match_format: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    try:
        return get_player_bowling_stats(db, player_id, match_format)
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))

# Player shot analysis
@router.get(
    "/{player_id}/shot-analysis",
    response_model=ShotAnalysisResponse,
)
def player_shot_analysis(
    player_id: int,
    match_format: str = Query(default="T20"),
    db: Session = Depends(get_db),
):
    try:
        return get_player_shot_analysis(
            db,
            player_id,
            match_format,
        )
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))

# Player strengths and weaknesses
@router.get("/{player_id}/insights")
def player_insights(
    player_id: int,
    match_format: str = Query(default="T20"),
    db: Session = Depends(get_db),
):
    try:
        return get_player_insights(
            db,
            player_id,
            match_format,
        )
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))