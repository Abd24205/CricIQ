from sqlalchemy import Column, Integer, String, ForeignKey, Text
from sqlalchemy.orm import relationship

from app.core.database import Base


class PlayerProfile(Base):
    __tablename__ = "player_profiles"

    id = Column(Integer, primary_key=True, index=True)

    player_id = Column(
        Integer,
        ForeignKey("players.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )

    display_name = Column(String(150), nullable=True)
    country = Column(String(100), nullable=True)
    batting_style = Column(String(50), nullable=True)
    bowling_style = Column(String(100), nullable=True)
    playing_role = Column(String(100), nullable=True)

    profile_source = Column(String(255), nullable=True)
    source_url = Column(String(500), nullable=True)
    notes = Column(Text, nullable=True)

    player = relationship("Player", backref="profile")