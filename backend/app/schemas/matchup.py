from pydantic import BaseModel


class MatchupResponse(BaseModel):
    batter_id: int
    batter_name: str
    bowler_id: int
    bowler_name: str
    match_format: str
    deliveries: int
    balls_faced: int
    runs: int
    dismissals: int
    batting_average: float | None
    strike_rate: float
    fours: int
    sixes: int