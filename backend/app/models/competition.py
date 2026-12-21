
from sqlalchemy import Column, Integer, String, Date
from app.core.database import Base


class Competition(Base):
    __tablename__ = "competitions"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    competition_type = Column(String(50), nullable=False)
    gender = Column(String(20), nullable=False, default="men")
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    country = Column(String(100), nullable=True)
