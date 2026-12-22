"""add non_boundary to deliveries

Revision ID: b7c41f0a9d21
Revises: 791af9944a36
Create Date: 2026-12-22 13:15:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "b7c41f0a9d21"
down_revision: Union[str, Sequence[str], None] = "791af9944a36"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column(
        "deliveries",
        sa.Column(
            "non_boundary",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("0"),
        ),
    )

    # Backfill from the raw ball JSON that older rows still carry.
    op.execute(
        """
        UPDATE deliveries
        SET non_boundary = 1
        WHERE source_data IS NOT NULL
          AND JSON_UNQUOTE(JSON_EXTRACT(source_data, '$.non_boundary')) = 'true'
        """
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column("deliveries", "non_boundary")
