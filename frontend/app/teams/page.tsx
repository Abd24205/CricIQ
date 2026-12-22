
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  getTeams,
  getTeamOverview,
  getHeadToHead,
  Team,
  TeamOverview,
  HeadToHead,
} from "@/lib/api";

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<number | null>(null);
  const [opponentTeam, setOpponentTeam] = useState<number | null>(null);
  const [overview, setOverview] = useState<TeamOverview | null>(null);
  const [headToHead, setHeadToHead] = useState<HeadToHead | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTeams() {
      try {
        const data = await getTeams();
        setTeams(data);

        if (data.length > 0) {
          setSelectedTeam(data[0].id);
          setOpponentTeam(data.find((team) => team.id !== data[0].id)?.id ?? null);
        }
      } catch {
        setError("Unable to load teams. Check that the backend is running.");
      } finally {
        setLoading(false);
      }
    }

    loadTeams();
  }, []);

  useEffect(() => {
    if (selectedTeam === null) return;

    let cancelled = false;

    async function loadOverview() {
      setDetailLoading(true);
      setOverview(null);
      setHeadToHead(null);
      setError("");

      try {
        const data = await getTeamOverview(selectedTeam!);
        if (!cancelled) setOverview(data);
      } catch {
        if (!cancelled) setError("Unable to load team statistics.");
      } finally {
        if (!cancelled) setDetailLoading(false);
      }
    }

    loadOverview();

    return () => {
      cancelled = true;
    };
  }, [selectedTeam]);

  useEffect(() => {
    if (selectedTeam === null || opponentTeam === null || selectedTeam === opponentTeam) {
      setHeadToHead(null);
      return;
    }

    let cancelled = false;

    async function loadHeadToHead() {
      try {
        const data = await getHeadToHead(selectedTeam!, opponentTeam!);
        if (!cancelled) setHeadToHead(data);
      } catch {
        if (!cancelled) setHeadToHead(null);
      }
    }

    loadHeadToHead();

    return () => {
      cancelled = true;
    };
  }, [selectedTeam, opponentTeam]);

  const filteredTeams = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return teams;

    return teams.filter((team) =>
      team.name.toLowerCase().includes(query) ||
      (team.short_name ?? "").toLowerCase().includes(query)
    );
  }, [teams, search]);

  const selectedTeamName =
    teams.find((team) => team.id === selectedTeam)?.name ?? "Select a team";

  const opponentTeamName =
    teams.find((team) => team.id === opponentTeam)?.name ?? "Select opponent";

  return (
    <main className="min-h-screen bg-[#F7F4EE] text-[#14261F]">
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8">
          <Link
            href="/"
            className="text-sm text-[#4A6357] hover:text-[#14261F]"
          >
            ← Back to Dashboard
          </Link>

          <div className="mt-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#1B5E43]">
                CricIQ Analytics
              </p>
              <h1 className="font-serif mt-2 text-4xl font-bold tracking-tight md:text-5xl">
                Team Intelligence
              </h1>
              <p className="mt-3 text-[#4A6357]">
                Explore team performance, historical records and head-to-head battles.
              </p>
            </div>

            <div className="rounded-xl border border-[#1B5E43]/25 bg-[#1B5E43]/10 px-4 py-3">
              <p className="text-xs uppercase tracking-wider text-[#1B5E43]">
                Current coverage
              </p>
              <p className="mt-1 text-lg font-bold">IPL · T20</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-[#9B2C2C]/30 bg-[#9B2C2C]/[0.07] p-4 text-sm text-[#9B2C2C]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-[#E3DCCD] bg-white p-12 text-center text-[#4A6357]">
            Loading teams...
          </div>
        ) : (
          <>
            <section className="mb-8">
              <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-serif text-xl font-bold">Team Directory</h2>
                  <p className="mt-1 text-sm text-[#4A6357]">
                    {teams.length} teams in the current dataset
                  </p>
                </div>

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search teams..."
                  className="w-full rounded-xl border border-[#E3DCCD] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#1B5E43] sm:max-w-xs"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredTeams.map((team) => (
                  <button
                    key={team.id}
                    onClick={() => setSelectedTeam(team.id)}
                    className={`rounded-2xl border p-5 text-left transition hover:-translate-y-1 hover:border-[#1B5E43]/50 ${
                      selectedTeam === team.id
                        ? "border-[#1B5E43] bg-[#1B5E43]/10"
                        : "border-[#E3DCCD] bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold">{team.name}</h3>
                        <p className="mt-1 text-xs text-[#4A6357]">
                          {team.short_name || team.country || "IPL team"}
                        </p>
                      </div>
                      <span className="rounded-lg bg-[#F2EDE3] px-2 py-1 text-xs text-[#33544A]">
                        {team.matches_played}
                      </span>
                    </div>
                    <p className="mt-4 text-xs text-[#4A6357]">
                      Matches represented in dataset
                    </p>
                  </button>
                ))}
              </div>

              {filteredTeams.length === 0 && (
                <p className="rounded-xl border border-[#E3DCCD] bg-white p-6 text-center text-[#4A6357]">
                  No teams found.
                </p>
              )}
            </section>

            <section className="mb-8">
              <div className="mb-4">
                <h2 className="font-serif text-xl font-bold">Team Performance</h2>
                <p className="mt-1 text-sm text-[#4A6357]">
                  Historical IPL T20 performance for {selectedTeamName}
                </p>
              </div>

              {detailLoading ? (
                <div className="rounded-2xl border border-[#E3DCCD] bg-white p-10 text-center text-[#4A6357]">
                  Loading team statistics...
                </div>
              ) : overview ? (
                <>
                  <div className="mb-4 rounded-2xl border border-[#1B5E43]/25 bg-gradient-to-br from-[#FBF8F2] to-white p-6">
                    <p className="text-sm text-[#1B5E43]">Selected team</p>
                    <h3 className="mt-2 text-3xl font-bold">
                      {overview.team_name}
                    </h3>
                    <p className="mt-2 text-sm text-[#4A6357]">
                      {overview.matches_played} matches in the loaded dataset
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      {
                        label: "Matches Played",
                        value: overview.matches_played,
                      },
                      { label: "Wins", value: overview.wins },
                      { label: "Losses", value: overview.losses },
                      {
                        label: "Win Percentage",
                        value: `${overview.win_percentage.toFixed(2)}%`,
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-2xl border border-[#E3DCCD] bg-white p-5"
                      >
                        <p className="text-sm text-[#4A6357]">{stat.label}</p>
                        <p className="mt-3 text-3xl font-bold">{stat.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#E3DCCD] bg-white p-5">
                      <p className="text-sm text-[#4A6357]">
                        Level after regular innings
                      </p>
                      <p className="mt-2 text-2xl font-bold">
                        {overview.level_after_regular_innings}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E3DCCD] bg-white p-5">
                      <p className="text-sm text-[#4A6357]">
                        Unknown results
                      </p>
                      <p className="mt-2 text-2xl font-bold">
                        {overview.unknown_results}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-[#E3DCCD] bg-white p-6 text-[#4A6357]">
                  Select a team to view its statistics.
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[#E3DCCD] bg-white p-6 md:p-8">
              <div className="mb-6">
                <p className="text-sm font-semibold uppercase tracking-widest text-[#1B5E43]">
                  Rivalry analytics
                </p>
                <h2 className="font-serif mt-2 text-2xl font-bold">
                  Head-to-Head Comparison
                </h2>
                <p className="mt-2 text-sm text-[#4A6357]">
                  Compare the historical records of two teams.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-[#4A6357]">
                    First team
                  </label>
                  <select
                    value={selectedTeam ?? ""}
                    onChange={(event) =>
                      setSelectedTeam(Number(event.target.value))
                    }
                    className="w-full rounded-xl border border-[#E3DCCD] bg-[#F7F4EE] px-4 py-3 outline-none focus:border-[#1B5E43]"
                  >
                    {teams.map((team) => (
                      <option key={team.id} value={team.id}>
                        {team.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-[#4A6357]">
                    Opponent
                  </label>
                  <select
                    value={opponentTeam ?? ""}
                    onChange={(event) =>
                      setOpponentTeam(Number(event.target.value))
                    }
                    className="w-full rounded-xl border border-[#E3DCCD] bg-[#F7F4EE] px-4 py-3 outline-none focus:border-[#1B5E43]"
                  >
                    {teams
                      .filter((team) => team.id !== selectedTeam)
                      .map((team) => (
                        <option key={team.id} value={team.id}>
                          {team.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {selectedTeam === opponentTeam ? (
                <p className="mt-6 text-sm text-[#A84A22]">
                  Please select two different teams.
                </p>
              ) : headToHead ? (
                <div className="mt-8">
                  <div className="grid grid-cols-3 items-center gap-3 text-center">
                    <div>
                      <p className="text-sm text-[#4A6357]">
                        {headToHead.team_name}
                      </p>
                      <p className="mt-3 text-4xl font-bold text-[#1B5E43]">
                        {headToHead.team_wins}
                      </p>
                      <p className="mt-1 text-xs text-[#4A6357]">Wins</p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-widest text-[#4A6357]">
                        Matches
                      </p>
                      <p className="mt-3 text-3xl font-bold">
                        {headToHead.matches_played}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-[#4A6357]">
                        {headToHead.opponent_name}
                      </p>
                      <p className="mt-3 text-4xl font-bold text-[#1B5E43]">
                        {headToHead.opponent_wins}
                      </p>
                      <p className="mt-1 text-xs text-[#4A6357]">Wins</p>
                    </div>
                  </div>

                  <div className="mt-8 flex h-3 overflow-hidden rounded-full bg-[#F2EDE3]">
                    {headToHead.matches_played > 0 && (
                      <>
                        <div
                          className="bg-[#1B5E43] text-[#F7F4EE]"
                          style={{
                            width: `${
                              (headToHead.team_wins /
                                headToHead.matches_played) *
                              100
                            }%`,
                          }}
                        />
                        <div
                          className="bg-[#1B5E43] text-[#F7F4EE]"
                          style={{
                            width: `${
                              (headToHead.opponent_wins /
                                headToHead.matches_played) *
                              100
                            }%`,
                          }}
                        />
                      </>
                    )}
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-[#4A6357]">
                    <p>
                      Level after regular innings:{" "}
                      <span className="font-semibold text-[#14261F]">
                        {headToHead.level_after_regular_innings}
                      </span>
                    </p>
                    <p className="text-right">
                      Unknown results:{" "}
                      <span className="font-semibold text-[#14261F]">
                        {headToHead.unknown_results}
                      </span>
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-8 rounded-xl border border-[#EDE7DA] bg-[#F7F4EE] p-8 text-center text-sm text-[#4A6357]">
                  Loading head-to-head statistics...
                </div>
              )}
            </section>

            <p className="mt-6 text-center text-xs leading-6 text-[#4A6357]">
              Data coverage: IPL T20 matches currently loaded from Cricsheet.
              Historical franchise names are maintained as separate team
              records. "Level after regular innings" does not necessarily
              represent an officially recorded tie. Unknown results are not
              assigned as wins or losses.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
