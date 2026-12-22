from fastapi import APIRouter, Depends, Query
from sqlalchemy import case, func, select
from sqlalchemy.orm import Session

from app.api.v1.players import get_db
from app.analytics.bowling import BOWLER_CREDITED_DISMISSALS
from app.models import Delivery, DeliveryWicket, Innings, Match, Player, Team


router = APIRouter(prefix="/insights", tags=["Insights"])


def _overs(legal_balls: int) -> str:
    return f"{legal_balls // 6}.{legal_balls % 6}"


@router.get("")
def insights(
    limit: int = Query(default=3, ge=1, le=20),
    db: Session = Depends(get_db),
):
    """Leaders straight out of the ball-by-ball data.

    Every figure here is a count or a sum over stored deliveries, and each
    row carries the sample it rests on so a small sample is visible rather
    than hidden.
    """

    # Leading run scorers
    runs_column = func.sum(Delivery.batter_runs)
    balls_column = func.sum(
        case((Delivery.wides == 0, 1), else_=0)
    )

    batting_rows = db.execute(
        select(
            Delivery.batter_id,
            Player.full_name,
            runs_column.label("runs"),
            balls_column.label("balls"),
            func.count(func.distinct(Delivery.innings_id)).label("innings"),
        )
        .join(Player, Player.id == Delivery.batter_id)
        .group_by(Delivery.batter_id, Player.full_name)
        .order_by(runs_column.desc(), balls_column.asc())
        .limit(limit)
    ).all()

    leading_run_scorers = [
        {
            "player_id": player_id,
            "player_name": name,
            "runs": runs or 0,
            "balls": balls or 0,
            "strike_rate": (
                round(runs / balls * 100, 2) if runs and balls else 0.0
            ),
            "innings": innings,
        }
        for player_id, name, runs, balls, innings in batting_rows
    ]

    # Leading wicket takers: conceded and legal balls come from every ball the
    # bowler delivered, wickets only from the deliveries that took one.
    bowling_rows = db.execute(
        select(
            Delivery.bowler_id,
            Player.full_name,
            func.sum(
                Delivery.batter_runs + Delivery.wides + Delivery.no_balls
            ).label("runs_conceded"),
            func.sum(
                case((Delivery.is_legal_ball.is_(True), 1), else_=0)
            ).label("legal_balls"),
        )
        .join(Player, Player.id == Delivery.bowler_id)
        .group_by(Delivery.bowler_id, Player.full_name)
    ).all()

    wicket_rows = db.execute(
        select(Delivery.bowler_id, func.count(DeliveryWicket.id))
        .join(DeliveryWicket, DeliveryWicket.delivery_id == Delivery.id)
        .where(
            DeliveryWicket.dismissal_kind.in_(
                BOWLER_CREDITED_DISMISSALS
            )
        )
        .group_by(Delivery.bowler_id)
    ).all()

    wickets = {bowler_id: count for bowler_id, count in wicket_rows}

    bowling = sorted(
        (
            {
                "player_id": bowler_id,
                "player_name": name,
                "wickets": wickets.get(bowler_id, 0),
                "runs_conceded": runs_conceded or 0,
                "legal_balls": legal_balls or 0,
                "overs": _overs(legal_balls or 0),
                "economy_rate": (
                    round((runs_conceded or 0) * 6 / legal_balls, 2)
                    if legal_balls
                    else 0.0
                ),
            }
            for bowler_id, name, runs_conceded, legal_balls in bowling_rows
        ),
        key=lambda row: (
            -row["wickets"],
            row["runs_conceded"],
            -row["legal_balls"],
        ),
    )[:limit]

    # Highest team totals, with the opposition and the match they came in
    innings_rows = db.execute(
        select(
            Innings.id,
            Innings.match_id,
            Innings.batting_team_id,
            Innings.runs_scored,
            Innings.legal_balls_bowled,
        )
        .order_by(
            Innings.runs_scored.desc(),
            Innings.legal_balls_bowled.asc(),
        )
        .limit(limit)
    ).all()

    match_ids = [row.match_id for row in innings_rows]
    match_rows = db.execute(
        select(Match.id, Match.match_date).where(Match.id.in_(match_ids))
    ).all() if match_ids else []
    match_dates = {match_id: date for match_id, date in match_rows}

    match_teams: dict[int, set[int]] = {}
    if match_ids:
        for match_id, team_id in db.execute(
            select(Innings.match_id, Innings.batting_team_id).where(
                Innings.match_id.in_(match_ids)
            )
        ).all():
            match_teams.setdefault(match_id, set()).add(team_id)

    team_ids = {row.batting_team_id for row in innings_rows}
    for team_set in match_teams.values():
        team_ids |= team_set
    teams = {
        team.id: team
        for team in db.execute(
            select(Team).where(Team.id.in_(team_ids))
        ).scalars().all()
    } if team_ids else {}

    innings_ids = [row.id for row in innings_rows]
    wicket_counts = {
        innings_id: count
        for innings_id, count in db.execute(
            select(Delivery.innings_id, func.count(DeliveryWicket.id))
            .join(DeliveryWicket, DeliveryWicket.delivery_id == Delivery.id)
            .where(
                Delivery.innings_id.in_(innings_ids),
                DeliveryWicket.dismissal_kind != "retired hurt",
            )
            .group_by(Delivery.innings_id)
        ).all()
    } if innings_ids else {}

    highest_team_totals = []
    for row in innings_rows:
        team = teams.get(row.batting_team_id)
        other_id = next(
            (
                team_id
                for team_id in match_teams.get(row.match_id, set())
                if team_id != row.batting_team_id
            ),
            None,
        )
        other = teams.get(other_id) if other_id else None
        date = match_dates.get(row.match_id)
        highest_team_totals.append({
            "match_id": row.match_id,
            "team": team.name if team else None,
            "opponent": other.name if other else None,
            "runs": row.runs_scored,
            "wickets": wicket_counts.get(row.id, 0),
            "legal_balls": row.legal_balls_bowled,
            "overs": _overs(row.legal_balls_bowled or 0),
            "date": date.isoformat() if date else None,
        })

    return {
        "status": "success",
        "data": {
            "leading_run_scorers": leading_run_scorers,
            "leading_wicket_takers": bowling,
            "highest_team_totals": highest_team_totals,
        },
    }
