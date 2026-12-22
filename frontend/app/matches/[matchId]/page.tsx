"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  getMatch,
  type MatchDetail,
  type MatchInningsDetail,
} from "@/lib/api";
import { formatDate, resultLabel, teamName } from "@/lib/format";

function InningsCard({ innings }: { innings: MatchInningsDetail }) {
  return (
    <section className="rounded-2xl border border-[#E3DCCD] bg-white p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E7E0D3] pb-4">
        <div>
          <h2 className="font-serif text-xl font-bold">
            {innings.team?.name ?? "Unknown team"}
          </h2>
          <p className="mt-1 text-xs uppercase tracking-wider text-[#4A6357]">
            Innings {innings.number}
            {innings.target_runs ? ` · Target ${innings.target_runs}` : ""}
          </p>
        </div>

        <p className="text-2xl font-bold tabular-nums">
          {innings.runs}/{innings.wickets}
          <span className="ml-2 text-sm font-normal text-[#4A6357]">
            ({innings.overs} ov)
          </span>
        </p>
      </div>

      {innings.batting.length === 0 && innings.bowling.length === 0 ? (
        <p className="py-8 text-center text-sm text-[#4A6357]">
          No ball-by-ball data stored for this innings.
        </p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap gap-3">
            {innings.top_batter && (
              <div className="rounded-xl border border-[#1B5E43]/25 bg-[#1B5E43]/[0.07] px-4 py-3">
                <p className="text-[10px] uppercase tracking-wider text-[#1B5E43]">
                  Top scorer
                </p>
                <p className="mt-1 text-sm font-semibold text-[#14261F]">
                  {innings.top_batter.player_name}
                </p>
                <p className="text-xs text-[#4A6357] tabular-nums">
                  {innings.top_batter.runs} ({innings.top_batter.balls}) · SR{" "}
                  {innings.top_batter.strike_rate}
                </p>
              </div>
            )}

            {innings.top_bowler && (
              <div className="rounded-xl border border-[#E3DCCD] bg-[#FBF8F2] px-4 py-3">
                <p className="text-[10px] uppercase tracking-wider text-[#A84A22]">
                  Top bowler
                </p>
                <p className="mt-1 text-sm font-semibold text-[#14261F]">
                  {innings.top_bowler.player_name}
                </p>
                <p className="text-xs text-[#4A6357] tabular-nums">
                  {innings.top_bowler.wickets}/{innings.top_bowler.runs_conceded}{" "}
                  · {innings.top_bowler.overs} ov · Econ{" "}
                  {innings.top_bowler.economy_rate}
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 space-y-3 md:hidden">
            <p className="text-[10px] uppercase tracking-wider text-[#4A6357]">
              Batting
            </p>

            {innings.batting.map((batter) => (
              <div
                key={batter.player_id}
                className="rounded-xl border border-[#E7E0D3] bg-[#FBF8F2] px-3 py-2"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium text-[#14261F]">
                    {batter.player_name}
                  </p>
                  <p className="shrink-0 text-sm font-semibold tabular-nums text-[#14261F]">
                    {batter.runs}
                    <span className="ml-1 text-xs font-normal text-[#4A6357]">
                      ({batter.balls})
                    </span>
                  </p>
                </div>
                <p className="mt-1 text-[11px] text-[#4A6357]">
                  {batter.dismissal ?? "not out"} · 4s {batter.fours} · 6s{" "}
                  {batter.sixes} · SR {batter.strike_rate}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E3DCCD] text-xs text-[#4A6357]">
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
                    className="border-b border-[#EDE7DA] last:border-0"
                  >
                    <td className="py-3 font-medium text-[#14261F]">
                      {batter.player_name}
                    </td>
                    <td className="py-3 text-xs text-[#4A6357]">
                      {batter.dismissal ?? "not out"}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right font-semibold tabular-nums">
                      {batter.runs}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-[#4A6357]">
                      {batter.balls}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-[#4A6357]">
                      {batter.fours}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-[#4A6357]">
                      {batter.sixes}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-[#4A6357]">
                      {batter.strike_rate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8 space-y-3 md:hidden">
            <p className="text-[10px] uppercase tracking-wider text-[#4A6357]">
              Bowling
            </p>

            {innings.bowling.map((bowler) => (
              <div
                key={bowler.player_id}
                className="rounded-xl border border-[#E7E0D3] bg-[#FBF8F2] px-3 py-2"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium text-[#14261F]">
                    {bowler.player_name}
                  </p>
                  <p className="shrink-0 text-sm font-semibold tabular-nums text-[#14261F]">
                    {bowler.wickets}/{bowler.runs_conceded}
                    <span className="ml-1 text-xs font-normal text-[#4A6357]">
                      ({bowler.overs} ov)
                    </span>
                  </p>
                </div>
                <p className="mt-1 text-[11px] text-[#4A6357]">
                  Econ {bowler.economy_rate} · {bowler.dot_balls} dots
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E3DCCD] text-xs text-[#4A6357]">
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
                    className="border-b border-[#EDE7DA] last:border-0"
                  >
                    <td className="py-3 font-medium text-[#14261F]">
                      {bowler.player_name}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-[#4A6357]">
                      {bowler.overs}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-[#4A6357]">
                      {bowler.runs_conceded}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right font-semibold tabular-nums">
                      {bowler.wickets}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-[#4A6357]">
                      {bowler.economy_rate}
                    </td>
                    <td className="whitespace-nowrap py-3 text-right tabular-nums text-[#4A6357]">
                      {bowler.dot_balls}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-[11px] text-[#4A6357]">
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
    <main className="min-h-screen bg-[#F7F4EE] text-[#14261F]">
      <div className="mx-auto max-w-6xl px-5 py-10">
        <Link href="/matches" className="text-sm text-[#4A6357] hover:text-[#14261F]">
          ← All matches
        </Link>

        {error && (
          <div className="mt-6 rounded-xl border border-[#9B2C2C]/30 bg-[#9B2C2C]/[0.07] p-4 text-sm text-[#9B2C2C]">
            {error}
          </div>
        )}

        {loading && (
          <div className="mt-6 rounded-2xl border border-[#E3DCCD] bg-white p-12 text-center text-[#4A6357]">
            Loading match...
          </div>
        )}

        {match && (
          <>
            <header className="mt-6 rounded-2xl border border-[#E3DCCD] bg-white p-6">
              <p className="text-xs uppercase tracking-[0.25em] text-[#1B5E43]">
                {[match.competition, match.format, match.season]
                  .filter(Boolean)
                  .join(" · ")}
              </p>

              <h1 className="font-serif mt-3 text-3xl font-bold tracking-tight md:text-4xl">
                {first ? teamName(first) : "Match"}
                {second ? ` vs ${teamName(second)}` : ""}
              </h1>

              <p className="mt-2 text-sm text-[#4A6357]">
                {formatDate(match.date)}
                {match.venue
                  ? ` · ${match.venue.name}${
                      match.venue.city ? `, ${match.venue.city}` : ""
                    }`
                  : ""}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="rounded-xl border border-[#A84A22]/25 bg-[#A84A22]/[0.08] px-4 py-2 text-sm text-[#A84A22]">
                  {resultLabel(match)}
                </span>

                {match.toss_winner && (
                  <span className="rounded-xl border border-[#E3DCCD] px-4 py-2 text-xs text-[#4A6357]">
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
              <div className="mt-6 rounded-2xl border border-[#E3DCCD] bg-white p-12 text-center text-[#4A6357]">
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
        <main className="min-h-screen bg-[#F7F4EE] px-5 py-12 text-[#14261F]">
          <div className="mx-auto max-w-6xl">
            <p className="animate-pulse text-[#4A6357]">Loading match...</p>
          </div>
        </main>
      }
    >
      <MatchView />
    </Suspense>
  );
}
