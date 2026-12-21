
import csv
from pathlib import Path

from app.core.database import SessionLocal
from app.models.player_alias import PlayerAlias
from app.models.player_source_id import PlayerSourceID


PROJECT_ROOT = Path(__file__).resolve().parents[1]
NAMES_FILE = (
    PROJECT_ROOT / "data" / "raw" / "cricsheet" / "register" / "names.csv"
)

SOURCE_NAME = "cricsheet"
ALIAS_SOURCE = "Cricsheet names register"


def import_aliases():
    if not NAMES_FILE.exists():
        raise FileNotFoundError(f"Register file not found: {NAMES_FILE}")

    db = SessionLocal()

    try:
        source_ids = (
            db.query(PlayerSourceID)
            .filter(PlayerSourceID.source_name == SOURCE_NAME)
            .all()
        )

        # Map Cricsheet identifiers to our internal player IDs.
        player_map = {
            row.source_player_id: row.player_id
            for row in source_ids
        }

        existing_aliases = {
            (row.player_id, row.alias_name.casefold())
            for row in db.query(PlayerAlias).all()
        }

        inserted = 0
        unmatched = 0
        skipped_existing = 0

        with NAMES_FILE.open(
            "r",
            encoding="utf-8-sig",
            newline="",
        ) as file:
            reader = csv.DictReader(file)

            for row in reader:
                cricsheet_id = row["identifier"].strip()
                alias_name = row["name"].strip()

                if not cricsheet_id or not alias_name:
                    continue

                player_id = player_map.get(cricsheet_id)

                if player_id is None:
                    unmatched += 1
                    continue

                alias_key = (player_id, alias_name.casefold())

                if alias_key in existing_aliases:
                    skipped_existing += 1
                    continue

                db.add(
                    PlayerAlias(
                        player_id=player_id,
                        alias_name=alias_name,
                        source=ALIAS_SOURCE,
                    )
                )

                existing_aliases.add(alias_key)
                inserted += 1

        db.commit()

        print("Cricsheet alias import completed.")
        print("Inserted:", inserted)
        print("Already existing:", skipped_existing)
        print("Unmatched identifiers:", unmatched)

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    import_aliases()
