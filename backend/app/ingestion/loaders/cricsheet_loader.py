
from datetime import date
from pathlib import Path
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.models import (
    Player,
    PlayerSourceID,
    Team,
    Venue,
    Competition,
    Match,
    Innings,
    Delivery,
    DeliveryWicket,
)


def get_session() -> Session:
    """Create a database session."""
    return SessionLocal()

def get_or_create_player(
    db: Session,
    player_name: str,
    registry: dict[str, str]
) -> Player:
    """Find or create a player using their Cricsheet registry ID."""

    source_player_id = registry.get(player_name)

    if source_player_id:
        existing_source = db.execute(
            select(PlayerSourceID).where(
                PlayerSourceID.source_name == "cricsheet",
                PlayerSourceID.source_player_id == source_player_id
            )
        ).scalar_one_or_none()

        if existing_source:
            return db.get(Player, existing_source.player_id)

    player = Player(
        full_name=player_name,
        is_active=True
    )
    db.add(player)
    db.flush()

    if source_player_id:
        source_id = PlayerSourceID(
            player_id=player.id,
            source_name="cricsheet",
            source_player_id=source_player_id
        )
        db.add(source_id)

    db.flush()
    return player

def get_or_create_team(
    db: Session,
    team_name: str
) -> Team:
    """Find or create a cricket team."""

    existing_team = db.execute(
        select(Team).where(Team.name == team_name)
    ).scalar_one_or_none()

    if existing_team:
        return existing_team

    team = Team(
        name=team_name,
        short_name=None,
        team_type="club",
        is_active=True
    )

    db.add(team)
    db.flush()

    return team

def get_or_create_venue(
    db: Session,
    venue_name: str,
    city: str | None = None
) -> Venue:
    """Find or create a cricket venue."""

    existing_venue = db.execute(
        select(Venue).where(
            Venue.name == venue_name,
            Venue.city == city
        )
    ).scalar_one_or_none()

    if existing_venue:
        return existing_venue

    venue = Venue(
        name=venue_name,
        city=city
    )

    db.add(venue)
    db.flush()

    return venue

def get_or_create_competition(
    db: Session,
    competition_name: str,
    competition_type: str,
    gender: str = "men"
) -> Competition:
    """Find or create a cricket competition."""

    existing_competition = db.execute(
        select(Competition).where(
            Competition.name == competition_name,
            Competition.competition_type == competition_type,
            Competition.gender == gender
        )
    ).scalar_one_or_none()

    if existing_competition:
        return existing_competition

    competition = Competition(
        name=competition_name,
        competition_type=competition_type,
        gender=gender
    )

    db.add(competition)
    db.flush()

    return competition

def get_or_create_match(
    db: Session,
    metadata: dict[str, Any],
    team_ids: dict[str, int],
    venue_id: int | None,
    competition_id: int | None
) -> Match:
    """Find or create a match using its Cricsheet ID."""

    existing_match = db.execute(
        select(Match).where(
            Match.source_name == "cricsheet",
            Match.source_match_id == metadata["source_match_id"]
        )
    ).scalar_one_or_none()

    if existing_match:
        return existing_match

    toss_winner = metadata.get("toss_winner")
    winner = metadata.get("winner")

    gender_map = {
        "male": "men",
        "female": "women"
    }

    match = Match(
        source_name="cricsheet",
        source_match_id=metadata["source_match_id"],
        match_date=date.fromisoformat(metadata["match_date"]),
        match_format=metadata["match_format"],
        gender=gender_map.get(metadata.get("gender"), metadata.get("gender", "unknown")),
        season=metadata.get("season"),
        competition_id=competition_id,
        venue_id=venue_id,
        toss_winner_team_id=team_ids.get(toss_winner),
        winner_team_id=team_ids.get(winner),
        overs_limit=metadata.get("overs_limit"),
        balls_per_over=metadata.get("balls_per_over", 6),
        toss_decision=metadata.get("toss_decision"),
        match_status="completed"
    )

    db.add(match)
    db.flush()

    return match

def create_innings(
    db: Session,
    match_id: int,
    innings_data: dict[str, Any],
    batting_team_id: int,
    overs_limit: int | None = None
) -> Innings:
    """Create an innings and calculate its basic totals."""

    deliveries = innings_data["deliveries"]

    runs_scored = sum(
        delivery["total_runs"] for delivery in deliveries
    )

    wickets_lost = sum(
        len(delivery["dismissals"]) for delivery in deliveries
    )

    legal_balls_bowled = sum(
        1 for delivery in deliveries
        if delivery["is_legal_ball"]
    )

    innings = Innings(
        match_id=match_id,
        batting_team_id=batting_team_id,
        innings_number=innings_data["innings_number"],
        runs_scored=runs_scored,
        wickets_lost=wickets_lost,
        legal_balls_bowled=legal_balls_bowled,
        overs_limit=overs_limit,
        is_declared=False,
        is_forfeited=False,
        is_completed=True
    )

    db.add(innings)
    db.flush()

    return innings

