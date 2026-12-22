
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  getDashboardStats,
  getMatches,
  searchPlayers,
  type DashboardStats,
  type MatchListItem,
  type PlayerSearchResult,
  type SeasonCount,
} from "@/lib/api";

const stats = [
  { label: "Matches Analysed", key: "matches_analysed", icon: "🏏" },
  { label: "Players Tracked", key: "players_tracked", icon: "👤" },
  { label: "Teams Covered", key: "teams_covered", icon: "🛡️" },
  { label: "Deliveries Analysed", key: "deliveries_analysed", icon: "📊" },
] as const;

const navItems = [
  { icon: "◫", label: "Overview", href: "/", active: true },
  { icon: "🏏", label: "Matches", href: "/matches" },
  { icon: "♙", label: "Players", href: "/#player-search" },
  { icon: "♜", label: "Teams", href: "/teams" },
  { icon: "⇄", label: "Comparisons", href: "/compare" },
  { icon: "◈", label: "Matchups", href: "/matchups" },
  { icon: "📈", label: "Shot analysis", href: "/shot-analysis" },
];

function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      {subtitle && (
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      )}
    </div>
  );
}

function Dashboard() {
  const [dashboardData, setDashboardData] =
    useState<DashboardStats | null>(null);
  const [apiError, setApiError] = useState("");

  const [playerQuery, setPlayerQuery] = useState("");
  const [playerResults, setPlayerResults] = useState<
    PlayerSearchResult[]
  >([]);
  const [playerSearchLoading, setPlayerSearchLoading] = useState(false);
  const [playerSearchError, setPlayerSearchError] = useState("");

  const [recentMatches, setRecentMatches] = useState<MatchListItem[]>([]);
  const [matchesTotal, setMatchesTotal] = useState(0);
  const [seasonCounts, setSeasonCounts] = useState<SeasonCount[]>([]);
  const [formats, setFormats] = useState<string[]>([]);
  const [seasons, setSeasons] = useState<string[]>([]);
  const [matchesError, setMatchesError] = useState("");

  // Fetch dashboard statistics
  useEffect(() => {
    getDashboardStats()
      .then(setDashboardData)
      .catch((error) => setApiError(error.message));
  }, []);

  // Recent matches, the season split and the coverage panel all come from
  // one call, so the dashboard only states what the database actually holds.
  useEffect(() => {
    getMatches({ limit: 5 })
      .then((data) => {
        setRecentMatches(data.matches);
        setMatchesTotal(data.total);
        setSeasonCounts(data.seasonCounts);
        setFormats(data.formats);
        setSeasons(data.seasons);
      })
      .catch((error) => setMatchesError(error.message));
  }, []);

  // Search players through the CricIQ API
  useEffect(() => {
    const query = playerQuery.trim();

    if (query.length < 2) {
      setPlayerResults([]);
      setPlayerSearchError("");
      setPlayerSearchLoading(false);
      return;
    }

    let cancelled = false;

    setPlayerSearchLoading(true);
    setPlayerSearchError("");

    const timeoutId = window.setTimeout(() => {
      searchPlayers(query)
        .then((results) => {
          if (!cancelled) {
            setPlayerResults(results);
          }
        })
        .catch((error) => {
          if (!cancelled) {
            setPlayerSearchError(
              error instanceof Error
                ? error.message
                : "Player search failed"
            );
          }
        })
        .finally(() => {
          if (!cancelled) {
            setPlayerSearchLoading(false);
          }
        });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [playerQuery]);

  return (
    <main className="min-h-screen bg-[#080d19] text-slate-200">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-white/[0.06] bg-[#0c1424] px-5 py-7 lg:flex lg:flex-col">
          <div className="mb-12 flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl">
              🏏
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-wide text-white">
                Cric<span className="text-blue-400">IQ</span>
              </h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
                Cricket Intelligence
              </p>
            </div>
          </div>

          <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">
            Workspace
          </p>

          <nav className="space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                  item.active
                    ? "border border-blue-500/20 bg-blue-600/15 font-medium text-blue-400"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}

                {item.active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-400" />
                )}
              </Link>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl border border-blue-500/20 bg-blue-500/[0.06] p-4">
            <div className="mb-3 text-2xl">💡</div>
            <h3 className="text-sm font-semibold text-white">
              Cricket Insights
            </h3>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              Explore player matchups, team trends and performance analytics.
            </p>
            <span className="mt-4 block text-xs font-medium text-blue-400">
              Intelligence starts here →
            </span>
          </div>

          <div className="mt-6 flex items-center gap-3 border-t border-white/[0.06] pt-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 text-sm font-bold text-white">
              AB
            </div>
            <div>
              <p className="text-sm font-medium text-white">
                CricIQ Workspace
              </p>
              <p className="text-xs text-slate-500">Analyst account</p>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="min-w-0 flex-1">

          {/* Header */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] px-5 py-5 md:px-9">
            <div>
              <p className="text-xs text-slate-500">
                Workspace / Overview
              </p>
              <h2 className="mt-1 text-xl font-semibold text-white">
                Cricket Intelligence Dashboard
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-400 sm:block">
                ◷ Historical Data
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                🔔
              </div>
            </div>
          </header>

          <div className="space-y-8 px-5 py-8 md:px-9">

            {/* Welcome */}
            <section className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm text-blue-400">
                  WELCOME TO CRICIQ
                </p>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-white md:text-3xl">
                  Understand the game.
                  <span className="text-blue-400">
                    {" "}Beyond the numbers.
                  </span>
                </h1>
                <p className="mt-2 text-sm text-slate-400">
                  Your central hub for cricket performance and match
                  intelligence.
                </p>
              </div>

              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/[0.07] px-3 py-2 text-xs text-emerald-300">
                HISTORICAL DATA · CRICSHEET
              </div>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.key}
                  className="rounded-2xl border border-white/[0.07] bg-[#101a2c] p-5 transition hover:border-blue-500/30"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-400">
                      {stat.label}
                    </p>
                    <span className="text-xl">{stat.icon}</span>
                  </div>

                  <div className="mt-5">
                    <p className="text-3xl font-bold text-white">
                      {dashboardData
                        ? dashboardData[stat.key].toLocaleString("en-IN")
                        : apiError
                          ? "Unavailable"
                          : "Loading..."}
                    </p>
                  </div>

                  <p className="mt-2 text-[11px] text-slate-500">
                    {apiError
                      ? "API connection failed"
                      : "Connected to CricIQ API"}
                  </p>
                </div>
              ))}
            </section>

            {/* Charts and insights */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

              <div className="rounded-2xl border border-white/[0.07] bg-[#101a2c] p-5 xl:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <SectionTitle
                    title="Matches by season"
                    subtitle="Counted from the matches table"
                  />
                  <span className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400">
                    {matchesTotal.toLocaleString("en-IN")} matches
                  </span>
                </div>

                {seasonCounts.length === 0 ? (
                  <p className="mt-10 text-sm text-slate-500">
                    No seasons stored yet.
                  </p>
                ) : (
                  <div className="mt-7 flex h-52 items-end gap-2">
                    {seasonCounts.map((row) => {
                      const peak = Math.max(
                        ...seasonCounts.map((item) => item.matches),
                        1
                      );
                      const height = Math.max(
                        4,
                        Math.round((row.matches / peak) * 140)
                      );

                      return (
                        <div
                          key={row.season}
                          className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                        >
                          <span className="text-[10px] tabular-nums text-slate-400">
                            {row.matches}
                          </span>
                          <div
                            className="w-full rounded-t-md bg-blue-500/70"
                            style={{ height }}
                          />
                          <span className="text-[10px] text-slate-500">
                            {row.season}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-[#101a2c] p-5">
                <SectionTitle
                  title="Dataset coverage"
                  subtitle="What is actually stored"
                />

                <dl className="mt-6 space-y-4">
                  {[
                    {
                      label: "Formats",
                      value: formats.length ? formats.join(" · ") : "—",
                    },
                    {
                      label: "Seasons",
                      value: seasons.length ? seasons.join(", ") : "—",
                    },
                    {
                      label: "Matches",
                      value: matchesTotal.toLocaleString("en-IN"),
                    },
                    {
                      label: "Teams",
                      value: dashboardData
                        ? dashboardData.teams_covered.toLocaleString("en-IN")
                        : "…",
                    },
                    {
                      label: "Players",
                      value: dashboardData
                        ? dashboardData.players_tracked.toLocaleString("en-IN")
                        : "…",
                    },
                    {
                      label: "Deliveries",
                      value: dashboardData
                        ? dashboardData.deliveries_analysed.toLocaleString("en-IN")
                        : "…",
                    },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-baseline justify-between gap-3 border-b border-white/[0.05] pb-3 last:border-0 last:pb-0"
                    >
                      <dt className="text-xs uppercase tracking-wider text-slate-500">
                        {row.label}
                      </dt>
                      <dd className="text-right text-sm font-medium text-white">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>

            {/* Matches */}
            <section className="rounded-2xl border border-white/[0.07] bg-[#101a2c] p-5">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <SectionTitle
                  title="Recent Matches"
                  subtitle="Newest matches in the database"
                />
                <Link
                  href="/matches"
                  className="text-xs font-medium text-blue-400 hover:text-blue-300"
                >
                  View all →
                </Link>
              </div>

              <div className="space-y-3">
                {matchesError && (
                  <p className="text-sm text-red-400">
                    Could not load matches: {matchesError}
                  </p>
                )}

                {!matchesError && recentMatches.length === 0 && (
                  <p className="text-sm text-slate-500">
                    No matches stored yet.
                  </p>
                )}

                {recentMatches.map((match) => (
                  <Link
                    key={match.id}
                    href={`/matches/${match.id}`}
                    className="block rounded-xl border border-white/[0.05] bg-white/[0.02] p-4 transition hover:border-cyan-400/40"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white">
                          {match.innings.length
                            ? match.innings
                                .map(
                                  (innings) =>
                                    innings.team?.short_name ??
                                    innings.team?.name ??
                                    "?"
                                )
                                .join(" vs ")
                            : `Match ${match.id}`}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {[match.format, match.season, match.venue?.name]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-semibold tabular-nums text-white">
                          {match.innings
                            .map(
                              (innings) =>
                                `${innings.runs}/${innings.wickets}`
                            )
                            .join("  ·  ") || "—"}
                        </p>
                        <p className="mt-1 text-xs text-emerald-400">
                          {match.winner
                            ? `${match.winner.name} won`
                            : "No result recorded"}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Player Intelligence */}
            <section className="rounded-2xl border border-white/[0.07] bg-[#101a2c] p-5">
              <div className="mb-5">
                <SectionTitle
                  title="Player Intelligence"
                  subtitle="Search players from the CricIQ historical database"
                />
              </div>

              {/* Search input */}
              <div className="mb-5">
                <label
                  htmlFor="player-search"
                  className="mb-2 block text-xs font-medium text-slate-400"
                >
                  SEARCH PLAYER
                </label>

                <div className="relative">
                  <input
                    id="player-search"
                    type="text"
                    value={playerQuery}
                    onChange={(event) => setPlayerQuery(event.target.value)}
                    placeholder="Search by player name (e.g. Virat Kohli)"
                    className="w-full rounded-xl border border-white/10 bg-[#0c1424] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30"
                  />

                  {playerQuery && (
                    <button
                      type="button"
                      onClick={() => setPlayerQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <p className="mt-2 text-[11px] text-slate-500">
                  Enter at least 2 characters to search. Profile information
                  is shown when available.
                </p>
              </div>

              {/* Search status */}
              {playerSearchLoading && (
                <p className="mb-4 text-sm text-blue-400">
                  Searching players...
                </p>
              )}

              {playerSearchError && (
                <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/[0.06] p-3 text-sm text-red-400">
                  {playerSearchError}
                </div>
              )}

              {/* Player results */}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.07] text-xs text-slate-500">
                      <th className="pb-4 font-medium">PLAYER</th>
                      <th className="pb-4 font-medium">COUNTRY</th>
                      <th className="pb-4 font-medium">BATTING STYLE</th>
                      <th className="pb-4 font-medium">BOWLING STYLE</th>
                      <th className="pb-4 font-medium">ROLE</th>
                    </tr>
                  </thead>

                  <tbody>
                    {playerResults.map((player) => (
                      <tr
                        key={player.id}
                        className="border-b border-white/[0.04] last:border-0 transition-colors hover:bg-white/[0.04]"
                      >
                        <td className="py-4 font-medium text-white">
                          <Link
                            href={`/players/${player.id}`}
                            className="flex items-center gap-2 transition-colors hover:text-blue-400"
                          >
                            {player.display_name || player.full_name}
                            <span className="text-xs text-blue-400">↗</span>
                          </Link>
                        </td>

                        <td className="py-4 text-slate-400">
                          {player.country || "—"}
                        </td>

                        <td className="py-4 text-slate-300">
                          {player.batting_style || "—"}
                        </td>

                        <td className="py-4 text-slate-300">
                          {player.bowling_style || "—"}
                        </td>

                        <td className="py-4">
                          <span className="rounded-md bg-blue-500/10 px-2 py-1 text-[11px] text-blue-400">
                            {player.playing_role || "Unknown"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {!playerSearchLoading &&
                  !playerSearchError &&
                  playerQuery.trim().length < 2 && (
                    <div className="py-10 text-center text-sm text-slate-500">
                      Start typing a player's name to see search results.
                    </div>
                  )}

                {!playerSearchLoading &&
                  !playerSearchError &&
                  playerQuery.trim().length >= 2 &&
                  playerResults.length === 0 && (
                    <div className="py-10 text-center text-sm text-slate-500">
                      No players found. Try another name.
                    </div>
                  )}
              </div>

              <p className="mt-4 text-[11px] text-slate-600">
                Data source: Cricsheet IPL historical dataset. Player profile
                details are currently available for selected verified players.
              </p>
            </section>

            {/* Footer */}
            <footer className="border-t border-white/[0.06] py-5 text-center text-xs text-slate-600">
              CricIQ © 2026 · Cricket Intelligence Platform · Development
              Preview
            </footer>

          </div>
        </div>
      </div>
    </main>
  );
}

export default function Home() {
  return <Dashboard />;
}
