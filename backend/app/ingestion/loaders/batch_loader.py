
import json
from pathlib import Path

from app.ingestion.loaders.cricsheet_loader import (
    get_session,
    ingest_match,
)

DATA_DIR = (
    Path(__file__).resolve().parents[4]
    / "data"
    / "raw"
    / "cricsheet"
    / "ipl"
    / "matches"
)

LOG_DIR = (
    Path(__file__).resolve().parents[4]
    / "data"
    / "processed"
    / "logs"
)


def run_batch_import():
    LOG_DIR.mkdir(parents=True, exist_ok=True)

    files = sorted(DATA_DIR.glob("*.json"))

    successful = 0
    skipped = 0
    failed = 0
    errors = []

    print(f"Found {len(files)} match files.")
    print("Starting CricIQ IPL ingestion...\n")

    db = get_session()

    try:
        for index, file_path in enumerate(files, start=1):
            try:
                result = ingest_match(db, file_path)

                if result["status"] == "success":
                    successful += 1
                elif result["status"] == "skipped":
                    skipped += 1

            except Exception as error:
                failed += 1

                errors.append({
                    "file": file_path.name,
                    "error": str(error)
                })

            if index % 25 == 0 or index == len(files):
                print(
                    f"Progress: {index}/{len(files)} | "
                    f"Imported: {successful} | "
                    f"Skipped: {skipped} | "
                    f"Failed: {failed}"
                )

    finally:
        db.close()

    error_file = LOG_DIR / "ipl_ingestion_errors.json"

    with error_file.open("w", encoding="utf-8") as file:
        json.dump(errors, file, indent=4)

    print("\n========== INGESTION SUMMARY ==========")
    print("Total files:", len(files))
    print("Imported:", successful)
    print("Skipped:", skipped)
    print("Failed:", failed)
    print("Error log:", error_file)


if __name__ == "__main__":
    run_batch_import()
