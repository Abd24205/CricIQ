"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  getDashboardStats,
  getInsights,
  getMatch,
  getMatches,
  type DashboardStats,
  type Insights,
  type MatchDetail,
  type MatchListItem,
} from "@/lib/api";
import { formatDate, resultLabel } from "@/lib/format";

const NAV = [
  { label: "Overview", href: "/", active: true },
  { label: "Matches", href: "/matches" },
  { label: "Players", href: "/players" },
  { label: "Teams", href: "/teams" },
  { label: "Comparisons", href: "/compare" },
  { label: "Matchups", href: "/matchups" },
  { label: "Shot analysis", href: "/shot-analysis" },
];

const CARD = "rounded-xl border border-[#E3DCCD] bg-white";

function SectionTitle({
  title,
  note,
  action,
}: {
  title: string;
  note?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <div>
        <h2 className="font-serif text-lg tracking-tight text-[#14261F]">
          {title}
        </h2>
        {note && <p className="mt-1 text-xs text-[#4A6357]">{note}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="shrink-0 text-xs font-medium text-[#1B5E43] underline-offset-4 hover:underline"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-[#EDE7DA] py-2.5 last:border-0 last:pb-0">
      <span className="text-xs uppercase tracking-wider text-[#4A6357]">
        {label}
      </span>
      <span className="font-serif text-lg tabular-nums text-[#14261F]">
        {value}
      </span>
    </div>
  );
}

function LatestMatch({ match }: { match: MatchDetail }) {
  const topBatter = match.innings
    .map((innings) => innings.top_batter)
    .filter((batter) => batter !== null)
    .sort((a, b) => b.runs - a.runs)[0];

  const topBowler = match.innings
    .map((innings) => innings.top_bowler)
    .filter((bowler) => bowler !== null)
    .sort((a, b) => b.wickets - a.wickets || a.runs_conceded - b.runs_conceded)[0];

  return (
    <section className={`${CARD} p-5 md:p-6`}>
      <p className="text-[11px] uppercase tracking-[0.2em] text-[#A84A22]">
        Latest match
      </p>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl leading-tight tracking-tight text-[#14261F] md:text-3xl">
            {match.innings.length
              ? match.innings
                  .map((innings) => innings.team?.short_name ?? innings.team?.name ?? "?")
                  .join(" vs ")
              : `Match ${match.id}`}
          </h2>
          <p className="mt-2 text-sm text-[#4A6357]">
            {formatDate(match.date)}
            {match.venue ? ` · ${match.venue.name}` : ""}
            {match.competition ? ` · ${match.competition}` : ""}
          </p>
        </div>

        <p className="text-sm text-[#A84A22]">{resultLabel(match)}</p>
      </div>

      <div className="mt-5 divide-y divide-[#EDE7DA] border-y border-[#EDE7DA]">
        {match.innings.map((innings) => (
          <div
            key={innings.number}
            className="flex items-baseline justify-between gap-4 py-3"
          >
            <span className="text-sm text-[#1F3A30]">
              {innings.team?.name ?? "Unknown team"}
            </span>
            <span className="shrink-0 font-serif text-xl tabular-nums text-[#14261F]">
              {innings.runs}/{innings.wickets}
              <span className="ml-2 font-sans text-xs text-[#4A6357]">
                ({innings.overs} ov)
              </span>
            </span>
          </div>
        ))}
      </div>

      {(topBatter || topBowler) && (
        <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-xs text-[#4A6357]">
          {topBatter && (
            <p>
              <span className="uppercase tracking-wider text-[#4A6357]">
                Top scorer{" "}
              </span>
              {topBatter.player_name} · {topBatter.runs} ({topBatter.balls})
            </p>
          )}
          {topBowler && (
            <p>
              <span className="uppercase tracking-wider text-[#4A6357]">
                Top bowler{" "}
              </span>
              {topBowler.player_name} · {topBowler.wickets}/
              {topBowler.runs_conceded}
            </p>
          )}
        </div>
      )}

      <Link
        href={`/matches/${match.id}`}
        className="mt-5 inline-block rounded-lg bg-[#1B5E43] px-4 py-2 text-sm font-medium text-[#F7F4EE] transition hover:bg-[#164C36]"
      >
        Full scorecard
      </Link>
    </section>
  );
}

function RecentRow({ match }: { match: MatchListItem }) {
  return (
    <Link
      href={`/matches/${match.id}`}
      className="grid grid-cols-1 gap-y-1 border-b border-[#EDE7DA] py-3 last:border-0 hover:bg-[#FBF8F2] sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-x-4"
    >
      <div className="min-w-0">
        <p className="truncate text-sm text-[#1F3A30]">
          {match.innings.length
            ? match.innings
                .map((innings) => innings.team?.short_name ?? innings.team?.name ?? "?")
                .join(" vs ")
            : `Match ${match.id}`}
        </p>
        <p className="text-xs text-[#4A6357]">
          {formatDate(match.date)}
          {match.venue ? ` · ${match.venue.name}` : ""}
        </p>
      </div>

      <div className="text-left sm:text-right">
        <p className="text-sm tabular-nums text-[#14261F]">
          {match.innings
            .map((innings) => `${innings.runs}/${innings.wickets}`)
            .join("  ·  ") || "—"}
        </p>
        <p className="text-xs text-[#A84A22]">{resultLabel(match)}</p>
      </div>
    </Link>
  );
}

export default function Overview() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [latest, setLatest] = useState<MatchDetail | null>(null);
  const [recent, setRecent] = useState<MatchListItem[]>([]);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getDashboardStats(),
      getMatches({ limit: 6 }),
      getInsights(3),
    ])
      .then(async ([statsData, matchList, insightData]) => {
        if (cancelled) return;

        setStats(statsData);
        setRecent(matchList.matches);
        setInsights(insightData);

        if (matchList.matches.length > 0) {
          const detail = await getMatch(matchList.matches[0].id);
          if (!cancelled) setLatest(detail);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            "Unable to reach the CricIQ API. Check that the backend is running."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const topScorer = insights?.leading_run_scorers[0];
  const topBowler = insights?.leading_wicket_takers[0];
  const topTotal = insights?.highest_team_totals[0];

  return (
    <main className="min-h-screen bg-[#F7F4EE] text-[#1F3A30]">
      <div className="mx-auto flex min-h-screen max-w-[1400px]">
        <aside className="hidden w-60 shrink-0 border-r border-[#E3DCCD] px-6 py-8 lg:flex lg:flex-col">
          <div>
            <p className="font-serif text-2xl tracking-tight text-[#14261F]">
              Cric<span className="text-[#1B5E43]">IQ</span>
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#4A6357]">
              Cricket analytics
            </p>
          </div>

          <nav className="mt-10 space-y-1">
            {NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`block rounded-md px-3 py-2 text-sm transition ${
                  item.active
                    ? "bg-[#1B5E43] font-medium text-[#F7F4EE]"
                    : "text-[#33544A] hover:bg-[#EFE9DE]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto pt-8 text-xs text-[#4A6357]">
            <p className="border-t border-[#E3DCCD] pt-4">
              Cricsheet ball-by-ball data
            </p>
            <p className="mt-1">IPL · T20</p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3DCCD] px-5 py-5 md:px-8">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#4A6357]">
                Overview
              </p>
              <h1 className="font-serif mt-1 font-serif text-2xl tracking-tight text-[#14261F]">
                Cricket intelligence
              </h1>
            </div>

            <nav className="flex flex-wrap gap-x-4 gap-y-1 text-sm lg:hidden">
              {NAV.filter((item) => !item.active).map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="text-[#1B5E43]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </header>

          <div className="space-y-8 px-5 py-7 md:px-8">
            {error && (
              <p className="rounded-lg border border-[#9B2C2C]/30 bg-[#9B2C2C]/[0.06] px-4 py-3 text-sm text-[#9B2C2C]">
                {error}
              </p>
            )}

            <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <div className="lg:col-span-2">
                {latest ? (
                  <LatestMatch match={latest} />
                ) : (
                  <div className={`${CARD} p-6 text-sm text-[#4A6357]`}>
                    {error ? "No match loaded." : "Loading the latest match…"}
                  </div>
                )}
              </div>

              <section className={`${CARD} p-5`}>
                <h2 className="font-serif text-lg tracking-tight text-[#14261F]">
                  In the database
                </h2>
                <p className="mt-1 mb-3 text-xs text-[#4A6357]">
                  Counted, not estimated
                </p>

                <Stat
                  label="Matches"
                  value={
                    stats ? stats.matches_analysed.toLocaleString("en-IN") : "…"
                  }
                />
                <Stat
                  label="Deliveries"
                  value={
                    stats
                      ? stats.deliveries_analysed.toLocaleString("en-IN")
                      : "…"
                  }
                />
                <Stat
                  label="Players"
                  value={
                    stats ? stats.players_tracked.toLocaleString("en-IN") : "…"
                  }
                />
                <Stat
                  label="Teams"
                  value={
                    stats ? stats.teams_covered.toLocaleString("en-IN") : "…"
                  }
                />
              </section>
            </section>

            <section>
              <SectionTitle
                title="Leading figures"
                note="Across every delivery stored, with the sample shown"
                action={{ href: "/players", label: "All players" }}
              />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className={`${CARD} p-5`}>
                  <p className="text-xs uppercase tracking-wider text-[#4A6357]">
                    Most runs
                  </p>
                  {topScorer ? (
                    <>
                      <p className="mt-2 font-serif text-xl text-[#14261F]">
                        {topScorer.player_name}
                      </p>
                      <p className="mt-1 text-sm text-[#1B5E43]">
                        {topScorer.runs} runs
                        <span className="text-[#4A6357]">
                          {" "}
                          · {topScorer.balls} balls · SR {topScorer.strike_rate}
                        </span>
                      </p>
                      <p className="mt-2 text-xs text-[#4A6357]">
                        {topScorer.innings} innings in this dataset
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-[#4A6357]">No deliveries yet</p>
                  )}
                </div>

                <div className={`${CARD} p-5`}>
                  <p className="text-xs uppercase tracking-wider text-[#4A6357]">
                    Most wickets
                  </p>
                  {topBowler ? (
                    <>
                      <p className="mt-2 font-serif text-xl text-[#14261F]">
                        {topBowler.player_name}
                      </p>
                      <p className="mt-1 text-sm text-[#1B5E43]">
                        {topBowler.wickets} wickets
                        <span className="text-[#4A6357]">
                          {" "}
                          · {topBowler.overs} ov · econ{" "}
                          {topBowler.economy_rate}
                        </span>
                      </p>
                      <p className="mt-2 text-xs text-[#4A6357]">
                        {topBowler.legal_balls} legal balls bowled
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-[#4A6357]">No deliveries yet</p>
                  )}
                </div>

                <div className={`${CARD} p-5`}>
                  <p className="text-xs uppercase tracking-wider text-[#4A6357]">
                    Highest total
                  </p>
                  {topTotal ? (
                    <>
                      <p className="mt-2 font-serif text-xl text-[#14261F]">
                        {topTotal.team ?? "Unknown"}
                      </p>
                      <p className="mt-1 text-sm text-[#1B5E43]">
                        {topTotal.runs}/{topTotal.wickets}
                        <span className="text-[#4A6357]">
                          {" "}
                          ({topTotal.overs} ov)
                          {topTotal.opponent ? ` v ${topTotal.opponent}` : ""}
                        </span>
                      </p>
                      <Link
                        href={`/matches/${topTotal.match_id}`}
                        className="mt-2 inline-block text-xs text-[#1B5E43] underline-offset-4 hover:underline"
                      >
                        {formatDate(topTotal.date)}
                      </Link>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-[#4A6357]">No innings yet</p>
                  )}
                </div>
              </div>
            </section>

            <section className={`${CARD} p-5`}>
              <SectionTitle
                title="Recent matches"
                action={{ href: "/matches", label: "All matches" }}
              />

              {recent.length === 0 ? (
                <p className="py-6 text-sm text-[#4A6357]">
                  {error ? "No matches loaded." : "Loading matches…"}
                </p>
              ) : (
                recent.map((match) => (
                  <RecentRow key={match.id} match={match} />
                ))
              )}
            </section>

            <footer className="border-t border-[#E3DCCD] pt-5 text-xs text-[#4A6357]">
              CricIQ · data from Cricsheet ball-by-ball files
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
