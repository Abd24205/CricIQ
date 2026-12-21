
from app.core.database import SessionLocal
from app.analytics.team_analytics import (
    get_team_overview,
    get_head_to_head
)

db = SessionLocal()

try:
    print("\nTEAM OVERVIEW: MUMBAI INDIANS")

    overview = get_team_overview(db, 17)
    print(overview)

    print("\nHEAD-TO-HEAD: MUMBAI INDIANS VS CHENNAI SUPER KINGS")

    h2h = get_head_to_head(db, 17, 22)
    print(h2h)

    print("\nREVERSE HEAD-TO-HEAD: CHENNAI SUPER KINGS VS MUMBAI INDIANS")

    reverse = get_head_to_head(db, 22, 17)
    print(reverse)

finally:
    db.close()
