
from sqlalchemy import select, func, case
from sqlalchemy.orm import Session

from app.models import Delivery, DeliveryWicket, Player, Match


BOWLER_CREDITED_DISMISSALS = {
    "bowled",
    "caught",
    "caught and bowled",
    "lbw",
    "stumped",
    "hit wicket",
}


def get_player_bowling_stats(
    db: Session,
    player_id: int,
    match_format: str | None = None,
) -> dict:
    """Calculate a player's bowling statistics."""

    player = db.get(Player, player_id)

    if player is None:
        raise ValueError(f"Player with ID {player_id} not found")

    bowling_query = select(
        func.coalesce(
            func.sum(
                Delivery.batter_runs
                + Delivery.wides
                + Delivery.no_balls
            ),
            0,
        ),
        func.coalesce(
            func.sum(
                case(
                    (Delivery.is_legal_ball.is_(True), 1),
                    else_=0,
                )
            ),
            0,
        ),
        func.count(Delivery.id),
        func.coalesce(
            func.sum(
                case(
                    (
                        (Delivery.batter_runs == 4)
                        & Delivery.source_data["non_boundary"]
                        .as_boolean().is_not(True),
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
                        (Delivery.batter_runs == 6)
                        & Delivery.source_data["non_boundary"]
                        .as_boolean().is_not(True),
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
                        (Delivery.is_legal_ball.is_(True))
                        & (Delivery.total_runs == 0),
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
        Delivery.bowler_id == player_id
    )

    if match_format is not None:
        bowling_query = bowling_query.where(
            Match.match_format == match_format.strip().upper()
        )

    (
        runs_conceded,
        legal_balls,
        deliveries_bowled,
        fours_conceded,
        sixes_conceded,
        dot_balls,
    ) = db.execute(bowling_query).one()

    wicket_query = select(
        func.count(DeliveryWicket.id)
    ).join(
        Delivery,
        DeliveryWicket.delivery_id == Delivery.id,
    ).join(
        Match,
        Delivery.match_id == Match.id,
    ).where(
        Delivery.bowler_id == player_id,
        DeliveryWicket.dismissal_kind.in_(
            BOWLER_CREDITED_DISMISSALS
        ),
    )

    if match_format is not None:
        wicket_query = wicket_query.where(
            Match.match_format == match_format.strip().upper()
        )

    wickets = db.scalar(wicket_query) or 0

    overs = (
        legal_balls // 6
        + (legal_balls % 6) / 10
    )

    bowling_average = (
        round(runs_conceded / wickets, 2)
        if wickets > 0
        else None
    )

    economy_rate = (
        round((runs_conceded * 6) / legal_balls, 2)
        if legal_balls > 0
        else 0.0
    )

    bowling_strike_rate = (
        round(legal_balls / wickets, 2)
        if wickets > 0
        else None
    )

    dot_ball_percentage = (
        round((dot_balls / legal_balls) * 100, 2)
        if legal_balls > 0
        else 0.0
    )

    return {
        "player_id": player.id,
        "player_name": player.full_name,
        "match_format": match_format.strip().upper() if match_format else "ALL",
        "deliveries_bowled": deliveries_bowled,
        "legal_balls": legal_balls,
        "overs": overs,
        "runs_conceded": runs_conceded,
        "wickets": wickets,
        "bowling_average": bowling_average,
        "economy_rate": economy_rate,
        "bowling_strike_rate": bowling_strike_rate,
        "fours_conceded": fours_conceded,
        "sixes_conceded": sixes_conceded,
        "dot_balls": dot_balls,
        "dot_ball_percentage": dot_ball_percentage,
    }
