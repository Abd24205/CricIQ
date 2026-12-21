from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.api.v1.players import get_db
from app.analytics.matchup import get_batter_bowler_matchup
from app.schemas.matchup import MatchupResponse


router = APIRouter(prefix="/matchups", tags=["Matchups"])


@router.get("/", response_model=MatchupResponse)
def batter_bowler_matchup(
    batter_id: int,
    bowler_id: int,
    match_format: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    try:
        return get_batter_bowler_matchup(
            db=db,
            batter_id=batter_id,
            bowler_id=bowler_id,
            match_format=match_format,
        )
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))