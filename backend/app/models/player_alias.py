from sqlalchemy import Column, Integer, String, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship

from app.core.database import Base


class PlayerAlias(Base):
    __tablename__ = "player_aliases"

    id = Column(Integer, primary_key=True, index=True)

    player_id = Column(
        Integer,
        ForeignKey("players.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    alias_name = Column(String(150), nullable=False, index=True)
    source = Column(String(100), nullable=True)

    player = relationship("Player", backref="aliases")

    __table_args__ = (
        UniqueConstraint(
            "player_id",
            "alias_name",
            name="uq_player_alias",
        ),
    )