
from typing import Any


def calculate_batting_metrics(
    runs: int,
    balls_faced: int,
    dismissals: int,
    fours: int,
    sixes: int,
) -> dict[str, Any]:
    """Calculate core batting performance metrics."""

    batting_average = (
        round(runs / dismissals, 2)
        if dismissals > 0
        else None
    )

    strike_rate = (
        round((runs / balls_faced) * 100, 2)
        if balls_faced > 0
        else 0.0
    )

    boundary_runs = (fours * 4) + (sixes * 6)

    boundary_percentage = (
        round((boundary_runs / runs) * 100, 2)
        if runs > 0
        else 0.0
    )

    return {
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
