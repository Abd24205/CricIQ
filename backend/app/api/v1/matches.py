from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import case, func, select
from sqlalchemy.orm import Session

from app.api.v1.players import get_db
from app.analytics.bowling import BOWLER_CREDITED_DISMISSALS
from app.models import (
    Competition,
    Delivery,
    DeliveryWicket,
    Innings,
    Match,
    Player,
    Team,
    Venue,
)


router = APIRouter(prefix="/matches", tags=["Matches"])


def _overs(legal_balls: int) -> str:
    """Cricket overs notation: 4.3 means four overs and three balls."""
    return f"{legal_balls // 6}.{legal_balls % 6}"


def _team_summary(team: Team | None):
    if team is None:
        return None
    return {
        "id": team.id,
        "name": team.name,
        "short_name": team.short_name,
    }


def _load_teams(db: Session, team_ids: set[int]) -> dict[int, Team]:
    if not team_ids:
        return {}
    rows = db.execute(
        select(Team).where(Team.id.in_(team_ids))
    ).scalars().all()
    return {team.id: team for team in rows}


def _innings_by_match(db: Session, match_ids: list[int]) -> dict[int, list]:
    if not match_ids:
        return {}

    rows = db.execute(
        select(
            Innings.id.label("innings_id"),
            Innings.match_id,
            Innings.innings_number,
            Innings.batting_team_id,
            Innings.runs_scored,
            Innings.legal_balls_bowled,
            Innings.target_runs,
        )
        .where(Innings.match_id.in_(match_ids))
        .order_by(Innings.match_id, Innings.innings_number)
    ).all()

    grouped: dict[int, list] = {}
    for row in rows:
        grouped.setdefault(row.match_id, []).append(row)
    return grouped


def _wicket_counts(db: Session, innings_ids: list[int]) -> dict[int, int]:
    """Wickets lost per innings, excluding retired hurt.

    Retired hurt is not a wicket in the scoreline, which is also how the
    batting and bowling analytics treat it.
    """

    if not innings_ids:
        return {}

    rows = db.execute(
        select(Delivery.innings_id, func.count(DeliveryWicket.id))
        .join(DeliveryWicket, DeliveryWicket.delivery_id == Delivery.id)
        .where(
            Delivery.innings_id.in_(innings_ids),
            DeliveryWicket.dismissal_kind != "retired hurt",
        )
        .group_by(Delivery.innings_id)
    ).all()

    return {innings_id: count for innings_id, count in rows}


def _venue_and_competition(db: Session, match: Match):
    venue = db.get(Venue, match.venue_id) if match.venue_id else None
    competition = (
        db.get(Competition, match.competition_id)
        if match.competition_id
        else None
    )
    return venue, competition


