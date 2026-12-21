
from sqlalchemy import Column, Integer, String, Boolean
from app.core.database import Base


class Team(Base):
    __tablename__ = "teams"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False, unique=True)
    short_name = Column(String(20), nullable=True)
    team_type = Column(String(50), nullable=False)
    country = Column(String(100), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
