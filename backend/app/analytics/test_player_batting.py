
import pytest

from app.analytics.player_batting import get_player_batting_stats
from app.ingestion.loaders.cricsheet_loader import get_session


def test_player_batting_stats():
    db = get_session()

    try:
        result = get_player_batting_stats(db, 221)

        assert result["player_name"] == "V Kohli"
        assert result["runs"] == 9346
        assert result["balls_faced"] == 6930
        assert result["dismissals"] == 231
        assert result["fours"] == 847
        assert result["sixes"] == 317
        assert result["boundary_runs"] == 5290
        assert float(result["boundary_percentage"]) == 56.60
    finally:
        db.close()


def test_invalid_player_id():
    db = get_session()

    try:
        with pytest.raises(ValueError):
            get_player_batting_stats(db, -1)

    finally:
        db.close()
