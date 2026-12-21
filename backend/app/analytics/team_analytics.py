
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models.team import Team
from app.models.match import Match
from app.models.innings import Innings


def _classify_unknown_results(db: Session, matches):
    """
    Classify matches without a recorded winner.

    A match is classified as level after regular innings only when
    both first and second innings exist and have equal scores.

    Other matches remain unknown.
    """
    level_after_regular_innings = 0
    unknown_results = 0

    for match in matches:
        if match.winner_team_id is not None:
            continue

        regular_innings = (
            db.query(Innings)
            .filter(
                Innings.match_id == match.id,
                Innings.innings_number.in_([1, 2])
            )
            .order_by(Innings.innings_number)
            .all()
        )

        if (
            len(regular_innings) == 2
            and regular_innings[0].runs_scored
            == regular_innings[1].runs_scored
        ):
            level_after_regular_innings += 1
        else:
            unknown_results += 1

    return level_after_regular_innings, unknown_results


def get_team_overview(db: Session, team_id: int):
    team = db.query(Team).filter(Team.id == team_id).first()

    if not team:
        return None

    match_ids = (
        db.query(Innings.match_id.label("match_id"))
        .filter(Innings.batting_team_id == team_id)
        .distinct()
        .subquery()
    )

    matches = (
        db.query(Match)
        .filter(Match.id.in_(select(match_ids.c.match_id)))
        .all()
    )

    matches_played = len(matches)

    wins = sum(
        1 for match in matches
        if match.winner_team_id == team_id
    )

    losses = sum(
        1 for match in matches
        if match.winner_team_id is not None
        and match.winner_team_id != team_id
    )

    level_after_regular_innings, unknown_results = (
        _classify_unknown_results(db, matches)
    )

    decided_matches = wins + losses

    win_percentage = (
        round((wins / decided_matches) * 100, 2)
        if decided_matches > 0
        else 0
    )

    return {
        "team_id": team.id,
        "team_name": team.name,
        "matches_played": matches_played,
        "wins": wins,
        "losses": losses,
        "level_after_regular_innings": level_after_regular_innings,
        "unknown_results": unknown_results,
        "win_percentage": win_percentage
    }


def get_head_to_head(
    db: Session,
    team_id: int,
    opponent_id: int
):
    team = db.query(Team).filter(Team.id == team_id).first()
    opponent = db.query(Team).filter(Team.id == opponent_id).first()

    if not team or not opponent or team_id == opponent_id:
        return None

    team_matches = (
        db.query(Innings.match_id.label("match_id"))
        .filter(Innings.batting_team_id == team_id)
        .distinct()
        .subquery()
    )

    opponent_matches = (
        db.query(Innings.match_id.label("match_id"))
        .filter(Innings.batting_team_id == opponent_id)
        .distinct()
        .subquery()
    )

    shared_match_ids = (
        db.query(team_matches.c.match_id)
        .join(
            opponent_matches,
            team_matches.c.match_id == opponent_matches.c.match_id
        )
        .subquery()
    )

    matches = (
        db.query(Match)
        .filter(Match.id.in_(select(shared_match_ids.c.match_id)))
        .order_by(Match.match_date.desc())
        .all()
    )

    team_wins = sum(
        1 for match in matches
        if match.winner_team_id == team_id
    )

    opponent_wins = sum(
        1 for match in matches
        if match.winner_team_id == opponent_id
    )

    level_after_regular_innings, unknown_results = (
        _classify_unknown_results(db, matches)
    )

    return {
        "team_id": team.id,
        "team_name": team.name,
        "opponent_id": opponent.id,
        "opponent_name": opponent.name,
        "matches_played": len(matches),
        "team_wins": team_wins,
        "opponent_wins": opponent_wins,
        "level_after_regular_innings": level_after_regular_innings,
        "unknown_results": unknown_results
    }
