
from collections import Counter

from app.core.database import SessionLocal
from app.models.match import Match
from app.models.innings import Innings

db = SessionLocal()

try:
    matches = (
        db.query(Match)
        .filter(Match.winner_team_id.is_(None))
        .order_by(Match.match_date.desc())
        .all()
    )

    categories = Counter()

    print("\nCLASSIFICATION OF MATCHES WITHOUT WINNERS:")

    for match in matches:
        innings = (
            db.query(Innings)
            .filter(Innings.match_id == match.id)
            .order_by(Innings.innings_number)
            .all()
        )

        regular = [i for i in innings if i.innings_number in (1, 2)]

        if len(regular) < 2:
            category = "Insufficient regular innings"
        elif regular[0].runs_scored == regular[1].runs_scored:
            category = "Tied after regular innings"
        else:
            category = "No winner, unequal regular scores"

        categories[category] += 1

        print(
            f"Match {match.id} | {match.match_date} | "
            f"{category} | "
            f"Regular scores: {[i.runs_scored for i in regular]} | "
            f"Total innings: {len(innings)}"
        )

    print("\nSUMMARY:")
    for category, count in categories.items():
        print(category, ":", count)

    print("\nTotal:", len(matches))

finally:
    db.close()
