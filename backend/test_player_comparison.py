from app.ingestion.loaders.cricsheet_loader import get_session
from app.analytics.player_comparison import compare_players

db = get_session()

try:
    results = compare_players(
        db=db,
        player_ids=[221, 140, 149],
        match_format="T20",
    )

    for player in results:
        print("\n" + "=" * 45)
        print(player["player_name"])
        print("=" * 45)

        print("\nBATTING")
        for key, value in player["batting"].items():
            print(f"{key}: {value}")

        print("\nBOWLING")
        for key, value in player["bowling"].items():
            print(f"{key}: {value}")

finally:
    db.close()