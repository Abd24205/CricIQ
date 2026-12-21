
import pytest

from app.analytics.shot_analysis import get_player_shot_analysis
from app.analytics.player_batting import get_player_batting_stats
from app.ingestion.loaders.cricsheet_loader import get_session


def test_player_shot_analysis():
    db = get_session()

    try:
        result = get_player_shot_analysis(db, 221, "T20")
        batting = get_player_batting_stats(db, 221, "T20")

        assert result["player_name"] == "V Kohli"
        assert result["total_runs"] == batting["runs"]
        assert result["balls_faced"] == batting["balls_faced"]
        assert result["fours"] == batting["fours"]
        assert result["sixes"] == batting["sixes"]

        assert result["boundary_runs"] == 5290

        assert sum(
            phase["runs"] for phase in result["phases"].values()
        ) == result["total_runs"]

        assert sum(
            phase["balls_faced"] for phase in result["phases"].values()
        ) == result["balls_faced"]

        assert result["phases"]["powerplay"]["runs"] == 3487
        assert result["phases"]["middle"]["runs"] == 4286
        assert result["phases"]["death"]["runs"] == 1573

        assert result["shot_coordinates_available"] is False
        assert result["shot_direction_available"] is False

    finally:
        db.close()


def test_invalid_player_id():
    db = get_session()

    try:
        with pytest.raises(ValueError):
            get_player_shot_analysis(db, -1, "T20")

    finally:
        db.close()


def test_empty_format_returns_zero_statistics():
    db = get_session()

    try:
        result = get_player_shot_analysis(db, 221, "ODI")

        assert result["total_runs"] == 0
        assert result["balls_faced"] == 0
        assert result["fours"] == 0
        assert result["sixes"] == 0

    finally:
        db.close()
