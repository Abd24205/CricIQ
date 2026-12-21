
from sqlalchemy import (
    Column,
    Integer,
    String,
    Date,
    Boolean,
    ForeignKey,
    UniqueConstraint,
)

from app.core.database import Base


class Match(Base):
    __tablename__ = "matches"

    id = Column(Integer, primary_key=True, index=True)

    # External data source identification
    source_name = Column(String(50), nullable=False)
    source_match_id = Column(String(100), nullable=False)

    # Match information
    match_date = Column(Date, nullable=False)
    match_format = Column(String(30), nullable=False)
    gender = Column(String(20), nullable=False, default="men")
    season = Column(String(30), nullable=True)

    # Competition and venue
    competition_id = Column(
        Integer,
        ForeignKey("competitions.id"),
        nullable=True,
    )

    venue_id = Column(
        Integer,
        ForeignKey("venues.id"),
        nullable=True,
    )

    # Match conditions
    overs_limit = Column(Integer, nullable=True)
    balls_per_over = Column(Integer, nullable=False, default=6)
    neutral_venue = Column(Boolean, nullable=False, default=False)

    # Toss information
    toss_winner_team_id = Column(
        Integer,
        ForeignKey("teams.id"),
        nullable=True,
    )

    toss_decision = Column(String(20), nullable=True)

    # Match result
    winner_team_id = Column(
        Integer,
        ForeignKey("teams.id"),
        nullable=True,
    )

    outcome = Column(String(150), nullable=True)
    match_status = Column(String(30), nullable=False, default="completed")

    __table_args__ = (
        UniqueConstraint(
            "source_name",
            "source_match_id",
            name="uq_match_source",
        ),
    )
