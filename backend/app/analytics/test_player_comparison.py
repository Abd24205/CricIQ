import pytest

from app.ingestion.loaders.cricsheet_loader import get_session
from app.analytics.player_comparison import compare_players


def test_compare_three_players():
    db = get_session()

    try:
        results = compare_players(
            db,
            [221, 140, 149],
            "T20",
        )

        assert len(results) == 3
        assert results[0]["player_name"] == "V Kohli"
        assert results[1]["player_name"] == "RG Sharma"
        assert results[2]["player_name"] == "SA Yadav"

        assert results[0]["batting"]["runs"] == 9346
        assert results[1]["batting"]["runs"] == 7331
        assert results[2]["batting"]["runs"] == 4581

    finally:
        db.close()


def test_compare_four_players():
    db = get_session()

    try:
        results = compare_players(
            db,
            [221, 140, 149, 119],
            "T20",
        )

        assert len(results) == 4

    finally:
        db.close()


def test_duplicate_player_ids():
    db = get_session()

    try:
        with pytest.raises(ValueError):
            compare_players(db, [221, 221])

    finally:
        db.close()


def test_invalid_player_id():
    db = get_session()

    try:
        with pytest.raises(ValueError):
            compare_players(db, [221, -1])

    finally:
        db.close()


def test_less_than_two_players():
    db = get_session()

    try:
        with pytest.raises(ValueError):
            compare_players(db, [221])

    finally:
        db.close()


def test_more_than_four_players():
    db = get_session()

    try:
        with pytest.raises(ValueError):
            compare_players(db, [221, 140, 149, 119, 286])

    finally:
        db.close()