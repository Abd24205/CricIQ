from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.core.database import Base


class PlayerSourceID(Base):
    __tablename__ = "player_source_ids"

    id = Column(Integer, primary_key=True, index=True)

    player_id = Column(
        Integer,
        ForeignKey("players.id", ondelete="CASCADE"),
        nullable=False,
    )

    source_name = Column(String(50), nullable=False)
    source_player_id = Column(String(100), nullable=False)

    player = relationship("Player", backref="source_ids")

    __table_args__ = (
        UniqueConstraint(
            "source_name",
            "source_player_id",
            name="uq_player_source",
        ),
    )
