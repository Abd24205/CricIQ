"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { getMatches, type MatchListItem } from "@/lib/api";
import { formatDate, resultLabel } from "@/lib/format";

const PAGE_SIZE = 20;

function MatchRow({ match }: { match: MatchListItem }) {
  const details = [match.competition, match.venue?.name, match.venue?.city]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      href={`/matches/${match.id}`}
      className="block rounded-2xl border border-[#E3DCCD] bg-white p-5 transition hover:border-[#1B5E43]/45 hover:bg-[#FBF8F2]"
    >
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-[#4A6357]">
            {formatDate(match.date)}
            {match.format ? ` · ${match.format}` : ""}
          </p>
          {details && (
            <p className="mt-1 truncate text-xs text-[#4A6357]">{details}</p>
          )}
        </div>

        <div className="flex min-w-[220px] flex-col gap-1">
          {match.innings.length === 0 && (
            <p className="text-xs text-[#4A6357]">
              No innings stored for this match
            </p>
          )}

          {match.innings.map((innings) => (
            <div
              key={innings.number}
              className="flex items-baseline justify-between gap-4 text-sm"
            >
              <span className="truncate text-[#1F3A30]">
                {innings.team?.short_name ?? innings.team?.name ?? "Unknown"}
              </span>
              <span className="shrink-0 tabular-nums">
                <span className="font-semibold text-[#14261F]">
                  {innings.runs}/{innings.wickets}
                </span>
                <span className="ml-2 text-xs text-[#4A6357]">
                  ({innings.overs})
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E0D3] pt-3">
        <span className="text-xs text-[#A84A22]">{resultLabel(match)}</span>
        <span className="text-xs text-[#1B5E43]">Open match →</span>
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
    <main className="min-h-screen bg-[#F7F4EE] text-[#14261F]">
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8">
          <Link href="/" className="text-sm text-[#4A6357] hover:text-[#14261F]">
            ← Back to Dashboard
          </Link>

          <div className="mt-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#1B5E43]">
                CricIQ Analytics
              </p>
              <h1 className="font-serif mt-2 text-4xl font-bold tracking-tight md:text-5xl">
                Matches
              </h1>
              <p className="mt-3 text-[#4A6357]">
                Every match in the database, newest first. Open one for the
                full scorecard.
              </p>
            </div>

            <div className="rounded-xl border border-[#1B5E43]/25 bg-[#1B5E43]/10 px-4 py-3">
              <p className="text-xs uppercase tracking-wider text-[#1B5E43]">
                Matches found
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums">
                {loading ? "…" : total}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-[#9B2C2C]/30 bg-[#9B2C2C]/[0.07] p-4 text-sm text-[#9B2C2C]">
            {error}
          </div>
        )}

        <section className="mb-6 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#4A6357]">
            Format
            <select
              value={matchFormat}
              onChange={(event) => setMatchFormat(event.target.value)}
              className="rounded-xl border border-[#E3DCCD] bg-white px-3 py-2 text-sm normal-case tracking-normal text-[#14261F] outline-none focus:border-[#1B5E43]"
            >
              <option value="">All formats</option>
              {formats.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#4A6357]">
            Season
            <select
              value={season}
              onChange={(event) => setSeason(event.target.value)}
              className="rounded-xl border border-[#E3DCCD] bg-white px-3 py-2 text-sm normal-case tracking-normal text-[#14261F] outline-none focus:border-[#1B5E43]"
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
              className="rounded-xl border border-[#E3DCCD] px-3 py-2 text-xs text-[#4A6357] transition hover:border-[#1B5E43]/45 hover:text-[#14261F]"
            >
              Clear filters
            </button>
          )}
        </section>

        {loading ? (
          <div className="rounded-2xl border border-[#E3DCCD] bg-white p-12 text-center text-[#4A6357]">
            Loading matches...
          </div>
        ) : matches.length === 0 ? (
          <div className="rounded-2xl border border-[#E3DCCD] bg-white p-12 text-center text-[#4A6357]">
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
              <p className="text-xs text-[#4A6357]">
                Showing {matches.length} of {total}
              </p>

              {matches.length < total && (
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="rounded-xl border border-[#1B5E43]/35 bg-[#1B5E43]/10 px-4 py-2 text-sm font-medium text-[#1B5E43] transition hover:bg-[#1B5E43]/15 disabled:opacity-50"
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
