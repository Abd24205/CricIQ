
from sqlalchemy import select, func, case
from sqlalchemy.orm import Session

from app.models import Delivery, Player, Match


def get_player_shot_analysis(
    db: Session,
    player_id: int,
    match_format: str = "T20",
) -> dict:
    """
    Calculate evidence-based batting and scoring patterns.

    Shot directions and physical shot locations are not available
    in the current Cricsheet dataset.
    """

    player = db.get(Player, player_id)

    if player is None:
        raise ValueError(f"Player with ID {player_id} not found")

    normalized_format = match_format.strip().upper()

    # Runs distribution from actual batter runs.
    distribution_query = (
        select(
            Delivery.batter_runs,
            func.count(Delivery.id),
        )
        .join(Match, Delivery.match_id == Match.id)
        .where(
            Delivery.batter_id == player_id,
            Match.match_format == normalized_format,
        )
        .group_by(Delivery.batter_runs)
    )

    distribution_rows = db.execute(distribution_query).all()

    runs_distribution = {
        "0": 0,
        "1": 0,
        "2": 0,
        "3": 0,
        "4": 0,
        "5_plus": 0,
    }

    for runs, count in distribution_rows:
        if runs in (0, 1, 2, 3, 4):
            runs_distribution[str(runs)] = count
        elif runs >= 5:
            runs_distribution["5_plus"] += count
    is_boundary = (
        Delivery.source_data["non_boundary"]
        .as_boolean()
        .is_not(True)
    )
    # Performance by innings phase.
    phase_query = (
        select(
            case(
                (Delivery.over_number <= 6, "powerplay"),
                (Delivery.over_number <= 15, "middle"),
                else_="death",
            ).label("phase"),
            func.coalesce(func.sum(Delivery.batter_runs), 0),
            func.count(
                case((Delivery.wides == 0, 1))
            ),
                        func.count(
                case(
                    ((Delivery.batter_runs == 4) & is_boundary, 1)
                )
            ),
            func.count(
                case(
                    ((Delivery.batter_runs == 6) & is_boundary, 1)
                )
            ),
        )
        .join(Match, Delivery.match_id == Match.id)
        .where(
            Delivery.batter_id == player_id,
            Match.match_format == normalized_format,
        )
        .group_by("phase")
    )

    phase_rows = db.execute(phase_query).all()

    phases = {
        "powerplay": {
            "runs": 0,
            "balls_faced": 0,
            "fours": 0,
            "sixes": 0,
        },
        "middle": {
            "runs": 0,
            "balls_faced": 0,
            "fours": 0,
            "sixes": 0,
        },
        "death": {
            "runs": 0,
            "balls_faced": 0,
            "fours": 0,
            "sixes": 0,
        },
    }

    for phase, runs, balls, fours, sixes in phase_rows:
        phases[phase] = {
            "runs": runs,
            "balls_faced": balls,
            "fours": fours,
            "sixes": sixes,
        }

    for stats in phases.values():
        stats["strike_rate"] = (
            round(stats["runs"] / stats["balls_faced"] * 100, 2)
            if stats["balls_faced"] > 0
            else 0.0
        )

    # Overall scoring totals.
    total_runs = sum(
        stats["runs"] for stats in phases.values()
    )

    total_balls = sum(
        stats["balls_faced"] for stats in phases.values()
    )

    total_fours = sum(
        stats["fours"] for stats in phases.values()
    )

    total_sixes = sum(
        stats["sixes"] for stats in phases.values()
    )

    return {
        "player_id": player.id,
        "player_name": player.full_name,
        "match_format": normalized_format,
        "dataset_scope": "Loaded Cricsheet matches only",
        "total_runs": total_runs,
        "balls_faced": total_balls,
        "strike_rate": (
            round(total_runs / total_balls * 100, 2)
            if total_balls > 0
            else 0.0
        ),
        "fours": total_fours,
        "sixes": total_sixes,
        "boundary_runs": total_fours * 4 + total_sixes * 6,
        "runs_distribution": runs_distribution,
        "phases": phases,
        "shot_coordinates_available": False,
        "shot_direction_available": False,
    }
