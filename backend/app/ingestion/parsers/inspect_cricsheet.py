
import json
from pathlib import Path


DATA_DIR = (
    Path(__file__).resolve().parents[4]
    / "data"
    / "raw"
    / "cricsheet"
    / "ipl"
    / "matches"
)


def inspect_match(file_path: Path):
    with file_path.open("r", encoding="utf-8") as file:
        data = json.load(file)

    info = data["info"]

    total_overs = 0
    total_deliveries = 0
    total_wickets = 0
    extra_types = set()

    for innings in data["innings"]:
        for over in innings["overs"]:
            total_overs += 1

            for delivery in over["deliveries"]:
                total_deliveries += 1

                if delivery.get("wickets"):
                    total_wickets += len(delivery["wickets"])

                extra_types.update(
                    delivery.get("extras", {}).keys()
                )

    print("\nCRICIQ - CRICSHEET JSON INSPECTOR")
    print("-" * 40)
    print(f"File: {file_path.name}")
    print(f"Date: {info['dates'][0]}")
    print(f"Format: {info['match_type']}")
    print(f"Teams: {', '.join(info['teams'])}")
    print(f"Venue: {info.get('venue', 'Unknown')}")
    print(f"Innings: {len(data['innings'])}")
    print(f"Overs recorded: {total_overs}")
    print(f"Deliveries: {total_deliveries}")
    print(f"Wickets: {total_wickets}")
    print(f"Extras found: {sorted(extra_types)}")


def main():
    files = sorted(DATA_DIR.glob("*.json"))

    if not files:
        raise FileNotFoundError(
            f"No JSON files found in {DATA_DIR}"
        )

    inspect_match(files[0])


if __name__ == "__main__":
    main()
