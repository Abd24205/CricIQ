
from sqlalchemy.orm import Session

from app.analytics.player_batting import get_player_batting_stats
from app.analytics.bowling import get_player_bowling_stats
from app.analytics.shot_analysis import get_player_shot_analysis
from app.models import Player


MIN_BATTING_BALLS = 120
MIN_BOWLING_BALLS = 60
MIN_PHASE_BALLS = 30


def _insight(
    category: str,
    title: str,
    description: str,
    metric: str,
    value,
    evidence_level: str = "supported",
) -> dict:
    return {
        "category": category,
        "title": title,
        "description": description,
        "metric": metric,
        "value": value,
        "evidence_level": evidence_level,
    }


def get_player_insights(
    db: Session,
    player_id: int,
    match_format: str = "T20",
) -> dict:

    player = db.get(Player, player_id)

    if player is None:
        raise ValueError(f"Player with ID {player_id} not found")

    normalized_format = match_format.strip().upper()

    if normalized_format not in {"T20", "ODI", "TEST"}:
        raise ValueError("Invalid match format. Use T20, ODI, or TEST.")

    batting = get_player_batting_stats(
        db, player_id, normalized_format
    )

    bowling = get_player_bowling_stats(
        db, player_id, normalized_format
    )

    shot = get_player_shot_analysis(
        db, player_id, normalized_format
    )

    strengths = []
    weaknesses = []
    observations = []

    # -------------------------
    # BATTING ANALYSIS
    # -------------------------

    batting_balls = batting["balls_faced"]
    strike_rate = batting["strike_rate"]
    boundary_percentage = batting["boundary_percentage"]

    if batting_balls < MIN_BATTING_BALLS:
        observations.append(
            _insight(
                "batting",
                "Limited batting sample",
                "More batting deliveries are needed before making "
                "reliable judgements about batting strengths.",
                "balls_faced",
                batting_balls,
                "insufficient_data",
            )
        )
    else:
        if normalized_format == "T20":
            if strike_rate >= 140:
                strengths.append(
                    _insight(
                        "batting",
                        "High scoring rate",
                        "The player has maintained a strong overall "
                        "scoring rate in the available T20 dataset.",
                        "strike_rate",
                        strike_rate,
                    )
                )
            elif strike_rate < 110:
                weaknesses.append(
                    _insight(
                        "batting",
                        "Low scoring rate",
                        "The overall scoring rate is relatively low "
                        "for the T20 format.",
                        "strike_rate",
                        strike_rate,
                    )
                )

        elif normalized_format == "ODI":
            if strike_rate >= 95:
                strengths.append(
                    _insight(
                        "batting",
                        "High scoring rate",
                        "The player has maintained a strong scoring "
                        "rate in the available ODI dataset.",
                        "strike_rate",
                        strike_rate,
                    )
                )
            elif strike_rate < 70:
                weaknesses.append(
                    _insight(
                        "batting",
                        "Low scoring rate",
                        "The overall scoring rate is relatively low "
                        "for the ODI format.",
                        "strike_rate",
                        strike_rate,
                    )
                )

        elif normalized_format == "TEST":
            if strike_rate >= 65:
                strengths.append(
                    _insight(
                        "batting",
                        "Positive scoring rate",
                        "The player has maintained a relatively high "
                        "scoring rate in the available Test dataset.",
                        "strike_rate",
                        strike_rate,
                    )
                )
            elif strike_rate < 35:
                weaknesses.append(
                    _insight(
                        "batting",
                        "Low scoring rate",
                        "The overall scoring rate is relatively low "
                        "in the available Test dataset.",
                        "strike_rate",
                        strike_rate,
                    )
                )

        if boundary_percentage >= 45:
            strengths.append(
                _insight(
                    "batting",
                    "Strong boundary contribution",
                    "A substantial share of the player's runs comes "
                    "from boundaries.",
                    "boundary_percentage",
                    boundary_percentage,
                )
            )
        elif boundary_percentage < 25:
            weaknesses.append(
                _insight(
                    "batting",
                    "Low boundary contribution",
                    "A relatively small share of the player's runs "
                    "comes from boundaries.",
                    "boundary_percentage",
                    boundary_percentage,
                )
            )

    # -------------------------
    # PHASE ANALYSIS
    # -------------------------

    for phase_name, phase in shot["phases"].items():
        phase_balls = phase["balls_faced"]
        phase_sr = phase["strike_rate"]

        if phase_balls < MIN_PHASE_BALLS:
            continue

        if normalized_format == "T20":
            if phase_name == "death" and phase_sr >= 160:
                strengths.append(
                    _insight(
                        "phase",
                        "Strong death-over scoring",
                        "The player scores at a high rate during "
                        "the death overs.",
                        "death_over_strike_rate",
                        phase_sr,
                    )
                )

            elif phase_name == "powerplay" and phase_sr >= 130:
                strengths.append(
                    _insight(
                        "phase",
                        "Strong powerplay scoring",
                        "The player scores at a high rate during "
                        "the powerplay.",
                        "powerplay_strike_rate",
                        phase_sr,
                    )
                )

            elif phase_name == "middle" and phase_sr < 110:
                weaknesses.append(
                    _insight(
                        "phase",
                        "Slower middle-over scoring",
                        "The player's scoring rate is relatively "
                        "low during the middle overs.",
                        "middle_over_strike_rate",
                        phase_sr,
                    )
                )

    # -------------------------
    # BOWLING ANALYSIS
    # -------------------------

    bowling_balls = bowling["legal_balls"]

    if bowling_balls < MIN_BOWLING_BALLS:
        observations.append(
            _insight(
                "bowling",
                "Limited bowling sample",
                "More legal deliveries are needed before making "
                "reliable judgements about bowling performance.",
                "legal_balls",
                bowling_balls,
                "insufficient_data",
            )
        )
    else:
        economy = bowling["economy_rate"]
        dot_percentage = bowling["dot_ball_percentage"]

        if normalized_format == "T20":
            if economy <= 7:
                strengths.append(
                    _insight(
                        "bowling",
                        "Economical bowling",
                        "The player has maintained a strong economy "
                        "rate in the available T20 dataset.",
                        "economy_rate",
                        economy,
                    )
                )
            elif economy >= 10:
                weaknesses.append(
                    _insight(
                        "bowling",
                        "Expensive bowling",
                        "The player has conceded runs at a high rate "
                        "in the available T20 dataset.",
                        "economy_rate",
                        economy,
                    )
                )

        elif normalized_format == "ODI":
            if economy <= 5:
                strengths.append(
                    _insight(
                        "bowling",
                        "Economical bowling",
                        "The player has maintained a strong economy "
                        "rate in the available ODI dataset.",
                        "economy_rate",
                        economy,
                    )
                )
            elif economy >= 7:
                weaknesses.append(
                    _insight(
                        "bowling",
                        "Expensive bowling",
                        "The player has conceded runs at a high rate "
                        "in the available ODI dataset.",
                        "economy_rate",
                        economy,
                    )
                )

        elif normalized_format == "TEST":
            if economy <= 3:
                strengths.append(
                    _insight(
                        "bowling",
                        "Economical bowling",
                        "The player has maintained a low economy "
                        "rate in the available Test dataset.",
                        "economy_rate",
                        economy,
                    )
                )
            elif economy >= 4:
                weaknesses.append(
                    _insight(
                        "bowling",
                        "Higher run-concession rate",
                        "The player's economy rate is relatively high "
                        "in the available Test dataset.",
                        "economy_rate",
                        economy,
                    )
                )

        if dot_percentage >= 45:
            strengths.append(
                _insight(
                    "bowling",
                    "Effective dot-ball pressure",
                    "The player has generated a high proportion "
                    "of dot balls.",
                    "dot_ball_percentage",
                    dot_percentage,
                )
            )
        elif dot_percentage < 25:
            weaknesses.append(
                _insight(
                    "bowling",
                    "Low dot-ball percentage",
                    "The player has generated relatively few "
                    "dot balls.",
                    "dot_ball_percentage",
                    dot_percentage,
                )
            )

    if not strengths:
        observations.append(
            _insight(
                "general",
                "No standout strength identified",
                "The current thresholds did not identify a standout "
                "strength in the available dataset.",
                "sample_size",
                batting_balls,
            )
        )

    if not weaknesses:
        observations.append(
            _insight(
                "general",
                "No clear weakness identified",
                "The current thresholds did not identify a clear "
                "weakness in the available dataset.",
                "sample_size",
                batting_balls,
            )
        )

    return {
        "player_id": player.id,
        "player_name": player.full_name,
        "match_format": normalized_format,
        "dataset_scope": "Loaded Cricsheet matches only",
        "sample_size": {
            "batting_balls": batting_balls,
            "bowling_legal_balls": bowling_balls,
        },
        "minimum_sample_requirements": {
            "batting_balls": MIN_BATTING_BALLS,
            "bowling_legal_balls": MIN_BOWLING_BALLS,
            "phase_balls": MIN_PHASE_BALLS,
        },
        "strengths": strengths,
        "weaknesses": weaknesses,
        "observations": observations,
    }
