
from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    ForeignKey,
    UniqueConstraint,
    JSON,
)

from app.core.database import Base


class Delivery(Base):
    __tablename__ = "deliveries"

    id = Column(Integer, primary_key=True, index=True)

    # Match and innings
    match_id = Column(
        Integer,
        ForeignKey("matches.id", ondelete="CASCADE"),
        nullable=False,
    )

    innings_id = Column(
        Integer,
        ForeignKey("innings.id", ondelete="CASCADE"),
        nullable=False,
    )

    # Ball sequence
    over_number = Column(Integer, nullable=False)
    delivery_number = Column(Integer, nullable=False)
    legal_ball_number = Column(Integer, nullable=True)

    # Players involved
    batter_id = Column(Integer, ForeignKey("players.id"), nullable=False)
    bowler_id = Column(Integer, ForeignKey("players.id"), nullable=False)
    non_striker_id = Column(Integer, ForeignKey("players.id"), nullable=True)

    # Runs
    batter_runs = Column(Integer, nullable=False, default=0)
    extras = Column(Integer, nullable=False, default=0)
    total_runs = Column(Integer, nullable=False, default=0)

    # Extras
    wides = Column(Integer, nullable=False, default=0)
    no_balls = Column(Integer, nullable=False, default=0)
    byes = Column(Integer, nullable=False, default=0)
    leg_byes = Column(Integer, nullable=False, default=0)
    penalty_runs = Column(Integer, nullable=False, default=0)

    # Delivery classification
    is_legal_ball = Column(Boolean, nullable=False, default=True)

    # A four or six that did not come off the middle of the bat (byes,
    # overthrows, deflections). Its own column so boundary counts no longer
    # need to read the raw ball JSON.
    non_boundary = Column(Boolean, nullable=False, default=False)

    # Wicket information
    is_wicket = Column(Boolean, nullable=False, default=False)
    dismissal_kind = Column(String(50), nullable=True)
    dismissed_player_id = Column(
        Integer,
        ForeignKey("players.id"),
        nullable=True,
    )

    # Original source information
    source_data = Column(JSON, nullable=True)

    __table_args__ = (
        UniqueConstraint(
            "innings_id",
            "delivery_number",
            name="uq_innings_delivery",
        ),
    )
