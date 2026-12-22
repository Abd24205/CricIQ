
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
    <div className="rounded-2xl border border-[#E3DCCD] bg-white p-6">
      <p className="text-sm font-semibold uppercase tracking-widest text-[#1B5E43]">
        {title}
      </p>

      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") onSearch();
        }}
        placeholder={`Search ${title.toLowerCase()}...`}
        className="mt-4 w-full rounded-xl border border-[#E3DCCD] bg-[#F7F4EE] px-4 py-3 text-sm outline-none focus:border-[#1B5E43]"
      />

      <button
        onClick={onSearch}
        disabled={loading || query.trim().length < 2}
        className="mt-3 w-full rounded-xl bg-[#1B5E43] px-4 py-3 font-semibold text-[#F7F4EE] transition hover:bg-[#1B5E43] disabled:opacity-40"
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
                  ? "border-[#1B5E43] bg-[#1B5E43]/10"
                  : "border-[#E3DCCD] bg-[#F7F4EE] hover:border-[#CFC6B4]"
              }`}
            >
              <p className="font-semibold">
                {player.display_name || player.full_name}
              </p>
              <p className="mt-1 text-xs text-[#4A6357]">
                {player.playing_role || "Player"}
                {player.country ? ` · ${player.country}` : ""}
              </p>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div className="mt-4 rounded-xl border border-[#1B5E43]/25 bg-[#1B5E43]/10 p-4">
          <p className="text-xs text-[#1B5E43]">Selected player</p>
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
    <main className="min-h-screen bg-[#F7F4EE] text-[#14261F]">
      <div className="mx-auto max-w-7xl px-5 py-10">
        <Link href="/" className="text-sm text-[#4A6357] hover:text-[#14261F]">
          ← Back to Dashboard
        </Link>

        <div className="mb-10 mt-6">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#1B5E43]">
            CricIQ Analytics
          </p>
          <h1 className="font-serif mt-2 text-4xl font-bold md:text-5xl">
            Batter vs Bowler
          </h1>
          <p className="mt-3 max-w-2xl text-[#4A6357]">
            Analyse individual matchups using historical ball-by-ball
            performance data.
          </p>
        </div>

        <div className="mb-6 rounded-xl border border-[#1B5E43]/25 bg-[#1B5E43]/5 p-4">
          <p className="text-sm font-semibold text-[#1B5E43]">
            Dataset coverage: IPL T20
          </p>
          <p className="mt-1 text-xs text-[#4A6357]">
            Results reflect the IPL matches currently loaded in CricIQ,
            not complete career records across all competitions.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-[#9B2C2C]/30 bg-[#9B2C2C]/[0.07] p-4 text-sm text-[#9B2C2C]">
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
          className="mt-6 w-full rounded-xl bg-gradient-to-r from-[#1B5E43] to-[#1B5E43] px-6 py-4 font-bold text-[#F7F4EE] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loadingResult ? "Analysing Matchup..." : "Analyse Matchup"}
        </button>

        {result && (
          <section className="mt-10">
            <div className="mb-6 text-center">
              <p className="text-sm uppercase tracking-widest text-[#1B5E43]">
                Matchup Report
              </p>
              <h2 className="font-serif mt-3 text-2xl font-bold">
                {result.batter_name}
                <span className="mx-3 text-[#4A6357]">vs</span>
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
                  className="rounded-2xl border border-[#E3DCCD] bg-white p-6"
                >
                  <p className="text-sm text-[#4A6357]">{stat.label}</p>
                  <p className="mt-3 text-3xl font-bold">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#E3DCCD] bg-white p-6">
                <p className="text-sm text-[#4A6357]">Fours</p>
                <p className="mt-2 text-3xl font-bold text-[#1B5E43]">
                  {result.fours}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E3DCCD] bg-white p-6">
                <p className="text-sm text-[#4A6357]">Sixes</p>
                <p className="mt-2 text-3xl font-bold text-[#1B5E43]">
                  {result.sixes}
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-[#E3DCCD] bg-white p-5">
              <p className="text-sm leading-6 text-[#4A6357]">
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
