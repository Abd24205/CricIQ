
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  searchPlayers,
  getMatchupStats,
  PlayerSearchResult,
  MatchupStats,
} from "@/lib/api";

interface PlayerSearchProps {
  title: string;
  query: string;
  setQuery: (value: string) => void;
  players: PlayerSearchResult[];
  selected: PlayerSearchResult | null;
  setSelected: (player: PlayerSearchResult) => void;
  onSearch: () => void;
  loading: boolean;
}

function PlayerSearch({
  title,
  query,
  setQuery,
  players,
  selected,
  setSelected,
  onSearch,
  loading,
}: PlayerSearchProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
      <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
        {title}
      </p>

      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") onSearch();
        }}
        placeholder={`Search ${title.toLowerCase()}...`}
        className="mt-4 w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm outline-none focus:border-cyan-400"
      />

      <button
        onClick={onSearch}
        disabled={loading || query.trim().length < 2}
        className="mt-3 w-full rounded-xl bg-cyan-400 px-4 py-3 font-semibold text-[#080d18] transition hover:bg-cyan-300 disabled:opacity-40"
      >
        {loading ? "Searching..." : "Search Player"}
      </button>

      {players.length > 0 && (
        <div className="mt-4 space-y-2">
          {players.map((player) => (
            <button
              key={player.id}
              onClick={() => setSelected(player)}
              className={`w-full rounded-xl border p-3 text-left transition ${
                selected?.id === player.id
                  ? "border-cyan-400 bg-cyan-400/10"
                  : "border-white/10 bg-[#080d18] hover:border-white/30"
              }`}
            >
              <p className="font-semibold">
                {player.display_name || player.full_name}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {player.playing_role || "Player"}
                {player.country ? ` · ${player.country}` : ""}
              </p>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div className="mt-4 rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-4">
          <p className="text-xs text-cyan-300">Selected player</p>
          <p className="mt-1 font-bold">
            {selected.display_name || selected.full_name}
          </p>
        </div>
      )}
    </div>
  );
}

export default function MatchupsPage() {
  const [batterQuery, setBatterQuery] = useState("");
  const [bowlerQuery, setBowlerQuery] = useState("");

  const [batters, setBatters] = useState<PlayerSearchResult[]>([]);
  const [bowlers, setBowlers] = useState<PlayerSearchResult[]>([]);

  const [selectedBatter, setSelectedBatter] =
    useState<PlayerSearchResult | null>(null);

  const [selectedBowler, setSelectedBowler] =
    useState<PlayerSearchResult | null>(null);

  const [result, setResult] = useState<MatchupStats | null>(null);
  const [loadingBatter, setLoadingBatter] = useState(false);
  const [loadingBowler, setLoadingBowler] = useState(false);
  const [loadingResult, setLoadingResult] = useState(false);
  const [error, setError] = useState("");

  async function searchBatter() {
    if (batterQuery.trim().length < 2) return;

    setLoadingBatter(true);
    setError("");
    setSelectedBatter(null);
    setResult(null);

    try {
      const data = await searchPlayers(batterQuery.trim(), 10);
      setBatters(data);

      if (data.length === 0) {
        setError("No batters found. Try another search.");
      }
    } catch {
      setError("Unable to search players.");
    } finally {
      setLoadingBatter(false);
    }
  }

  async function searchBowler() {
    if (bowlerQuery.trim().length < 2) return;

    setLoadingBowler(true);
    setError("");
    setSelectedBowler(null);
    setResult(null);

    try {
      const data = await searchPlayers(bowlerQuery.trim(), 10);
      setBowlers(data);

      if (data.length === 0) {
        setError("No bowlers found. Try another search.");
      }
    } catch {
      setError("Unable to search players.");
    } finally {
      setLoadingBowler(false);
    }
  }

  async function analyseMatchup() {
    if (!selectedBatter || !selectedBowler) {
      setError("Please select both a batter and a bowler.");
      return;
    }

    if (selectedBatter.id === selectedBowler.id) {
      setError("Select two different players.");
      return;
    }

    setLoadingResult(true);
    setError("");
    setResult(null);

    try {
      const data = await getMatchupStats(
        selectedBatter.id,
        selectedBowler.id,
        "T20"
      );
      setResult(data);
    } catch {
      setError(
        "Unable to retrieve matchup statistics. Check the backend connection."
      );
    } finally {
      setLoadingResult(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <div className="mx-auto max-w-7xl px-5 py-10">
        <Link href="/" className="text-sm text-slate-400 hover:text-white">
          ← Back to Dashboard
        </Link>

        <div className="mb-10 mt-6">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-400">
            CricIQ Analytics
          </p>
          <h1 className="mt-2 text-4xl font-bold md:text-5xl">
            Batter vs Bowler
          </h1>
          <p className="mt-3 max-w-2xl text-slate-400">
            Analyse individual matchups using historical ball-by-ball
            performance data.
          </p>
        </div>

        <div className="mb-6 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4">
          <p className="text-sm font-semibold text-cyan-300">
            Dataset coverage: IPL T20
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Results reflect the IPL matches currently loaded in CricIQ,
            not complete career records across all competitions.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="grid gap-5 md:grid-cols-2">
          <PlayerSearch
            title="Batter"
            query={batterQuery}
            setQuery={setBatterQuery}
            players={batters}
            selected={selectedBatter}
            setSelected={setSelectedBatter}
            onSearch={searchBatter}
            loading={loadingBatter}
          />

          <PlayerSearch
            title="Bowler"
            query={bowlerQuery}
            setQuery={setBowlerQuery}
            players={bowlers}
            selected={selectedBowler}
            setSelected={setSelectedBowler}
            onSearch={searchBowler}
            loading={loadingBowler}
          />
        </div>

        <button
          onClick={analyseMatchup}
          disabled={
            loadingResult || !selectedBatter || !selectedBowler
          }
          className="mt-6 w-full rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-4 font-bold text-[#080d18] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loadingResult ? "Analysing Matchup..." : "Analyse Matchup"}
        </button>

        {result && (
          <section className="mt-10">
            <div className="mb-6 text-center">
              <p className="text-sm uppercase tracking-widest text-cyan-400">
                Matchup Report
              </p>
              <h2 className="mt-3 text-2xl font-bold">
                {result.batter_name}
                <span className="mx-3 text-slate-500">vs</span>
                {result.bowler_name}
              </h2>
            </div>

            <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: "Runs Scored", value: result.runs },
                { label: "Balls Faced", value: result.balls_faced },
                { label: "Dismissals", value: result.dismissals },
                {
                  label: "Batting Average",
                  value:
                    result.batting_average === null
                      ? "N/A"
                      : result.batting_average.toFixed(2),
                },
                {
                  label: "Strike Rate",
                  value: result.strike_rate.toFixed(2),
                },
                { label: "Deliveries", value: result.deliveries },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-[#111827] p-6"
                >
                  <p className="text-sm text-slate-400">{stat.label}</p>
                  <p className="mt-3 text-3xl font-bold">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
                <p className="text-sm text-slate-400">Fours</p>
                <p className="mt-2 text-3xl font-bold text-cyan-300">
                  {result.fours}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
                <p className="text-sm text-slate-400">Sixes</p>
                <p className="mt-2 text-3xl font-bold text-violet-300">
                  {result.sixes}
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-[#111827] p-5">
              <p className="text-sm leading-6 text-slate-400">
                These statistics represent the selected batter's historical
                performance against the selected bowler in the loaded IPL
                dataset. Averages are based on dismissals recorded by the
                current analytics rules.
              </p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
