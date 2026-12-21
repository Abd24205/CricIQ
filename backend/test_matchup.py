from app.ingestion.loaders.cricsheet_loader import get_session
from app.analytics.matchup import get_batter_bowler_matchup

db = get_session()

try:
    result = get_batter_bowler_matchup(
        db=db,
        batter_id=221,
        bowler_id=119,
        match_format="T20",
    )

    for key, value in result.items():
        print(f"{key}: {value}")

finally:
    db.close()