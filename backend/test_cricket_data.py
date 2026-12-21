
from datetime import date

from sqlalchemy import select
from app.core.database import SessionLocal
from app.models import Player, Team, Match, Innings, Delivery

def test_cricket_data():
    db = SessionLocal()

    try:
        # Create two teams
        india = Team(
            name="India",
            short_name="IND",
            team_type="international",
            country="India",
        )

        australia = Team(
            name="Australia",
            short_name="AUS",
            team_type="international",
            country="Australia",
        )

        db.add_all([india, australia])
        db.flush()

        # Create two players
        batter = Player(
            full_name="Test Batter",
            batting_style="Right-hand bat",
            playing_role="Batter",
            country="India",
        )

        bowler = Player(
            full_name="Test Bowler",
            bowling_style="Right-arm fast",
            playing_role="Bowler",
            country="Australia",
        )

        db.add_all([batter, bowler])
        db.flush()

        # Create a match
        match = Match(
            source_name="criciq_test",
            source_match_id="TEST001",
            match_date=date(2026, 12, 7),
            match_format="T20",
            gender="men",
            overs_limit=20,
            balls_per_over=6,
            toss_winner_team_id=india.id,
            toss_decision="bat",
            match_status="completed",
        )

        db.add(match)
        db.flush()

        # Create first innings
        innings = Innings(
            match_id=match.id,
            batting_team_id=india.id,
            innings_number=1,
            runs_scored=4,
            wickets_lost=0,
            legal_balls_bowled=1,
            overs_limit=20,
            is_completed=False,
        )

        db.add(innings)
        db.flush()

        # Create first delivery
        delivery = Delivery(
            match_id=match.id,
            innings_id=innings.id,
            over_number=1,
            delivery_number=1,
            legal_ball_number=1,
            batter_id=batter.id,
            bowler_id=bowler.id,
            batter_runs=4,
            extras=0,
            total_runs=4,
            is_legal_ball=True,
            is_wicket=False,
        )

        db.add(delivery)
        db.commit()

        # Verify the relationships
        saved_delivery = db.scalar(
            select(Delivery).where(Delivery.id == delivery.id)
        )

        print("Database integration test successful!")
        print(f"Match ID: {saved_delivery.match_id}")
        print(f"Innings ID: {saved_delivery.innings_id}")
        print(f"Batter ID: {saved_delivery.batter_id}")
        print(f"Bowler ID: {saved_delivery.bowler_id}")
        print(f"Runs scored: {saved_delivery.total_runs}")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    test_cricket_data()
