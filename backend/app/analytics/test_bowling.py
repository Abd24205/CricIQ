
import pytest

from app.ingestion.loaders.cricsheet_loader import get_session
from app.analytics.bowling import get_player_bowling_stats


def test_bumrah_bowling_stats():
    db = get_session()

    try:
        result = get_player_bowling_stats(db, 119)

        assert result["player_name"] == "JJ Bumrah"
        assert result["runs_conceded"] == 4469
        assert result["wickets"] == 190
        assert result["legal_balls"] == 3653
        assert float(result["bowling_average"]) == 23.52
        assert float(result["economy_rate"]) == 7.34

    finally:
        db.close()


def test_ashwin_bowling_stats():
    db = get_session()

    try:
        result = get_player_bowling_stats(db, 286)

        assert result["player_name"] == "R Ashwin"
        assert result["runs_conceded"] == 5652
        assert result["wickets"] == 187
        assert result["legal_balls"] == 4710
        assert float(result["bowling_average"]) == 30.22        
        assert float(result["economy_rate"]) == 7.20

    finally:
        db.close()


def test_invalid_player_id():
    db = get_session()

    try:
        with pytest.raises(ValueError):
            get_player_bowling_stats(db, -1)

    finally:
        db.close()
