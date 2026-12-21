
from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    ForeignKey,
    UniqueConstraint,
)

from app.core.database import Base


class Innings(Base):
    __tablename__ = "innings"

    id = Column(Integer, primary_key=True, index=True)

    match_id = Column(
        Integer,
        ForeignKey("matches.id", ondelete="CASCADE"),
        nullable=False,
    )

    batting_team_id = Column(
        Integer,
        ForeignKey("teams.id"),
        nullable=False,
    )

    innings_number = Column(Integer, nullable=False)

    runs_scored = Column(Integer, nullable=False, default=0)
    wickets_lost = Column(Integer, nullable=False, default=0)

    legal_balls_bowled = Column(Integer, nullable=False, default=0)
    overs_limit = Column(Integer, nullable=True)

    is_declared = Column(Boolean, nullable=False, default=False)
    is_forfeited = Column(Boolean, nullable=False, default=False)
    is_completed = Column(Boolean, nullable=False, default=False)

    target_runs = Column(Integer, nullable=True)

    __table_args__ = (
        UniqueConstraint(
            "match_id",
            "innings_number",
            name="uq_match_innings",
        ),
    )
