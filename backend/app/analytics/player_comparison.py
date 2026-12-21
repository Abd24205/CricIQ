from sqlalchemy.orm import Session

from app.analytics.player_batting import get_player_batting_stats
from app.analytics.bowling import get_player_bowling_stats
from app.models import Player

def compare_players(
    db: Session,
    player_ids: list[int],
    match_format: str | None = None,
) -> list[dict]:
    """Compare batting and bowling statistics for 2–4 players."""

    if len(player_ids) < 2 or len(player_ids) > 4:
        raise ValueError("Player comparison requires between 2 and 4 players")

    if len(set(player_ids)) != len(player_ids):
        raise ValueError("Duplicate player IDs are not allowed")

    comparison = []

    for player_id in player_ids:
        player = db.get(Player, player_id)

        if player is None:
            raise ValueError(f"Player with ID {player_id} not found")

        batting = get_player_batting_stats(
            db,
            player_id,
            match_format,
        )

        bowling = get_player_bowling_stats(
            db,
            player_id,
            match_format,
        )

        comparison.append({
            "player_id": player.id,
            "player_name": player.full_name,
            "batting": batting,
            "bowling": bowling,
        })

    return comparison
    