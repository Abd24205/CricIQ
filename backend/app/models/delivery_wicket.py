from sqlalchemy import Column, Integer, String, ForeignKey
from app.core.database import Base


class DeliveryWicket(Base):
    __tablename__ = "delivery_wickets"

    id = Column(Integer, primary_key=True, index=True)

    delivery_id = Column(
        Integer,
        ForeignKey("deliveries.id", ondelete="CASCADE"),
        nullable=False
    )

    player_out_id = Column(
        Integer,
        ForeignKey("players.id"),
        nullable=False
    )

    dismissal_kind = Column(String(50), nullable=False)