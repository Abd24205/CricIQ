
import csv
from pathlib import Path

from app.core.database import SessionLocal
from app.models.player_profile import PlayerProfile
from app.models.player_source_id import PlayerSourceID


PROJECT_ROOT = Path(__file__).resolve().parents[1]
CSV_FILE = PROJECT_ROOT / "data" / "processed" / "player_profiles_verified.csv"


def import_profiles():
    if not CSV_FILE.exists():
        raise FileNotFoundError(f"CSV file not found: {CSV_FILE}")

    db = SessionLocal()

    inserted = 0
    updated = 0
    unmatched = []

    try:
        with CSV_FILE.open(
            "r",
            encoding="utf-8-sig",
            newline="",
        ) as file:
            reader = csv.DictReader(file)

            for row in reader:
                cricsheet_id = row["cricsheet_id"].strip()

                source_id = (
                    db.query(PlayerSourceID)
                    .filter_by(
                        source_name="cricsheet",
                        source_player_id=cricsheet_id,
                    )
                    .first()
                )

                if not source_id:
                    unmatched.append(cricsheet_id)
                    continue

                profile = (
                    db.query(PlayerProfile)
                    .filter_by(player_id=source_id.player_id)
                    .first()
                )

                profile_data = {
                    "display_name": row["display_name"].strip(),
                    "country": row["country"].strip(),
                    "batting_style": row["batting_style"].strip(),
                    "bowling_style": row["bowling_style"].strip(),
                    "playing_role": row["playing_role"].strip(),
                    "profile_source": row["profile_source"].strip(),
                    "source_url": row["source_url"].strip(),
                }

                if profile:
                    for key, value in profile_data.items():
                        setattr(profile, key, value)
                    updated += 1
                else:
                    db.add(
                        PlayerProfile(
                            player_id=source_id.player_id,
                            **profile_data,
                        )
                    )
                    inserted += 1

        db.commit()

        print("Player profile import completed.")
        print("Inserted:", inserted)
        print("Updated:", updated)
        print("Unmatched:", len(unmatched))

        if unmatched:
            print("Unmatched Cricsheet IDs:", unmatched)

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    import_profiles()
