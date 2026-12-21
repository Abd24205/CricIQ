
from pydantic import BaseModel


class PhaseStatsResponse(BaseModel):
    runs: int
    balls_faced: int
    fours: int
    sixes: int
    strike_rate: float


class ShotAnalysisResponse(BaseModel):
    player_id: int
    player_name: str
    match_format: str
    dataset_scope: str

    total_runs: int
    balls_faced: int
    strike_rate: float

    fours: int
    sixes: int
    boundary_runs: int

    runs_distribution: dict[str, int]

    phases: dict[str, PhaseStatsResponse]

    shot_coordinates_available: bool
    shot_direction_available: bool
