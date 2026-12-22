"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  getMatch,
  type MatchDetail,
  type MatchInningsDetail,
} from "@/lib/api";

function formatDate(value: string | null) {
  if (!value) return "Date unknown";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function teamName(innings: MatchInningsDetail) {
  return innings.team?.short_name ?? innings.team?.name ?? "Unknown";
}

function resultLabel(match: MatchDetail) {
  if (!match.winner) return "No result recorded";

  if (match.innings.length === 2) {
    const [first, second] = match.innings;
    const wonBattingSecond = second.team?.id === match.winner.id;

    if (wonBattingSecond) {
      const wicketsInHand = 10 - second.wickets;
      if (wicketsInHand > 0) {
        return `${match.winner.name} won by ${wicketsInHand} wicket${
          wicketsInHand === 1 ? "" : "s"
        }`;
      }
      return `${match.winner.name} won`;
    }

    if (first.team?.id === match.winner.id) {
      const margin = first.runs - second.runs;
      if (margin > 0) {
        return `${match.winner.name} won by ${margin} run${
          margin === 1 ? "" : "s"
        }`;
      }
    }
  }

  return `${match.winner.name} won`;
}

function InningsCard({ innings }: { innings: MatchInningsDetail }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#111827] p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/[0.06] pb-4">
        <div>
          <h2 className="text-xl font-bold">
            {innings.team?.name ?? "Unknown team"}
          </h2>
          <p className="mt-1 text-xs uppercase tracking-wider text-slate-500">
            Innings {innings.number}
            {innings.target_runs ? ` · Target ${innings.target_runs}` : ""}
          </p>
        </div>

        <p className="text-2xl font-bold tabular-nums">
          {innings.runs}/{innings.wickets}
          <span className="ml-2 text-sm font-normal text-slate-500">
            ({innings.overs} ov)
          </span>
        </p>
      </div>

      {innings.batting.length === 0 && innings.bowling.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          No ball-by-ball data stored for this innings.
        </p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap gap-3">
            {innings.top_batter && (
              <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/[0.07] px-4 py-3">
                <p className="text-[10px] uppercase tracking-wider text-cyan-300">
                  Top scorer
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {innings.top_batter.player_name}
                </p>
                <p className="text-xs text-slate-400 tabular-nums">
                  {innings.top_batter.runs} ({innings.top_batter.balls}) · SR{" "}
                  {innings.top_batter.strike_rate}
                </p>
              </div>
            )}

            {innings.top_bowler && (
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-3">
                <p className="text-[10px] uppercase tracking-wider text-emerald-300">
                  Top bowler
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {innings.top_bowler.player_name}
                </p>
                <p className="text-xs text-slate-400 tabular-nums">
                  {innings.top_bowler.wickets}/{innings.top_bowler.runs_conceded}{" "}
                  · {innings.top_bowler.overs} ov · Econ{" "}
                  {innings.top_bowler.economy_rate}
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 space-y-3 md:hidden">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Batting
            </p>

            {innings.batting.map((batter) => (
              <div
                key={batter.player_id}
                className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium text-white">
                    {batter.player_name}
                  </p>
                  <p className="shrink-0 text-sm font-semibold tabular-nums text-white">
                    {batter.runs}
                    <span className="ml-1 text-xs font-normal text-slate-500">
                      ({batter.balls})
                    </span>
                  </p>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {batter.dismissal ?? "not out"} · 4s {batter.fours} · 6s{" "}
                  {batter.sixes} · SR {batter.strike_rate}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.07] text-xs text-slate-500">
                  <th className="pb-3 font-medium">BATTER</th>
                  <th className="w-[38%] pb-3 font-medium">DISMISSAL</th>
                  <th className="whitespace-nowrap pb-3 text-right font-medium">R</th>
                  <th className="whitespace-nowrap pb-3 text-right font-medium">B</th>
                  <th className="whitespace-nowrap pb-3 text-right font-medium">4s</th>
                  <th className="whitespace-nowrap pb-3 text-right font-medium">6s</th>
                  <th className="whitespace-nowrap pb-3 text-right font-medium">SR</th>
                </tr>
              </thead>

              <tbody>
                {innings.batting.map((batter) => (
                  <tr
                    key={batter.player_id}
                    className="border-b border-white/[0.04] last:border-0"
                  >
                    <td className="py-3 font-medium text-white">
                      {batter.player_name}
                    </td>
                    <td className="py-3 text-xs text-slate-500">
                      {batter.dismissal ?? "not out"}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right font-semibold tabular-nums">
                      {batter.runs}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-slate-400">
                      {batter.balls}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-slate-400">
                      {batter.fours}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-slate-400">
                      {batter.sixes}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-slate-400">
                      {batter.strike_rate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8 space-y-3 md:hidden">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Bowling
            </p>

            {innings.bowling.map((bowler) => (
              <div
                key={bowler.player_id}
                className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium text-white">
                    {bowler.player_name}
                  </p>
                  <p className="shrink-0 text-sm font-semibold tabular-nums text-white">
                    {bowler.wickets}/{bowler.runs_conceded}
                    <span className="ml-1 text-xs font-normal text-slate-500">
                      ({bowler.overs} ov)
                    </span>
                  </p>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Econ {bowler.economy_rate} · {bowler.dot_balls} dots
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.07] text-xs text-slate-500">
                  <th className="pb-3 font-medium">BOWLER</th>
                  <th className="whitespace-nowrap pb-3 text-right font-medium">O</th>
                  <th className="whitespace-nowrap pb-3 text-right font-medium">R</th>
                  <th className="whitespace-nowrap pb-3 text-right font-medium">W</th>
                  <th className="whitespace-nowrap pb-3 text-right font-medium">ECON</th>
                  <th className="whitespace-nowrap pb-3 text-right font-medium">DOTS</th>
                </tr>
              </thead>

              <tbody>
                {innings.bowling.map((bowler) => (
                  <tr
                    key={bowler.player_id}
                    className="border-b border-white/[0.04] last:border-0"
                  >
                    <td className="py-3 font-medium text-white">
                      {bowler.player_name}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-slate-400">
                      {bowler.overs}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-slate-400">
                      {bowler.runs_conceded}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right font-semibold tabular-nums">
                      {bowler.wickets}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-slate-400">
                      {bowler.economy_rate}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-slate-400">
                      {bowler.dot_balls}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-[11px] text-slate-600">
            Balls faced exclude wides. Runs conceded are batter runs plus wides
            and no-balls. Retired hurt is not counted as a wicket.
          </p>
        </>
      )}
    </section>
  );
}

function MatchView() {
  const params = useParams<{ matchId: string }>();
  const matchId = Number(params.matchId);

  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [fetchError, setFetchError] = useState("");
  const [loading, setLoading] = useState(true);

  const validId = Number.isFinite(matchId);
  const error = validId ? fetchError : "That match id is not a number.";

  useEffect(() => {
    if (!validId) return;

    let cancelled = false;

    getMatch(matchId)
      .then((data) => {
        if (!cancelled) {
          setMatch(data);
          setFetchError("");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFetchError(
            "Unable to load this match. It may not exist, or the backend may be down."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [matchId, validId]);

  const first = match?.innings[0];
  const second = match?.innings[1];

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <div className="mx-auto max-w-6xl px-5 py-10">
        <Link href="/matches" className="text-sm text-slate-400 hover:text-white">
          ← All matches
        </Link>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-[#111827] p-12 text-center text-slate-400">
            Loading match...
          </div>
        )}

        {match && (
          <>
            <header className="mt-6 rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-xs uppercase tracking-[0.25em] text-cyan-400">
                {[match.competition, match.format, match.season]
                  .filter(Boolean)
                  .join(" · ")}
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
                {first ? teamName(first) : "Match"}
                {second ? ` vs ${teamName(second)}` : ""}
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                {formatDate(match.date)}
                {match.venue
                  ? ` · ${match.venue.name}${
                      match.venue.city ? `, ${match.venue.city}` : ""
                    }`
                  : ""}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-2 text-sm text-emerald-300">
                  {resultLabel(match)}
                </span>

                {match.toss_winner && (
                  <span className="rounded-xl border border-white/10 px-4 py-2 text-xs text-slate-400">
                    Toss: {match.toss_winner.name}
                    {match.toss_decision
                      ? `, chose to ${match.toss_decision}`
                      : ""}
                  </span>
                )}
              </div>
            </header>

            <div className="mt-6 space-y-6">
              {match.innings.map((innings) => (
                <InningsCard key={innings.number} innings={innings} />
              ))}
            </div>

            {match.innings.length === 0 && (
              <div className="mt-6 rounded-2xl border border-white/10 bg-[#111827] p-12 text-center text-slate-400">
                No innings stored for this match yet.
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function MatchPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#080d18] px-5 py-12 text-white">
          <div className="mx-auto max-w-6xl">
            <p className="animate-pulse text-slate-400">Loading match...</p>
          </div>
        </main>
      }
    >
      <MatchView />
    </Suspense>
  );
}
