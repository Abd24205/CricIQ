
import pytest

from app.analytics.batting import calculate_batting_metrics


def test_normal_batting_metrics():
    result = calculate_batting_metrics(75, 50, 1, 8, 3)

    assert result["batting_average"] == 75.0
    assert result["strike_rate"] == 150.0
    assert result["boundary_runs"] == 50
    assert result["boundary_percentage"] == 66.67


def test_not_out_batter():
    result = calculate_batting_metrics(60, 40, 0, 6, 2)

    assert result["batting_average"] is None
    assert result["strike_rate"] == 150.0


def test_zero_runs():
    result = calculate_batting_metrics(0, 10, 1, 0, 0)

    assert result["batting_average"] == 0.0
    assert result["strike_rate"] == 0.0
    assert result["boundary_percentage"] == 0.0


def test_zero_balls():
    result = calculate_batting_metrics(0, 0, 0, 0, 0)

    assert result["batting_average"] is None
    assert result["strike_rate"] == 0.0
