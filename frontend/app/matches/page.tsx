"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { getMatches, type MatchListItem } from "@/lib/api";

const PAGE_SIZE = 20;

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

function resultLabel(match: MatchListItem) {
  if (!match.winner) return "No result recorded";

  // With two innings the margin can be worked out from the totals we store:
  // a successful chase is won by the wickets left, otherwise by the run gap.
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

function MatchRow({ match }: { match: MatchListItem }) {
  const details = [match.competition, match.venue?.name, match.venue?.city]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      href={`/matches/${match.id}`}
      className="block rounded-2xl border border-white/10 bg-[#111827] p-5 transition hover:border-cyan-400/40 hover:bg-[#132033]"
    >
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-slate-500">
            {formatDate(match.date)}
            {match.format ? ` · ${match.format}` : ""}
          </p>
          {details && (
            <p className="mt-1 truncate text-xs text-slate-600">{details}</p>
          )}
        </div>

        <div className="flex min-w-[220px] flex-col gap-1">
          {match.innings.length === 0 && (
            <p className="text-xs text-slate-500">
              No innings stored for this match
            </p>
          )}

          {match.innings.map((innings) => (
            <div
              key={innings.number}
              className="flex items-baseline justify-between gap-4 text-sm"
            >
              <span className="truncate text-slate-200">
                {innings.team?.short_name ?? innings.team?.name ?? "Unknown"}
              </span>
              <span className="shrink-0 tabular-nums">
                <span className="font-semibold text-white">
                  {innings.runs}/{innings.wickets}
                </span>
                <span className="ml-2 text-xs text-slate-500">
                  ({innings.overs})
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
        <span className="text-xs text-emerald-400">{resultLabel(match)}</span>
        <span className="text-xs text-cyan-400">Open match →</span>
      </div>
    </Link>
  );
}

export default function MatchesPage() {
  const [matches, setMatches] = useState<MatchListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [formats, setFormats] = useState<string[]>([]);
  const [seasons, setSeasons] = useState<string[]>([]);
  const [matchFormat, setMatchFormat] = useState("");
  const [season, setSeason] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    getMatches({
      matchFormat: matchFormat || undefined,
      season: season || undefined,
      limit: PAGE_SIZE,
      offset: 0,
    })
      .then((data) => {
        if (cancelled) return;
        setMatches(data.matches);
        setTotal(data.total);
        setFormats(data.formats);
        setSeasons(data.seasons);
        setError("");
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            "Unable to load matches. Check that the backend is running."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [matchFormat, season]);

  async function loadMore() {
    setLoadingMore(true);
    setError("");

    try {
      const data = await getMatches({
        matchFormat: matchFormat || undefined,
        season: season || undefined,
        limit: PAGE_SIZE,
        offset: matches.length,
      });
      setMatches((current) => [...current, ...data.matches]);
      setTotal(data.total);
    } catch {
      setError("Unable to load more matches.");
    } finally {
      setLoadingMore(false);
    }
  }

  const filtered = Boolean(matchFormat || season);

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8">
          <Link href="/" className="text-sm text-slate-400 hover:text-white">
            ← Back to Dashboard
          </Link>

          <div className="mt-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-400">
                CricIQ Analytics
              </p>
              <h1 className="mt-2 text-4xl font-bold tracking-tight md:text-5xl">
                Matches
              </h1>
              <p className="mt-3 text-slate-400">
                Every match in the database, newest first. Open one for the
                full scorecard.
              </p>
            </div>

            <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3">
              <p className="text-xs uppercase tracking-wider text-cyan-300">
                Matches found
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums">
                {loading ? "…" : total}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <section className="mb-6 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs uppercase tracking-wider text-slate-500">
            Format
            <select
              value={matchFormat}
              onChange={(event) => setMatchFormat(event.target.value)}
              className="rounded-xl border border-white/10 bg-[#111827] px-3 py-2 text-sm normal-case tracking-normal text-white outline-none focus:border-cyan-400"
            >
              <option value="">All formats</option>
              {formats.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs uppercase tracking-wider text-slate-500">
            Season
            <select
              value={season}
              onChange={(event) => setSeason(event.target.value)}
              className="rounded-xl border border-white/10 bg-[#111827] px-3 py-2 text-sm normal-case tracking-normal text-white outline-none focus:border-cyan-400"
            >
              <option value="">All seasons</option>
              {seasons.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          {filtered && (
            <button
              type="button"
              onClick={() => {
                setMatchFormat("");
                setSeason("");
              }}
              className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-400 transition hover:border-cyan-400/40 hover:text-white"
            >
              Clear filters
            </button>
          )}
        </section>

        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-[#111827] p-12 text-center text-slate-400">
            Loading matches...
          </div>
        ) : matches.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#111827] p-12 text-center text-slate-400">
            {filtered
              ? "No matches for that filter."
              : "No matches stored yet. Run the Cricsheet import first."}
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {matches.map((match) => (
                <MatchRow key={match.id} match={match} />
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between gap-4">
              <p className="text-xs text-slate-500">
                Showing {matches.length} of {total}
              </p>

              {matches.length < total && (
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-300 transition hover:bg-cyan-400/20 disabled:opacity-50"
                >
                  {loadingMore ? "Loading..." : "Load more"}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