def create_delivery(
    db: Session,
    match_id: int,
    innings_id: int,
    delivery_data: dict[str, Any],
    player_ids: dict[str, int]
) -> Delivery:
    """Create a delivery and preserve all dismissal records."""

    dismissals = delivery_data["dismissals"]

    first_dismissal = dismissals[0] if dismissals else None

    delivery = Delivery(
        match_id=match_id,
        innings_id=innings_id,
        over_number=delivery_data["over_number"],
        delivery_number=delivery_data["delivery_number"],
        legal_ball_number=delivery_data["legal_ball_number"],
        batter_id=player_ids[delivery_data["batter"]],
        bowler_id=player_ids[delivery_data["bowler"]],
        non_striker_id=player_ids.get(delivery_data["non_striker"]),
        batter_runs=delivery_data["batter_runs"],
        extras=delivery_data["extras"],
        total_runs=delivery_data["total_runs"],
        wides=delivery_data["wides"],
        no_balls=delivery_data["no_balls"],
        byes=delivery_data["byes"],
        leg_byes=delivery_data["leg_byes"],
        penalty_runs=delivery_data["penalty_runs"],
        is_legal_ball=delivery_data["is_legal_ball"],
        non_boundary=delivery_data["non_boundary"],
        is_wicket=bool(dismissals),
        dismissal_kind=first_dismissal["kind"] if first_dismissal else None,
        dismissed_player_id=(
            player_ids[first_dismissal["player_out"]]
            if first_dismissal else None
        ),
        # The raw ball JSON used to sit here, about 155 bytes a row of names
        # already held as foreign keys. The one field anything read from it
        # now has its own column, so nothing is written here at all.
    )

    db.add(delivery)
    db.flush()

    for dismissal in dismissals:
        wicket = DeliveryWicket(
            delivery_id=delivery.id,
            player_out_id=player_ids[dismissal["player_out"]],
            dismissal_kind=dismissal["kind"]
        )
        db.add(wicket)

    db.flush()

    return delivery


def ingest_match(
    db: Session,
    file_path: str | Path
) -> dict[str, Any]:
    """Import one complete Cricsheet match into CricIQ."""

    from app.ingestion.parsers.cricsheet_parser import parse_match

    try:
        # 1. Parse match JSON
        parsed = parse_match(file_path)
        metadata = parsed["metadata"]

        # 2. Check whether match already exists
        existing_match = db.execute(
            select(Match).where(
                Match.source_name == "cricsheet",
                Match.source_match_id == metadata["source_match_id"]
            )
        ).scalar_one_or_none()

        if existing_match:
            db.rollback()
            return {
                "status": "skipped",
                "match_id": metadata["source_match_id"],
                "reason": "Match already exists"
            }

        # 3. Resolve teams
        team_ids = {
            name: get_or_create_team(db, name).id
            for name in metadata["teams"]
        }

        # 4. Resolve venue
        venue = None
        if metadata.get("venue"):
            venue = get_or_create_venue(
                db,
                metadata["venue"],
                metadata.get("city")
            )

        # 5. Resolve competition
        competition = None
        if metadata.get("competition"):
            gender_map = {
                "male": "men",
                "female": "women"
            }

            gender = gender_map.get(
                metadata.get("gender"),
                metadata.get("gender") or "unknown"
            )

            competition = get_or_create_competition(
                db,
                metadata["competition"],
                metadata["match_format"],
                gender
            )

        # 6. Resolve all players
        registry = metadata.get("registry", {})
        player_names = set(registry.keys())

        for innings_data in parsed["innings"]:
            for delivery in innings_data["deliveries"]:
                player_names.add(delivery["batter"])
                player_names.add(delivery["bowler"])

                if delivery.get("non_striker"):
                    player_names.add(delivery["non_striker"])

                for dismissal in delivery["dismissals"]:
                    player_names.add(dismissal["player_out"])

        player_ids = {
            name: get_or_create_player(
                db,
                name,
                registry
            ).id
            for name in player_names
        }

        # 7. Create match
        match = get_or_create_match(
            db,
            metadata,
            team_ids,
            venue.id if venue else None,
            competition.id if competition else None
        )

        # 8. Create innings and deliveries
        total_deliveries = 0
        total_wickets = 0

        for innings_data in parsed["innings"]:

            batting_team = innings_data["batting_team"]

            if batting_team not in team_ids:
                raise ValueError(
                    f"Unknown batting team: {batting_team}"
                )

            innings = create_innings(
                db,
                match.id,
                innings_data,
                team_ids[batting_team],
                metadata.get("overs_limit")
            )

            for delivery_data in innings_data["deliveries"]:

                create_delivery(
                    db,
                    match.id,
                    innings.id,
                    delivery_data,
                    player_ids
                )

                total_deliveries += 1
                total_wickets += len(delivery_data["dismissals"])

        # 9. Commit complete match
        db.commit()

        return {
            "status": "success",
            "match_id": metadata["source_match_id"],
            "teams": metadata["teams"],
            "innings": len(parsed["innings"]),
            "deliveries": total_deliveries,
            "wickets": total_wickets
        }

    except Exception:
        db.rollback()
        raise
