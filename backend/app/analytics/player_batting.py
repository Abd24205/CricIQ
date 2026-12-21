
from sqlalchemy import select, func, case
from sqlalchemy.orm import Session

from app.models import Delivery, DeliveryWicket, Player, Match


def get_player_batting_stats(
    db: Session,
    player_id: int,
    match_format: str | None = None,
) -> dict:
    """
    Calculate a player's batting statistics.

    Args:
        db: SQLAlchemy database session.
        player_id: Database ID of the player.
        match_format: Optional format filter (T20, ODI, TEST).

    Returns:
        Dictionary containing batting statistics.
    """

    # 1. Validate player
    player = db.get(Player, player_id)

    if player is None:
        raise ValueError(f"Player with ID {player_id} not found")

    # 2. Identify genuine boundaries
    is_boundary = (
        Delivery.source_data["non_boundary"]
        .as_boolean()
        .is_not(True)
    )

    # 3. Build batting statistics query
    batting_query = select(
        func.coalesce(
            func.sum(Delivery.batter_runs), 0
        ),
        func.coalesce(
            func.sum(
                case(
                    (Delivery.wides == 0, 1),
                    else_=0,
                )
            ),
            0,
        ),
        func.coalesce(
            func.sum(
                case(
                    (
                        (Delivery.batter_runs == 4) & is_boundary,
                        1,
                    ),
                    else_=0,
                )
            ),
            0,
        ),
        func.coalesce(
            func.sum(
                case(
                    (
                        (Delivery.batter_runs == 6) & is_boundary,
                        1,
                    ),
                    else_=0,
                )
            ),
            0,
        ),
    ).join(
        Match,
        Delivery.match_id == Match.id,
    ).where(
        Delivery.batter_id == player_id
    )

    # 4. Apply optional format filter
    if match_format is not None:
        batting_query = batting_query.where(
            Match.match_format == match_format.strip().upper()
        )

    runs, balls_faced, fours, sixes = db.execute(
        batting_query
    ).one()

    # 5. Calculate dismissals
    dismissal_query = select(
        func.count(DeliveryWicket.id)
    ).join(
        Delivery,
        DeliveryWicket.delivery_id == Delivery.id,
    ).join(
        Match,
        Delivery.match_id == Match.id,
    ).where(
        DeliveryWicket.player_out_id == player_id,
        DeliveryWicket.dismissal_kind != "retired hurt",
    )

    if match_format is not None:
        dismissal_query = dismissal_query.where(
            Match.match_format == match_format.strip().upper()
        )

    dismissals = db.scalar(dismissal_query) or 0

    # 6. Calculate batting average
    batting_average = (
        round(runs / dismissals, 2)
        if dismissals > 0
        else None
    )

    # 7. Calculate strike rate
    strike_rate = (
        round((runs / balls_faced) * 100, 2)
        if balls_faced > 0
        else 0.0
    )

    # 8. Calculate boundary statistics
    boundary_runs = (fours * 4) + (sixes * 6)

    boundary_percentage = (
        round((boundary_runs / runs) * 100, 2)
        if runs > 0
        else 0.0
    )

    # 9. Return player statistics
    return {
        "player_id": player.id,
        "player_name": player.full_name,
        "match_format": match_format.strip().upper() if match_format else "ALL",
        "runs": runs,
        "balls_faced": balls_faced,
        "dismissals": dismissals,
        "batting_average": batting_average,
        "strike_rate": strike_rate,
        "fours": fours,
        "sixes": sixes,
        "boundary_runs": boundary_runs,
        "boundary_percentage": boundary_percentage,
    }
