
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  getDashboardStats,
  searchPlayers,
  type DashboardStats,
  type PlayerSearchResult,
} from "@/lib/api";

const stats = [
  { label: "Matches Analysed", key: "matches_analysed", icon: "🏏" },
  { label: "Players Tracked", key: "players_tracked", icon: "👤" },
  { label: "Teams Covered", key: "teams_covered", icon: "🛡️" },
  { label: "Deliveries Analysed", key: "deliveries_analysed", icon: "📊" },
] as const;

const matches = [
  {
    teams: "India vs Australia",
    format: "ODI · 2nd Match",
    score: "287/6",
    opponent: "284/10",
    result: "India won by 3 runs",
    status: "Completed",
  },
  {
    teams: "England vs South Africa",
    format: "T20I · 1st Match",
    score: "192/5",
    opponent: "184/8",
    result: "England won by 8 wickets",
    status: "Completed",
  },
  {
    teams: "Mumbai vs Chennai",
    format: "IPL · League Match",
    score: "176/4",
    opponent: "178/6",
    result: "Chennai won by 4 wickets",
    status: "Completed",
  },
];

const navItems = [
  { icon: "◫", label: "Overview", active: true },
  { icon: "🏏", label: "Matches" },
  { icon: "♙", label: "Players" },
  { icon: "♜", label: "Teams" },
  { icon: "⇄", label: "Comparisons" },
  { icon: "◈", label: "Analytics" },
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

  // Fetch dashboard statistics
  useEffect(() => {
    getDashboardStats()
      .then(setDashboardData)
      .catch((error) => setApiError(error.message));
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
              <a
                key={item.label}
                href="#"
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
              </a>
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

              <div className="rounded-lg border border-amber-500/20 bg-amber-500/[0.07] px-3 py-2 text-xs text-amber-300">
                DEMO DATA · NOT LIVE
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
                    title="Batting Performance"
                    subtitle="Illustrative scoring trends across sample matches"
                  />
                  <span className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400">
                    Sample season
                  </span>
                </div>

                <div className="mt-7">
                  <div className="mb-3 flex justify-between text-xs text-slate-500">
                    <span>Average runs per match</span>
                    <span className="text-blue-400">Sample trend</span>
                  </div>

                  <div className="relative h-52 w-full">
                    <div className="absolute inset-0 flex flex-col justify-between">
                      {[300, 225, 150, 75, 0].map((n) => (
                        <div
                          key={n}
                          className="flex items-center gap-3"
                        >
                          <span className="w-7 text-right text-[10px] text-slate-600">
                            {n}
                          </span>
                          <div className="h-px flex-1 border-t border-dashed border-white/[0.07]" />
                        </div>
                      ))}
                    </div>

                    <svg
                      viewBox="0 0 600 190"
                      preserveAspectRatio="none"
                      className="absolute inset-0 h-full w-full overflow-visible"
                    >
                      <defs>
                        <linearGradient
                          id="chartFill"
                          x1="0"
                          x2="0"
                          y1="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#3b82f6"
                            stopOpacity=".28"
                          />
                          <stop
                            offset="100%"
                            stopColor="#3b82f6"
                            stopOpacity="0"
                          />
                        </linearGradient>
                      </defs>

                      <path
                        d="M0 135 C45 120 55 110 100 118 S160 90 200 100 S270 60 300 82 S360 45 400 62 S465 30 500 52 S560 22 600 30 L600 190 L0 190 Z"
                        fill="url(#chartFill)"
                      />

                      <path
                        d="M0 135 C45 120 55 110 100 118 S160 90 200 100 S270 60 300 82 S360 45 400 62 S465 30 500 52 S560 22 600 30"
                        fill="none"
                        stroke="#60a5fa"
                        strokeWidth="3"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                  </div>

                  <div className="ml-10 mt-3 flex justify-between text-[10px] text-slate-500">
                    {[
                      "Match 1",
                      "Match 2",
                      "Match 3",
                      "Match 4",
                      "Match 5",
                      "Match 6",
                    ].map((x) => (
                      <span key={x}>{x}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-[#101a2c] p-5">
                <SectionTitle
                  title="Performance Snapshot"
                  subtitle="Illustrative team distribution"
                />

                <div className="mt-8 flex justify-center">
                  <div
                    className="relative flex h-40 w-40 items-center justify-center rounded-full"
                    style={{
                      background:
                        "conic-gradient(#3b82f6 0% 42%, #10b981 42% 72%, #8b5cf6 72% 88%, #334155 88% 100%)",
                    }}
                  >
                    <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-[#101a2c]">
                      <span className="text-3xl font-bold text-white">
                        100%
                      </span>
                      <span className="text-[10px] text-slate-500">
                        Sample split
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-7 space-y-3">
                  {[
                    {
                      label: "International",
                      value: "42%",
                      color: "bg-blue-500",
                    },
                    {
                      label: "Domestic",
                      value: "30%",
                      color: "bg-emerald-500",
                    },
                    {
                      label: "Franchise",
                      value: "16%",
                      color: "bg-violet-500",
                    },
                    {
                      label: "Other",
                      value: "12%",
                      color: "bg-slate-600",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="flex items-center gap-2 text-slate-400">
                        <span
                          className={`h-2 w-2 rounded-full ${item.color}`}
                        />
                        {item.label}
                      </span>
                      <span className="font-medium text-white">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Matches */}
            <section className="rounded-2xl border border-white/[0.07] bg-[#101a2c] p-5">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <SectionTitle
                  title="Recent Matches"
                  subtitle="Sample match results for dashboard development"
                />
                <button className="text-xs font-medium text-blue-400">
                  View all →
                </button>
              </div>

              <div className="space-y-3">
                {matches.map((match) => (
                  <div
                    key={match.teams}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.05] bg-white/[0.02] p-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">
                        {match.teams}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {match.format}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-semibold text-white">
                        {match.score}{" "}
                        <span className="text-slate-500">vs</span>{" "}
                        {match.opponent}
                      </p>
                      <p className="mt-1 text-xs text-emerald-400">
                        {match.result}
                      </p>
                    </div>
                  </div>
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
