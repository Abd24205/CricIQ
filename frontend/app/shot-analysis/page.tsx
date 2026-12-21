
"use client";

import { useEffect, useState } from "react";
import {
  getPlayerShotAnalysis,
  searchPlayers,
  type PlayerSearchResult,
  type ShotAnalysis,
} from "@/lib/api";

const formats = ["T20", "ODI", "TEST"];

export default function ShotAnalysisPage() {
  const [query, setQuery] = useState("Virat Kohli");
  const [players, setPlayers] = useState<PlayerSearchResult[]>([]);
  const [selectedPlayer, setSelectedPlayer] =
    useState<PlayerSearchResult | null>(null);

  const [format, setFormat] = useState("T20");
  const [analysis, setAnalysis] = useState<ShotAnalysis | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    if (query.trim().length < 2) {
      setPlayers([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const results = await searchPlayers(query);
        if (active) setPlayers(results);
      } catch {
        if (active) setPlayers([]);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  async function analysePlayer(
    player: PlayerSearchResult,
    selectedFormat = format
  ) {
    setSelectedPlayer(player);
    setQuery(player.display_name || player.full_name);
    setPlayers([]);
    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const result = await getPlayerShotAnalysis(
        player.id,
        selectedFormat
      );
      setAnalysis(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load shot analysis."
      );
    } finally {
      setLoading(false);
    }
  }

  function changeFormat(nextFormat: string) {
    setFormat(nextFormat);
    if (selectedPlayer) {
      analysePlayer(selectedPlayer, nextFormat);
    }
  }

  const distribution = analysis?.runs_distribution;

  const distributionItems = [
    { label: "Dot balls", value: distribution?.["0"] ?? 0 },
    { label: "1 run", value: distribution?.["1"] ?? 0 },
    { label: "2 runs", value: distribution?.["2"] ?? 0 },
    { label: "3 runs", value: distribution?.["3"] ?? 0 },
    { label: "4 runs", value: distribution?.["4"] ?? 0 },
    { label: "5+ runs", value: distribution?.["5_plus"] ?? 0 },
  ];

  const maxDistribution = Math.max(
    1,
    ...distributionItems.map((item) => item.value)
  );

  const phases = [
    { key: "powerplay", label: "Powerplay", range: "Overs 1–6" },
    { key: "middle", label: "Middle overs", range: "Overs 7–15" },
    { key: "death", label: "Death overs", range: "Overs 16–20" },
  ] as const;

  return (
    <main className="min-h-screen bg-[#080d19] text-white px-5 py-8 md:px-10">
      <div className="max-w-7xl mx-auto space-y-8">

        <header>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">
            CricIQ Analytics
          </p>
          <h1 className="text-3xl md:text-4xl font-bold mt-3">
            Shot Analysis
          </h1>
          <p className="text-slate-400 mt-2">
            Explore batting patterns and scoring performance.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
          <div className="grid md:grid-cols-2 gap-5">

            <div className="relative">
              <label className="block text-sm text-slate-400 mb-2">
                Search player
              </label>

              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedPlayer(null);
                  setAnalysis(null);
                }}
                placeholder="Enter player name..."
                className="w-full rounded-xl bg-[#080d19] border border-slate-700 p-3 outline-none focus:border-cyan-400"
              />

              {players.length > 0 && (
                <div className="absolute z-20 top-full mt-2 w-full rounded-xl border border-slate-700 bg-[#172033] shadow-xl max-h-60 overflow-y-auto">
                  {players.map((player) => (
                    <button
                      key={player.id}
                      onClick={() => analysePlayer(player)}
                      className="w-full text-left p-3 hover:bg-slate-700 border-b border-slate-700 last:border-0"
                    >
                      <span className="block font-medium">
                        {player.display_name || player.full_name}
                      </span>
                      <span className="text-xs text-slate-400">
                        {player.country || "Player"}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Match format
              </label>
              <div className="flex gap-2">
                {formats.map((item) => (
                  <button
                    key={item}
                    onClick={() => changeFormat(item)}
                    className={`flex-1 rounded-xl p-3 border ${
                      format === item
                        ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                        : "bg-[#080d19] border-slate-700 text-slate-400"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              if (selectedPlayer) analysePlayer(selectedPlayer);
              else setError("Select a player from the search results.");
            }}
            disabled={loading || !selectedPlayer}
            className="mt-5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-semibold px-6 py-3"
          >
            {loading ? "Analysing..." : "Analyse Player"}
          </button>
        </section>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 p-4">
            {error}
          </div>
        )}

        {loading && (
          <p className="text-cyan-300 animate-pulse">
            Calculating batting analytics...
          </p>
        )}

        {analysis && (
          <>
            <section>
              <h2 className="text-xl font-semibold mb-4">
                {analysis.player_name} — {analysis.match_format}
              </h2>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  ["Total runs", analysis.total_runs.toLocaleString()],
                  ["Strike rate", analysis.strike_rate.toFixed(2)],
                  ["Fours", analysis.fours.toLocaleString()],
                  ["Sixes", analysis.sixes.toLocaleString()],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-slate-800 bg-[#111827] p-5"
                  >
                    <p className="text-sm text-slate-400">{label}</p>
                    <p className="text-2xl md:text-3xl font-bold mt-2 text-cyan-300">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid lg:grid-cols-2 gap-5">

              <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
                <h2 className="text-lg font-semibold mb-6">
                  Runs Distribution
                </h2>

                <div className="space-y-5">
                  {distributionItems.map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-300">
                          {item.label}
                        </span>
                        <span className="font-semibold">
                          {item.value.toLocaleString()}
                        </span>
                      </div>

                      <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-cyan-400 rounded-full"
                          style={{
                            width: `${(item.value / maxDistribution) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
                <h2 className="text-lg font-semibold mb-6">
                  Boundary Analysis
                </h2>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#080d19] p-5">
                    <p className="text-slate-400 text-sm">Boundary runs</p>
                    <p className="text-3xl font-bold text-cyan-300 mt-2">
                      {analysis.boundary_runs.toLocaleString()}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#080d19] p-5">
                    <p className="text-slate-400 text-sm">Balls faced</p>
                    <p className="text-3xl font-bold mt-2">
                      {analysis.balls_faced.toLocaleString()}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#080d19] p-5">
                    <p className="text-slate-400 text-sm">Four percentage</p>
                    <p className="text-2xl font-bold mt-2">
                      {analysis.total_runs > 0
                        ? ((analysis.fours * 4 / analysis.total_runs) * 100).toFixed(1)
                        : "0.0"}%
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#080d19] p-5">
                    <p className="text-slate-400 text-sm">Six percentage</p>
                    <p className="text-2xl font-bold mt-2">
                      {analysis.total_runs > 0
                        ? ((analysis.sixes * 6 / analysis.total_runs) * 100).toFixed(1)
                        : "0.0"}%
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
              <h2 className="text-xl font-semibold mb-6">
                Performance by innings phase
              </h2>

              <div className="grid md:grid-cols-3 gap-4">
                {phases.map((phase) => {
                  const stats = analysis.phases[phase.key];

                  return (
                    <div
                      key={phase.key}
                      className="rounded-xl bg-[#080d19] border border-slate-800 p-5"
                    >
                      <p className="font-semibold text-cyan-300">
                        {phase.label}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {phase.range}
                      </p>

                      <p className="text-3xl font-bold mt-5">
                        {stats.runs.toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-400">
                        Runs scored
                      </p>

                      <div className="grid grid-cols-2 gap-3 mt-5">
                        <div>
                          <p className="text-xl font-semibold">
                            {stats.strike_rate.toFixed(2)}
                          </p>
                          <p className="text-xs text-slate-400">
                            Strike rate
                          </p>
                        </div>
                        <div>
                          <p className="text-xl font-semibold">
                            {stats.balls_faced.toLocaleString()}
                          </p>
                          <p className="text-xs text-slate-400">
                            Balls faced
                          </p>
                        </div>
                        <div>
                          <p className="text-xl font-semibold">
                            {stats.fours}
                          </p>
                          <p className="text-xs text-slate-400">Fours</p>
                        </div>
                        <div>
                          <p className="text-xl font-semibold">
                            {stats.sixes}
                          </p>
                          <p className="text-xs text-slate-400">Sixes</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
              <h2 className="font-semibold text-amber-300">
                Data transparency
              </h2>
              <p className="text-sm text-slate-300 mt-2">
                {analysis.dataset_scope}. Actual shot coordinates and
                shot directions are not available in this dataset.
                CricIQ reports verified scoring statistics and does
                not present estimated shot locations as measured data.
              </p>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
