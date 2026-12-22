
import json
from pathlib import Path
from typing import Any


def load_match_json(file_path: str | Path) -> dict[str, Any]:
    """Load one Cricsheet JSON match file."""

    path = Path(file_path)

    with path.open("r", encoding="utf-8") as file:
        return json.load(file)


def parse_match_metadata(data: dict[str, Any]) -> dict[str, Any]:
    """Extract normalized match-level information."""

    info = data["info"]

    return {
        "source_name": "cricsheet",
        "source_match_id": None,
        "match_date": info["dates"][0],
        "match_format": info["match_type"],
        "gender": info.get("gender"),
        "season": str(info.get("season")) if info.get("season") else None,
        "teams": info.get("teams", []),
        "venue": info.get("venue"),
        "city": info.get("city"),
        "competition": info.get("event", {}).get("name"),
        "overs_limit": info.get("overs"),
        "balls_per_over": info.get("balls_per_over", 6),
        "toss_winner": info.get("toss", {}).get("winner"),
        "toss_decision": info.get("toss", {}).get("decision"),
        "winner": info.get("outcome", {}).get("winner"),
        "registry": info.get("registry", {}).get("people", {}),
    }


def parse_innings(data: dict[str, Any]) -> list[dict[str, Any]]:
    """Extract innings and their ball-by-ball deliveries."""

    parsed_innings = []

    for innings_number, innings_data in enumerate(
        data.get("innings", []), start=1
    ):
        parsed_deliveries = []
        delivery_number = 0
        legal_ball_number = 0

        for over_data in innings_data.get("overs", []):
            over_number = over_data["over"]

            for ball in over_data.get("deliveries", []):
                delivery_number += 1

                extras_data = ball.get("extras", {})
                runs_data = ball.get("runs", {})
                wickets_data = ball.get("wickets", [])

                wides = extras_data.get("wides", 0)
                no_balls = extras_data.get("noballs", 0)
                byes = extras_data.get("byes", 0)
                leg_byes = extras_data.get("legbyes", 0)
                penalty_runs = extras_data.get("penalty", 0)

                is_legal_ball = wides == 0 and no_balls == 0

                if is_legal_ball:
                    legal_ball_number += 1

                parsed_deliveries.append({
                    "over_number": over_number + 1,
                    "delivery_number": delivery_number,
                    "legal_ball_number": (
                        legal_ball_number if is_legal_ball else None
                    ),
                    "batter": ball["batter"],
                    "bowler": ball["bowler"],
                    "non_striker": ball.get("non_striker"),
                    "batter_runs": runs_data.get("batter", 0),
                    "extras": runs_data.get("extras", 0),
                    "total_runs": runs_data.get("total", 0),
                    "wides": wides,
                    "no_balls": no_balls,
                    "byes": byes,
                    "leg_byes": leg_byes,
                    "penalty_runs": penalty_runs,
                    "is_legal_ball": is_legal_ball,
                    "non_boundary": bool(ball.get("non_boundary", False)),
                    "is_wicket": len(wickets_data) > 0,
                    "dismissals": [
                        {
                            "kind": wicket["kind"],
                            "player_out": wicket["player_out"],
                        }
                        for wicket in wickets_data
                    ],
                    "source_data": ball,
                })

        parsed_innings.append({
            "innings_number": innings_number,
            "batting_team": innings_data["team"],
            "deliveries": parsed_deliveries,
            "total_deliveries": len(parsed_deliveries),
        })

    return parsed_innings


def parse_match(file_path: str | Path) -> dict[str, Any]:
    """Parse a complete Cricsheet match."""

    path = Path(file_path)
    data = load_match_json(path)

    metadata = parse_match_metadata(data)
    metadata["source_match_id"] = path.stem

    innings = parse_innings(data)

    return {
        "metadata": metadata,
        "innings": innings,
    }
