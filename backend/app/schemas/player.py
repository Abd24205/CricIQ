from pydantic import BaseModel, ConfigDict


class BattingStatsResponse(BaseModel):
    player_id: int
    player_name: str
    match_format: str
    runs: int
    balls_faced: int
    dismissals: int
    batting_average: float | None
    strike_rate: float
    fours: int
    sixes: int
    boundary_runs: int
    boundary_percentage: float


class BowlingStatsResponse(BaseModel):
    player_id: int
    player_name: str
    match_format: str
    deliveries_bowled: int
    legal_balls: int
    overs: float
    runs_conceded: int
    wickets: int
    bowling_average: float | None
    economy_rate: float
    bowling_strike_rate: float | None
    fours_conceded: int
    sixes_conceded: int
    dot_balls: int
    dot_ball_percentage: float