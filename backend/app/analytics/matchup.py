from sqlalchemy import select, func, case
from sqlalchemy.orm import Session

from app.models import Delivery, DeliveryWicket, Player, Match


def get_batter_bowler_matchup(
    db: Session,
    batter_id: int,
    bowler_id: int,
    match_format: str | None = None,
) -> dict:
    """Calculate head-to-head statistics for a batter against a bowler."""

    batter = db.get(Player, batter_id)
    bowler = db.get(Player, bowler_id)

    if batter is None:
        raise ValueError(f"Batter with ID {batter_id} not found")

    if bowler is None:
        raise ValueError(f"Bowler with ID {bowler_id} not found")

    matchup_query = select(
        func.count(Delivery.id),
        func.coalesce(func.sum(Delivery.batter_runs), 0),
        func.coalesce(
            func.sum(case((Delivery.wides == 0, 1), else_=0)), 0
        ),
        func.sum(
    case(
        (
            (Delivery.batter_runs == 4)
            & Delivery.source_data["non_boundary"].as_boolean().is_not(True),
            1,
        ),
        else_=0,
    )
),
func.sum(
    case(
        (
            (Delivery.batter_runs == 6)
            & Delivery.source_data["non_boundary"].as_boolean().is_not(True),
            1,
        ),
        else_=0,
    )
),
    ).join(
        Match, Delivery.match_id == Match.id
    ).where(
        Delivery.batter_id == batter_id,
        Delivery.bowler_id == bowler_id,
    )

    if match_format is not None:
        matchup_query = matchup_query.where(
            Match.match_format == match_format.strip().upper()
        )

    deliveries, runs, balls_faced, fours, sixes = (
        db.execute(matchup_query).one()
    )

    dismissal_query = select(
        func.count(DeliveryWicket.id)
    ).join(
        Delivery, DeliveryWicket.delivery_id == Delivery.id
    ).join(
        Match, Delivery.match_id == Match.id
    ).where(
        Delivery.batter_id == batter_id,
        Delivery.bowler_id == bowler_id,
        DeliveryWicket.player_out_id == batter_id,
        DeliveryWicket.dismissal_kind != "retired hurt",
    )

    if match_format is not None:
        dismissal_query = dismissal_query.where(
            Match.match_format == match_format.strip().upper()
        )

    dismissals = db.scalar(dismissal_query) or 0

    strike_rate = (
        round((runs / balls_faced) * 100, 2)
        if balls_faced > 0 else 0.0
    )

    batting_average = (
        round(runs / dismissals, 2)
        if dismissals > 0 else None
    )

    return {
        "batter_id": batter.id,
        "batter_name": batter.full_name,
        "bowler_id": bowler.id,
        "bowler_name": bowler.full_name,
        "match_format": match_format.strip().upper() if match_format else "ALL",
        "deliveries": deliveries,
        "balls_faced": balls_faced,
        "runs": runs,
        "dismissals": dismissals,
        "batting_average": batting_average,
        "strike_rate": strike_rate,
        "fours": fours,
        "sixes": sixes,
    }