@router.get("")
def list_matches(
    team_id: int | None = Query(default=None),
    match_format: str | None = Query(default=None),
    season: str | None = Query(default=None),
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    """Matches newest first, with each innings total.

    There is no home or away side in the source data, so teams are
    reported in the order they batted.
    """

    query = select(Match)

    if team_id is not None:
        query = query.where(
            Match.id.in_(
                select(Innings.match_id).where(
                    Innings.batting_team_id == team_id
                )
            )
        )

    if match_format:
        query = query.where(
            Match.match_format == match_format.strip().upper()
        )

    if season:
        query = query.where(Match.season == season.strip())

    total = db.scalar(
        select(func.count()).select_from(query.subquery())
    ) or 0

    matches = db.execute(
        query
        .order_by(Match.match_date.desc(), Match.id.desc())
        .limit(limit)
        .offset(offset)
    ).scalars().all()

    match_ids = [match.id for match in matches]
    innings_map = _innings_by_match(db, match_ids)

    wicket_counts = _wicket_counts(
        db,
        [row.innings_id for rows in innings_map.values() for row in rows],
    )

    team_ids = set()
    for match in matches:
        if match.winner_team_id:
            team_ids.add(match.winner_team_id)
        for row in innings_map.get(match.id, []):
            team_ids.add(row.batting_team_id)

    teams = _load_teams(db, team_ids)

    data = []
    for match in matches:
        venue, competition = _venue_and_competition(db, match)

        innings = [
            {
                "number": row.innings_number,
                "team": _team_summary(teams.get(row.batting_team_id)),
                "runs": row.runs_scored,
                "wickets": wicket_counts.get(row.innings_id, 0),
                "legal_balls": row.legal_balls_bowled,
                "overs": _overs(row.legal_balls_bowled or 0),
                "target_runs": row.target_runs,
            }
            for row in innings_map.get(match.id, [])
        ]

        data.append({
            "id": match.id,
            "date": (
                match.match_date.isoformat()
                if match.match_date
                else None
            ),
            "format": match.match_format,
            "season": match.season,
            "gender": match.gender,
            "competition": competition.name if competition else None,
            "venue": (
                {
                    "name": venue.name,
                    "city": venue.city,
                }
                if venue
                else None
            ),
            "innings": innings,
            "winner": _team_summary(teams.get(match.winner_team_id)),
            "outcome": match.outcome,
        })

    formats = [
        value
        for value in db.scalars(
            select(Match.match_format).distinct().order_by(Match.match_format)
        ).all()
        if value
    ]

    seasons = [
        value
        for value in db.scalars(
            select(Match.season).distinct().order_by(Match.season.desc())
        ).all()
        if value
    ]

    season_counts = [
        {"season": season, "matches": count}
        for season, count in db.execute(
            select(Match.season, func.count(Match.id))
            .where(Match.season.is_not(None))
            .group_by(Match.season)
            .order_by(Match.season)
        ).all()
    ]

    return {
        "status": "success",
        "count": len(data),
        "total": total,
        "limit": limit,
        "offset": offset,
        "formats": formats,
        "seasons": seasons,
        "season_counts": season_counts,
        "data": data,
    }


def _batting_card(db: Session, innings_id: int) -> list[dict]:
    is_boundary = (
        Delivery.source_data["non_boundary"]
        .as_boolean()
        .is_not(True)
    )

    rows = db.execute(
        select(
            Delivery.batter_id,
            Player.full_name,
            func.sum(Delivery.batter_runs).label("runs"),
            func.sum(
                case((Delivery.wides == 0, 1), else_=0)
            ).label("balls"),
            func.sum(
                case(
                    ((Delivery.batter_runs == 4) & is_boundary, 1),
                    else_=0,
                )
            ).label("fours"),
            func.sum(
                case(
                    ((Delivery.batter_runs == 6) & is_boundary, 1),
                    else_=0,
                )
            ).label("sixes"),
            func.min(Delivery.id).label("first_delivery"),
        )
        .join(Player, Player.id == Delivery.batter_id)
        .where(Delivery.innings_id == innings_id)
        .group_by(Delivery.batter_id, Player.full_name)
        .order_by(func.min(Delivery.id))
    ).all()

    dismissal_rows = db.execute(
        select(
            DeliveryWicket.player_out_id,
            DeliveryWicket.dismissal_kind,
        )
        .join(Delivery, DeliveryWicket.delivery_id == Delivery.id)
        .where(Delivery.innings_id == innings_id)
        .order_by(Delivery.id)
    ).all()

    dismissals: dict[int, str] = {}
    for player_out_id, kind in dismissal_rows:
        dismissals.setdefault(player_out_id, kind)

    card = []
    for row in rows:
        runs = row.runs or 0
        balls = row.balls or 0
        card.append({
            "player_id": row.batter_id,
            "player_name": row.full_name,
            "runs": runs,
            "balls": balls,
            "fours": row.fours or 0,
            "sixes": row.sixes or 0,
            "strike_rate": round(runs / balls * 100, 2) if balls else 0.0,
            "dismissal": dismissals.get(row.batter_id),
        })

    return card


def _bowling_card(db: Session, innings_id: int) -> list[dict]:
    rows = db.execute(
        select(
            Delivery.bowler_id,
            Player.full_name,
            func.sum(
                Delivery.batter_runs + Delivery.wides + Delivery.no_balls
            ).label("runs_conceded"),
            func.sum(
                case((Delivery.is_legal_ball.is_(True), 1), else_=0)
            ).label("legal_balls"),
            func.sum(
                case(
                    (
                        Delivery.is_legal_ball.is_(True)
                        & (Delivery.total_runs == 0),
                        1,
                    ),
                    else_=0,
                )
            ).label("dot_balls"),
            func.min(Delivery.id).label("first_delivery"),
        )
        .join(Player, Player.id == Delivery.bowler_id)
        .where(Delivery.innings_id == innings_id)
        .group_by(Delivery.bowler_id, Player.full_name)
        .order_by(func.min(Delivery.id))
    ).all()

    wicket_rows = db.execute(
        select(
            Delivery.bowler_id,
            func.count(DeliveryWicket.id),
        )
        .join(DeliveryWicket, DeliveryWicket.delivery_id == Delivery.id)
        .where(
            Delivery.innings_id == innings_id,
            DeliveryWicket.dismissal_kind.in_(
                BOWLER_CREDITED_DISMISSALS
            ),
        )
        .group_by(Delivery.bowler_id)
    ).all()

    wickets = {bowler_id: count for bowler_id, count in wicket_rows}

    card = []
    for row in rows:
        legal_balls = row.legal_balls or 0
        runs_conceded = row.runs_conceded or 0
        card.append({
            "player_id": row.bowler_id,
            "player_name": row.full_name,
            "legal_balls": legal_balls,
            "overs": _overs(legal_balls),
            "runs_conceded": runs_conceded,
            "wickets": wickets.get(row.bowler_id, 0),
            "economy_rate": (
                round(runs_conceded * 6 / legal_balls, 2)
                if legal_balls
                else 0.0
            ),
            "dot_balls": row.dot_balls or 0,
        })

    return card


@router.get("/{match_id}")
def get_match(match_id: int, db: Session = Depends(get_db)):
    match = db.get(Match, match_id)

    if match is None:
        raise HTTPException(status_code=404, detail="Match not found")

    innings_rows = db.execute(
        select(Innings)
        .where(Innings.match_id == match.id)
        .order_by(Innings.innings_number)
    ).scalars().all()

    team_ids = {row.batting_team_id for row in innings_rows}
    for optional_id in (match.winner_team_id, match.toss_winner_team_id):
        if optional_id:
            team_ids.add(optional_id)

    teams = _load_teams(db, team_ids)
    venue, competition = _venue_and_competition(db, match)

    wicket_counts = _wicket_counts(db, [row.id for row in innings_rows])

    scorecards = []
    for innings in innings_rows:
        batting = _batting_card(db, innings.id)
        bowling = _bowling_card(db, innings.id)

        top_batter = None
        if batting:
            top_batter = sorted(
                batting,
                key=lambda batter: (
                    -batter["runs"],
                    batter["balls"],
                    batter["player_id"],
                ),
            )[0]

        top_bowler = None
        if bowling:
            top_bowler = sorted(
                bowling,
                key=lambda bowler: (
                    -bowler["wickets"],
                    bowler["runs_conceded"],
                    -bowler["legal_balls"],
                ),
            )[0]

        scorecards.append({
            "number": innings.innings_number,
            "team": _team_summary(teams.get(innings.batting_team_id)),
            "runs": innings.runs_scored,
            "wickets": wicket_counts.get(innings.id, 0),
            "legal_balls": innings.legal_balls_bowled,
            "overs": _overs(innings.legal_balls_bowled or 0),
            "target_runs": innings.target_runs,
            "is_completed": innings.is_completed,
            "batting": batting,
            "bowling": bowling,
            "top_batter": top_batter,
            "top_bowler": top_bowler,
        })

    return {
        "status": "success",
        "data": {
            "id": match.id,
            "date": (
                match.match_date.isoformat() if match.match_date else None
            ),
            "format": match.match_format,
            "season": match.season,
            "gender": match.gender,
            "competition": competition.name if competition else None,
            "venue": (
                {"name": venue.name, "city": venue.city}
                if venue
                else None
            ),
            "toss_winner": _team_summary(
                teams.get(match.toss_winner_team_id)
            ),
            "toss_decision": match.toss_decision,
            "winner": _team_summary(teams.get(match.winner_team_id)),
            "outcome": match.outcome,
            "innings": scorecards,
        },
    }
