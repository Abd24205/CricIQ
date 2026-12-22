"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  getInsights,
  searchPlayers,
  type Insights,
  type PlayerSearchResult,
} from "@/lib/api";

const CARD = "rounded-xl border border-[#E3DCCD] bg-white";

export default function PlayersPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlayerSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [insights, setInsights] = useState<Insights | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    getInsights(10)
      .then((data) => {
        if (!cancelled) setInsights(data);
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            "Unable to load player leaders. Check that the backend is running."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const term = query.trim();

    if (term.length < 2) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      setSearching(true);

      searchPlayers(term)
        .then((data) => {
          if (cancelled) return;
          setResults(data);
          setSearchError("");
        })
        .catch(() => {
          if (!cancelled) setSearchError("Player search failed.");
        })
        .finally(() => {
          if (!cancelled) setSearching(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const term = query.trim();

  return (
    <main className="min-h-screen bg-[#F7F4EE] text-[#1F3A30]">
      <div className="mx-auto max-w-5xl px-5 py-10">
        <Link
          href="/"
          className="text-sm text-[#1B5E43] underline-offset-4 hover:underline"
        >
          ← Overview
        </Link>

        <header className="mt-6">
          <p className="text-xs uppercase tracking-[0.2em] text-[#4A6357]">
            Players
          </p>
          <h1 className="font-serif mt-1 font-serif text-3xl tracking-tight text-[#14261F] md:text-4xl">
            Player intelligence
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#4A6357]">
            Search the players in the database, or start from the leading
            figures below. Every number is counted from stored deliveries.
          </p>
        </header>

        {error && (
          <p className="mt-6 rounded-lg border border-[#9B2C2C]/30 bg-[#9B2C2C]/[0.06] px-4 py-3 text-sm text-[#9B2C2C]">
            {error}
          </p>
        )}

        <section className={`${CARD} mt-6 p-5`}>
          <label
            htmlFor="player-search"
            className="block text-xs uppercase tracking-wider text-[#4A6357]"
          >
            Search
          </label>

          <div className="relative mt-2">
            <input
              id="player-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Player name, e.g. Virat Kohli"
              className="w-full rounded-lg border border-[#DCD4C4] bg-[#FBF8F2] px-4 py-3 text-sm text-[#14261F] outline-none placeholder:text-[#55705F] focus:border-[#1B5E43]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#4A6357] hover:text-[#14261F]"
              >
                Clear
              </button>
            )}
          </div>

          <p className="mt-2 text-xs text-[#4A6357]">
            Two characters or more. Profile details appear when available.
          </p>

          {searching && (
            <p className="mt-4 text-sm text-[#1B5E43]">Searching…</p>
          )}

          {searchError && (
            <p className="mt-4 text-sm text-[#9B2C2C]">{searchError}</p>
          )}

          {term.length >= 2 && !searching && !searchError && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E3DCCD] text-xs uppercase tracking-wider text-[#4A6357]">
                    <th className="pb-2 font-medium">Player</th>
                    <th className="pb-2 font-medium">Country</th>
                    <th className="pb-2 font-medium">Batting</th>
                    <th className="pb-2 font-medium">Bowling</th>
                    <th className="pb-2 font-medium">Role</th>
                  </tr>
                </thead>

                <tbody>
                  {results.map((player) => (
                    <tr
                      key={player.id}
                      className="border-b border-[#EDE7DA] last:border-0"
                    >
                      <td className="py-3">
                        <Link
                          href={`/players/${player.id}`}
                          className="font-medium text-[#14261F] underline-offset-4 hover:underline"
                        >
                          {player.display_name || player.full_name}
                        </Link>
                      </td>
                      <td className="py-3 text-[#4A6357]">
                        {player.country || "—"}
                      </td>
                      <td className="py-3 text-[#4A6357]">
                        {player.batting_style || "—"}
                      </td>
                      <td className="py-3 text-[#4A6357]">
                        {player.bowling_style || "—"}
                      </td>
                      <td className="py-3 text-[#4A6357]">
                        {player.playing_role || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {results.length === 0 && (
                <p className="py-6 text-sm text-[#4A6357]">
                  No players match that name.
                </p>
              )}
            </div>
          )}
        </section>

        <section className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className={`${CARD} p-5`}>
            <h2 className="font-serif text-lg tracking-tight text-[#14261F]">
              Most runs
            </h2>
            <p className="mt-1 mb-3 text-xs text-[#4A6357]">
              Sum of batter runs across every delivery stored
            </p>

            {insights?.leading_run_scorers.length ? (
              <ol className="divide-y divide-[#EDE7DA]">
                {insights.leading_run_scorers.map((player, index) => (
                  <li
                    key={player.player_id}
                    className="flex items-baseline justify-between gap-3 py-2.5"
                  >
                    <span className="min-w-0 truncate text-sm text-[#1F3A30]">
                      <span className="mr-2 text-xs tabular-nums text-[#4A6357]">
                        {index + 1}
                      </span>
                      {player.player_name}
                    </span>
                    <span className="shrink-0 text-sm tabular-nums text-[#14261F]">
                      {player.runs}
                      <span className="ml-2 text-xs text-[#4A6357]">
                        {player.balls} balls
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="py-4 text-sm text-[#4A6357]">No deliveries yet.</p>
            )}
          </div>

          <div className={`${CARD} p-5`}>
            <h2 className="font-serif text-lg tracking-tight text-[#14261F]">
              Most wickets
            </h2>
            <p className="mt-1 mb-3 text-xs text-[#4A6357]">
              Bowler-credited dismissals only
            </p>

            {insights?.leading_wicket_takers.length ? (
              <ol className="divide-y divide-[#EDE7DA]">
                {insights.leading_wicket_takers.map((bowler, index) => (
                  <li
                    key={bowler.player_id}
                    className="flex items-baseline justify-between gap-3 py-2.5"
                  >
                    <span className="min-w-0 truncate text-sm text-[#1F3A30]">
                      <span className="mr-2 text-xs tabular-nums text-[#4A6357]">
                        {index + 1}
                      </span>
                      {bowler.player_name}
                    </span>
                    <span className="shrink-0 text-sm tabular-nums text-[#14261F]">
                      {bowler.wickets}
                      <span className="ml-2 text-xs text-[#4A6357]">
                        {bowler.overs} ov
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="py-4 text-sm text-[#4A6357]">No deliveries yet.</p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
