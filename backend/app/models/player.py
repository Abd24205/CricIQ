
from sqlalchemy import Column, Integer, String, Date, Boolean
from app.core.database import Base


class Player(Base):
    __tablename__ = "players"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(150), nullable=False, index=True)
    date_of_birth = Column(Date, nullable=True)
    batting_style = Column(String(50), nullable=True)
    bowling_style = Column(String(100), nullable=True)
    playing_role = Column(String(50), nullable=True)
    country = Column(String(100), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
