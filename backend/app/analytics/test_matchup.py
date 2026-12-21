import pytest

from app.ingestion.loaders.cricsheet_loader import get_session
from app.analytics.matchup import get_batter_bowler_matchup


def test_kohli_vs_bumrah_matchup():
    db = get_session()

    try:
        result = get_batter_bowler_matchup(
            db=db,
            batter_id=221,
            bowler_id=119,
            match_format="T20",
        )

        assert result["batter_name"] == "V Kohli"
        assert result["bowler_name"] == "JJ Bumrah"
        assert result["deliveries"] == 111
        assert result["balls_faced"] == 110
        assert result["runs"] == 164
        assert result["dismissals"] == 5
        assert float(result["batting_average"]) == 32.80
        assert float(result["strike_rate"]) == 149.09
        assert result["fours"] == 17
        assert result["sixes"] == 6

    finally:
        db.close()


def test_invalid_batter_id():
    db = get_session()

    try:
        with pytest.raises(ValueError):
            get_batter_bowler_matchup(db, -1, 119)

    finally:
        db.close()


def test_invalid_bowler_id():
    db = get_session()

    try:
        with pytest.raises(ValueError):
            get_batter_bowler_matchup(db, 221, -1)

    finally:
        db.close()