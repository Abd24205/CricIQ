
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  searchPlayers,
  comparePlayers,
  type PlayerSearchResult,
  type PlayerComparison,
} from "@/lib/api";

const FORMATS = ["T20", "ODI", "Test"];

const METRICS = [
  { label: "Runs", key: "runs", section: "batting", higher: true },
  { label: "Batting Average", key: "batting_average", section: "batting", higher: true },
  { label: "Strike Rate", key: "strike_rate", section: "batting", higher: true },
  { label: "Fours", key: "fours", section: "batting", higher: true },
  { label: "Sixes", key: "sixes", section: "batting", higher: true },
  { label: "Boundary %", key: "boundary_percentage", section: "batting", higher: true },
  { label: "Wickets", key: "wickets", section: "bowling", higher: true },
  { label: "Economy Rate", key: "economy_rate", section: "bowling", higher: false },
  { label: "Bowling Average", key: "bowling_average", section: "bowling", higher: false },
  { label: "Bowling Strike Rate", key: "bowling_strike_rate", section: "bowling", higher: false },
  { label: "Dot Ball %", key: "dot_ball_percentage", section: "bowling", higher: true },
];

export default function ComparePage() {
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<PlayerSearchResult[]>([]);
  const [selectedPlayers, setSelectedPlayers] = useState<PlayerSearchResult[]>([]);
  const [matchFormat, setMatchFormat] = useState("T20");
  const [comparison, setComparison] = useState<PlayerComparison[]>([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await searchPlayers(query.trim(), 10);
        if (!cancelled) setSearchResults(results);
      } catch {
        if (!cancelled) setSearchResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  function addPlayer(player: PlayerSearchResult) {
    if (selectedPlayers.some((item) => item.id === player.id)) return;
    if (selectedPlayers.length >= 4) return;

    setSelectedPlayers((previous) => [...previous, player]);
    setQuery("");
    setSearchResults([]);
    setComparison([]);
    setError("");
  }

  function removePlayer(playerId: number) {
    setSelectedPlayers((previous) =>
      previous.filter((player) => player.id !== playerId)
    );
    setComparison([]);
  }

  async function runComparison() {
    if (selectedPlayers.length < 2) {
      setError("Please select at least two players.");
      return;
    }

    setLoading(true);
    setError("");
    setComparison([]);

    try {
      const results = await comparePlayers(
        selectedPlayers.map((player) => player.id),
        matchFormat
      );
      setComparison(results);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to compare players."
      );
    } finally {
      setLoading(false);
    }
  }

  function getMetricValue(
    player: PlayerComparison,
    section: string,
    key: string
  ): number | null {
    const stats = section === "batting" ? player.batting : player.bowling;
    const value = (stats as unknown as Record<string, number | null>)[key];
    return value ?? null;
  }

  function formatValue(value: number | null, key: string) {
    if (value === null || !Number.isFinite(value)) return "—";
    if (key.includes("percentage") || key.includes("_percentage")) {
      return `${value.toFixed(2)}%`;
    }
    if (key === "economy_rate" || key.includes("average") || key.includes("rate")) {
      return value.toFixed(2);
    }
    return Number.isInteger(value) ? value.toLocaleString("en-IN") : value.toFixed(2);
  }

  function getBestPlayer(metric: (typeof METRICS)[number]) {
    const values = comparison
      .map((player) => ({
        id: player.player_id,
        value: getMetricValue(player, metric.section, metric.key),
      }))
      .filter((item): item is { id: number; value: number } => item.value !== null);

    if (values.length < 2) return null;

    const bestValue = metric.higher
      ? Math.max(...values.map((item) => item.value))
      : Math.min(...values.map((item) => item.value));

    const winners = values.filter((item) => item.value === bestValue);
    return winners.length === 1 ? winners[0].id : null;
  }

  function metricBarWidth(value: number | null, metric: (typeof METRICS)[number]) {
    const values = comparison
      .map((player) => getMetricValue(player, metric.section, metric.key))
      .filter((item): item is number => item !== null);

    if (value === null || values.length === 0) return 0;

    const max = Math.max(...values);
    const min = Math.min(...values);

    if (max === min) return 100;
    return Math.max(8, (value / max) * 100);
  }

  const battingMetrics = METRICS.filter((metric) => metric.section === "batting");
  const bowlingMetrics = METRICS.filter((metric) => metric.section === "bowling");

  function renderMetrics(metrics: typeof METRICS) {
    return metrics.map((metric) => (
      <div key={metric.key} className="border-b border-white/[0.06] py-5 last:border-0">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-300">
            {metric.label}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-slate-500">
            {metric.higher ? "Higher is better" : "Lower is better"}
          </span>
        </div>

        <div
          className="grid gap-4"
          style={{
            gridTemplateColumns: `repeat(${comparison.length}, minmax(0, 1fr))`,
          }}
        >
          {comparison.map((player) => {
            const value = getMetricValue(player, metric.section, metric.key);
            const best = getBestPlayer(metric);

            return (
              <div key={player.player_id} className="min-w-0">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="truncate text-xs text-slate-400">
                    {player.player_name}
                  </span>
                  <span
                    className={`shrink-0 text-sm font-bold ${
                      best === player.player_id
                        ? "text-emerald-400"
                        : "text-white"
                    }`}
                  >
                    {formatValue(value, metric.key)}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      best === player.player_id
                        ? "bg-emerald-400"
                        : "bg-blue-500"
                    }`}
                    style={{ width: `${metricBarWidth(value, metric)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    ));
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/" className="text-sm text-blue-400 hover:text-blue-300">
              ← Back to Dashboard
            </Link>
            <h1 className="mt-4 text-3xl font-bold tracking-tight">
              Player Comparison
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Compare cricket players across batting and bowling performance.
            </p>
          </div>
          <div className="rounded-xl border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-sm font-semibold text-blue-300">
            CricIQ Intelligence
          </div>
        </header>

        <section className="mb-8 rounded-2xl border border-white/[0.08] bg-[#111827] p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Select Players</h2>
            <span className="text-xs text-slate-400">
              {selectedPlayers.length}/4 selected · Minimum 2
            </span>
          </div>

          <div className="mb-5 grid gap-4 md:grid-cols-[1fr_180px]">
            <div className="relative">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search player by name..."
                className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm outline-none transition focus:border-blue-500"
              />

              {query.trim().length >= 2 && (
                <div className="absolute z-20 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-white/10 bg-[#172033] shadow-2xl">
                  {searching ? (
                    <p className="p-4 text-sm text-slate-400">Searching...</p>
                  ) : searchResults.length > 0 ? (
                    searchResults.map((player) => (
                      <button
                        key={player.id}
                        onClick={() => addPlayer(player)}
                        disabled={
                          selectedPlayers.some((item) => item.id === player.id) ||
                          selectedPlayers.length >= 4
                        }
                        className="flex w-full items-center justify-between border-b border-white/[0.05] px-4 py-3 text-left text-sm transition hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <span>
                          <span className="block font-semibold">
                            {player.display_name || player.full_name}
                          </span>
                          <span className="text-xs text-slate-400">
                            {player.country || "Country unavailable"}
                          </span>
                        </span>
                        <span className="text-blue-400">+ Add</span>
                      </button>
                    ))
                  ) : (
                    <p className="p-4 text-sm text-slate-400">
                      No players found.
                    </p>
                  )}
                </div>
              )}
            </div>

            <select
              value={matchFormat}
              onChange={(event) => {
                setMatchFormat(event.target.value);
                setComparison([]);
              }}
              className="rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              {FORMATS.map((format) => (
                <option key={format} value={format}>
                  {format === "T20" ? "T20 / IPL" : format}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {selectedPlayers.map((player) => (
              <div
                key={player.id}
                className="flex items-center justify-between rounded-xl border border-blue-400/20 bg-blue-400/[0.06] p-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {player.display_name || player.full_name}
                  </p>
                  <p className="text-xs text-slate-400">
                    {player.country || "Player"}
                  </p>
                </div>
                <button
                  onClick={() => removePlayer(player.id)}
                  aria-label={`Remove ${player.full_name}`}
                  className="ml-2 text-lg text-slate-400 hover:text-red-400"
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          {selectedPlayers.length === 0 && (
            <p className="mb-5 rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-500">
              Search and add at least two players to begin.
            </p>
          )}

          <button
            onClick={runComparison}
            disabled={selectedPlayers.length < 2 || loading}
            className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? "Comparing..." : "Compare Players →"}
          </button>

          {error && (
            <p className="mt-4 text-sm text-red-400">{error}</p>
          )}
        </section>

        {comparison.length > 0 && (
          <>
            <section className="mb-8 rounded-2xl border border-white/[0.08] bg-[#111827] p-6">
              <div className="mb-6">
                <h2 className="text-xl font-bold">Comparison Overview</h2>
                <p className="mt-1 text-xs text-slate-400">
                  {matchFormat} statistics · Current CricIQ data coverage
                </p>
              </div>

              <div
                className="grid gap-4"
                style={{
                  gridTemplateColumns: `repeat(${comparison.length}, minmax(0, 1fr))`,
                }}
              >
                {comparison.map((player) => (
                  <Link
                    key={player.player_id}
                    href={`/players/${player.player_id}`}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-4 transition hover:border-blue-400/40"
                  >
                    <p className="truncate text-base font-bold">
                      {player.player_name}
                    </p>
                    <p className="mt-3 text-xs text-slate-400">Batting runs</p>
                    <p className="text-2xl font-bold text-blue-400">
                      {player.batting.runs.toLocaleString("en-IN")}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      Average: {formatValue(player.batting.batting_average, "average")}
                    </p>
                    <p className="text-xs text-slate-400">
                      Strike rate: {formatValue(player.batting.strike_rate, "rate")}
                    </p>
                  </Link>
                ))}
              </div>
            </section>

            <section className="mb-8 rounded-2xl border border-white/[0.08] bg-[#111827] p-6">
              <h2 className="mb-2 text-xl font-bold">Batting Comparison</h2>
              <p className="mb-5 text-xs text-slate-400">
                Green highlights indicate the strongest value among selected players.
              </p>
              {renderMetrics(battingMetrics)}
            </section>

            <section className="mb-8 rounded-2xl border border-white/[0.08] bg-[#111827] p-6">
              <h2 className="mb-2 text-xl font-bold">Bowling Comparison</h2>
              <p className="mb-5 text-xs text-slate-400">
                Players with insufficient bowling data may have unavailable averages.
              </p>
              {renderMetrics(bowlingMetrics)}
            </section>

            <p className="mb-8 text-xs leading-6 text-slate-500">
              Data coverage: These statistics currently reflect CricIQ&apos;s
              ingested IPL ball-by-ball dataset. They are not complete career
              records across all T20 competitions. Bowling comparisons should
              be interpreted in light of each player&apos;s bowling workload.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
