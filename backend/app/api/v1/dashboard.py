from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.v1.players import get_db
from app.models import Delivery, Player, Team


router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("")
def dashboard(db: Session = Depends(get_db)):
    """Counts taken from the database itself.

    A match counts as analysed once it has at least one delivery stored,
    so an ingested fixture with no ball-by-ball data is not reported as
    analysed.
    """

    matches_analysed = db.scalar(
        select(func.count(func.distinct(Delivery.match_id)))
    ) or 0

    players_tracked = db.scalar(
        select(func.count(Player.id))
    ) or 0

    teams_covered = db.scalar(
        select(func.count(Team.id))
    ) or 0

    deliveries_analysed = db.scalar(
        select(func.count(Delivery.id))
    ) or 0

    return {
        "status": "success",
        "data": {
            "matches_analysed": matches_analysed,
            "players_tracked": players_tracked,
            "teams_covered": teams_covered,
            "deliveries_analysed": deliveries_analysed,
        },
    }
