
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  getPlayerProfile,
  getPlayerBattingStats,
  getPlayerBowlingStats,
  getPlayerShotAnalysis,
  getPlayerInsights,
  type PlayerInsights,
  type PlayerProfile,
  type BattingStats,
  type BowlingStats,
  type ShotAnalysis,
} from "@/lib/api";

function StatCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string | number;
  description?: string;
}) {
  return (
    <div className="rounded-xl border border-[#E3DCCD] bg-white p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-[#4A6357]">
        {label}
      </p>
      <p className="mt-3 text-2xl font-bold text-[#14261F]">{value}</p>
      {description && (
        <p className="mt-2 text-xs text-[#4A6357]">{description}</p>
      )}
    </div>
  );
}

function formatValue(value: number | null | undefined, decimals = 2) {
  if (value === null || value === undefined) return "—";
  return value.toFixed(decimals);
}

function PhaseCard({
  name,
  stats,
}: {
  name: string;
  stats: ShotAnalysis["phases"]["powerplay"];
}) {
  return (
    <div className="rounded-xl border border-[#E3DCCD] bg-white p-5">
      <p className="text-sm font-semibold text-[#1B5E43]">{name}</p>

      <p className="mt-3 text-3xl font-bold text-[#14261F]">
        {formatValue(stats.strike_rate)}
      </p>
      <p className="text-xs text-[#4A6357]">Strike rate</p>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xl font-semibold text-[#14261F]">{stats.runs}</p>
          <p className="text-xs text-[#4A6357]">Runs</p>
        </div>
        <div>
          <p className="text-xl font-semibold text-[#14261F]">
            {stats.balls_faced}
          </p>
          <p className="text-xs text-[#4A6357]">Balls faced</p>
        </div>
        <div>
          <p className="text-xl font-semibold text-[#14261F]">{stats.fours}</p>
          <p className="text-xs text-[#4A6357]">Fours</p>
        </div>
        <div>
          <p className="text-xl font-semibold text-[#14261F]">{stats.sixes}</p>
          <p className="text-xs text-[#4A6357]">Sixes</p>
        </div>
      </div>
    </div>
  );
}

function PlayerProfileContent() {
  const params = useParams();
  const playerId = Number(params.playerId);

  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [batting, setBatting] = useState<BattingStats | null>(null);
  const [bowling, setBowling] = useState<BowlingStats | null>(null);
  const [shotAnalysis, setShotAnalysis] = useState<ShotAnalysis | null>(null);
  const [insights, setInsights] = useState<PlayerInsights | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!Number.isInteger(playerId) || playerId <= 0) {
      setError("Invalid player ID.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadPlayer() {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        getPlayerProfile(playerId),
        getPlayerBattingStats(playerId, "T20"),
        getPlayerBowlingStats(playerId, "T20"),
        getPlayerShotAnalysis(playerId, "T20"),
        getPlayerInsights(playerId, "T20"),
      ]);

      if (cancelled) return;

      const [
        profileResult,
        battingResult,
        bowlingResult,
        shotResult,
        insightsResult,
      ] = results;

      if (profileResult.status === "rejected") {
        setError("Unable to load this player's profile.");
        setLoading(false);
        return;
      }

      setProfile(profileResult.value);

      setBatting(
        battingResult.status === "fulfilled" ? battingResult.value : null
      );

      setBowling(
        bowlingResult.status === "fulfilled" ? bowlingResult.value : null
      );

      setShotAnalysis(
        shotResult.status === "fulfilled" ? shotResult.value : null
      );

      setInsights(
        insightsResult.status === "fulfilled"
        ? insightsResult.value
        : null
      );

      setLoading(false);
    }

    loadPlayer();

    return () => {
      cancelled = true;
    };
  }, [playerId]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F4EE] px-6 py-12 text-[#14261F]">
        <div className="mx-auto max-w-6xl">
          <p className="animate-pulse text-[#4A6357]">
            Loading player intelligence...
          </p>
        </div>
      </main>
    );
  }

  if (error || !profile) {
    return (
      <main className="min-h-screen bg-[#F7F4EE] px-6 py-12 text-[#14261F]">
        <div className="mx-auto max-w-6xl">
          <p className="text-[#9B2C2C]">{error || "Player not found."}</p>
          <Link
            href="/"
            className="mt-6 inline-block text-sm text-[#1B5E43] hover:text-[#17553C]"
          >
            ← Back to dashboard
          </Link>
        </div>
      </main>
    );
  }

  const displayName = profile.display_name || profile.full_name;

  const runDistribution = [
    { label: "0 runs", key: "0" },
    { label: "1 run", key: "1" },
    { label: "2 runs", key: "2" },
    { label: "3 runs", key: "3" },
    { label: "4 runs", key: "4" },
    { label: "5+ runs", key: "5_plus" },
  ];

  const distributionMaximum = shotAnalysis
    ? Math.max(
        1,
        ...runDistribution.map(
          (item) => shotAnalysis.runs_distribution[item.key] || 0
        )
      )
    : 1;

  return (
    <main className="min-h-screen bg-[#F7F4EE] px-6 py-8 text-[#14261F]">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/"
          className="text-sm text-[#4A6357] transition hover:text-[#14261F]"
        >
          ← Back to dashboard
        </Link>

        {/* Player profile */}
        <section className="mt-8 rounded-2xl border border-[#E3DCCD] bg-gradient-to-br from-[#F7F4EE] to-[#F7F4EE] p-7">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1B5E43]">
                CricIQ · Player Intelligence
              </p>

              <h1 className="font-serif mt-3 text-4xl font-bold tracking-tight">
                {displayName}
              </h1>

              <p className="mt-3 text-sm text-[#4A6357]">
                {profile.country || "Country unavailable"}
                {" · "}
                {profile.playing_role || "Role unavailable"}
              </p>
            </div>

            <div className="rounded-xl border border-[#DCD4C4] bg-[#F7F4EE]/70 px-5 py-4">
              <p className="text-xs text-[#4A6357]">PLAYER ID</p>
              <p className="mt-1 text-xl font-semibold">{profile.id}</p>
            </div>
          </div>

          <div className="mt-7 grid gap-4 border-t border-[#E3DCCD] pt-6 sm:grid-cols-3">
            <div>
              <p className="text-xs text-[#4A6357]">Batting style</p>
              <p className="mt-1 text-sm font-medium">
                {profile.batting_style || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#4A6357]">Bowling style</p>
              <p className="mt-1 text-sm font-medium">
                {profile.bowling_style || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#4A6357]">Profile source</p>
              {profile.source_url ? (
                <a
                  href={profile.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-sm font-medium text-[#1B5E43] hover:text-[#17553C]"
                >
                  {profile.profile_source || "View source"} ↗
                </a>
              ) : (
                <p className="mt-1 text-sm font-medium">
                  {profile.profile_source || "Not verified"}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Batting intelligence */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="font-serif text-xl font-semibold">Batting Intelligence</h2>
            <p className="mt-1 text-xs text-[#4A6357]">
              T20 · IPL historical dataset
            </p>
          </div>

          {batting ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Runs" value={batting.runs.toLocaleString("en-IN")} />
              <StatCard label="Batting average" value={formatValue(batting.batting_average)} />
              <StatCard label="Strike rate" value={formatValue(batting.strike_rate)} />
              <StatCard label="Balls faced" value={batting.balls_faced.toLocaleString("en-IN")} />
              <StatCard label="Fours" value={batting.fours} />
              <StatCard label="Sixes" value={batting.sixes} />
              <StatCard label="Dismissals" value={batting.dismissals} />
              <StatCard label="Boundary %" value={`${formatValue(batting.boundary_percentage)}%`} />
            </div>
          ) : (
            <p className="rounded-xl border border-[#E3DCCD] bg-white p-5 text-sm text-[#4A6357]">
              Batting statistics are not available for this player.
            </p>
          )}
        </section>

        {/* Bowling intelligence */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="font-serif text-xl font-semibold">Bowling Intelligence</h2>
            <p className="mt-1 text-xs text-[#4A6357]">
              T20 · IPL historical dataset
            </p>
          </div>

          {bowling ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Wickets" value={bowling.wickets} />
              <StatCard label="Economy rate" value={formatValue(bowling.economy_rate)} />
              <StatCard label="Bowling average" value={formatValue(bowling.bowling_average)} />
              <StatCard label="Overs" value={bowling.overs} description="Cricket overs notation" />
              <StatCard label="Runs conceded" value={bowling.runs_conceded.toLocaleString("en-IN")} />
              <StatCard label="Dot balls" value={bowling.dot_balls} />
              <StatCard label="Dot ball %" value={`${formatValue(bowling.dot_ball_percentage)}%`} />
              <StatCard label="Legal balls" value={bowling.legal_balls} />
            </div>
          ) : (
            <p className="rounded-xl border border-[#E3DCCD] bg-white p-5 text-sm text-[#4A6357]">
              Bowling statistics are not available for this player.
            </p>
          )}
        </section>


{/* Player strengths and weaknesses */}
<section className="mt-12">
  <div className="mb-5">
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1B5E43]">
      Performance Intelligence
    </p>
    <h2 className="font-serif mt-2 text-2xl font-bold">
      Strengths & Weaknesses
    </h2>
    <p className="mt-1 text-sm text-[#4A6357]">
      Statistical insights generated from the available T20 dataset.
    </p>
  </div>

  {insights ? (
    <>
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Batting sample"
          value={insights.sample_size.batting_balls.toLocaleString("en-IN")}
          description={`Minimum required: ${insights.minimum_sample_requirements.batting_balls} balls`}
        />
        <StatCard
          label="Bowling sample"
          value={insights.sample_size.bowling_legal_balls.toLocaleString("en-IN")}
          description={`Minimum required: ${insights.minimum_sample_requirements.bowling_legal_balls} legal balls`}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {[
          {
            title: "Strengths",
            items: insights.strengths,
            color: "emerald",
            empty: "No standout strengths identified yet.",
          },
          {
            title: "Weaknesses",
            items: insights.weaknesses,
            color: "rose",
            empty: "No clear weaknesses identified yet.",
          },
        ].map((group) => (
          <div
            key={group.title}
            className="rounded-2xl border border-[#E3DCCD] bg-white p-6"
          >
            <h3 className="mb-4 text-lg font-semibold text-[#14261F]">
              {group.title}
            </h3>

            {group.items.length > 0 ? (
              <div className="space-y-4">
                {group.items.map((item, index) => (
                  <div
                    key={`${item.metric}-${index}`}
                    className="rounded-xl border border-[#E3DCCD] bg-[#F7F4EE]/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-semibold text-[#14261F]">
                        {item.title}
                      </h4>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          group.color === "emerald"
                            ? "bg-[#A84A22]/10 text-[#A84A22]"
                            : "bg-rose-500/10 text-rose-400"
                        }`}
                      >
                        {group.title === "Strengths"
                          ? "Strength"
                          : "Area to improve"}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-[#4A6357]">
                      {item.description}
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#E3DCCD] pt-3">
                      <span className="text-xs text-[#4A6357]">
                        {item.metric.replaceAll("_", " ")}
                      </span>
                      <span className="text-sm font-semibold text-[#14261F]">
                        {item.value.toFixed(2)}
                        {item.metric.includes("percentage") ||
                        item.metric.includes("dot_ball_percentage")
                          ? "%"
                          : ""}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#4A6357]">{group.empty}</p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-2xl border border-[#E3DCCD] bg-white p-6">
        <h3 className="text-lg font-semibold text-[#14261F]">
          Additional Observations
        </h3>

        {insights.observations.length > 0 ? (
          <div className="mt-4 space-y-3">
            {insights.observations.map((item, index) => (
              <div
                key={`${item.metric}-${index}`}
                className="rounded-xl bg-[#F7F4EE]/70 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-medium text-[#14261F]">{item.title}</h4>
                  <span className="text-xs text-[#A84A22]">
                    {item.evidence_level.replaceAll("_", " ")}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-[#4A6357]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#4A6357]">
            No additional observations for this player.
          </p>
        )}
      </div>

      <p className="mt-4 text-xs leading-6 text-[#4A6357]">
        These insights use heuristic thresholds and the currently loaded
        Cricsheet dataset. They are statistical indicators, not definitive
        judgements of a player's ability.
      </p>
    </>
  ) : (
    <div className="rounded-xl border border-[#E3DCCD] bg-white p-5">
      <p className="text-sm text-[#4A6357]">
        Player insights are currently unavailable.
      </p>
    </div>
  )}
</section>

     
        {/* Shot analysis */}
        <section className="mt-12">
          <div className="mb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1B5E43]">
              Advanced Analytics
            </p>
            <h2 className="font-serif mt-2 text-2xl font-bold">Shot Analysis</h2>
            <p className="mt-1 text-sm text-[#4A6357]">
              Scoring patterns and performance across T20 innings phases.
            </p>
          </div>

          {shotAnalysis ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  label="Runs analysed"
                  value={shotAnalysis.total_runs.toLocaleString("en-IN")}
                />
                <StatCard
                  label="Balls faced"
                  value={shotAnalysis.balls_faced.toLocaleString("en-IN")}
                />
                <StatCard
                  label="Strike rate"
                  value={formatValue(shotAnalysis.strike_rate)}
                />
                <StatCard
                  label="Boundary runs"
                  value={shotAnalysis.boundary_runs.toLocaleString("en-IN")}
                />
              </div>

              {/* Run distribution */}
              <div className="mt-6 rounded-2xl border border-[#E3DCCD] bg-white p-6">
                <h3 className="text-lg font-semibold">Run Distribution</h3>
                <p className="mt-1 text-xs text-[#4A6357]">
                  Number of deliveries grouped by runs scored
                </p>

                <div className="mt-6 space-y-5">
                  {runDistribution.map((item) => {
                    const count =
                      shotAnalysis.runs_distribution[item.key] || 0;
                    const percentage = (count / distributionMaximum) * 100;

                    return (
                      <div key={item.key}>
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="text-[#33544A]">{item.label}</span>
                          <span className="font-semibold text-[#14261F]">
                            {count.toLocaleString("en-IN")}
                          </span>
                        </div>

                        <div className="h-2.5 overflow-hidden rounded-full bg-[#EFE9DE]">
                          <div
                            className="h-full rounded-full bg-[#1B5E43] transition-all text-[#F7F4EE]"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Innings phases */}
              <div className="mt-8">
                <h3 className="mb-4 text-lg font-semibold">
                  Performance by Innings Phase
                </h3>

                <div className="grid gap-4 md:grid-cols-3">
                  <PhaseCard
                    name="Powerplay · Overs 1–6"
                    stats={shotAnalysis.phases.powerplay}
                  />
                  <PhaseCard
                    name="Middle Overs · Overs 7–15"
                    stats={shotAnalysis.phases.middle}
                  />
                  <PhaseCard
                    name="Death Overs · Overs 16–20"
                    stats={shotAnalysis.phases.death}
                  />
                </div>
              </div>

              {/* Boundary analysis */}
              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <StatCard label="Fours" value={shotAnalysis.fours} />
                <StatCard label="Sixes" value={shotAnalysis.sixes} />
                <StatCard
                  label="Boundary contribution"
                  value={`${shotAnalysis.total_runs > 0
                    ? formatValue(
                        (shotAnalysis.boundary_runs / shotAnalysis.total_runs) * 100
                      )
                    : "0.00"}%`}
                  description="Percentage of runs scored through boundaries"
                />
              </div>

              {/* Data availability */}
              <div className="mt-6 rounded-xl border border-[#E3DCCD] bg-white p-5">
                <h3 className="font-semibold text-[#14261F]">
                  Shot Tracking Availability
                </h3>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center justify-between rounded-lg bg-[#F7F4EE] p-3">
                    <span className="text-sm text-[#4A6357]">
                      Shot coordinates
                    </span>
                    <span className="text-sm font-medium text-[#A84A22]">
                      {shotAnalysis.shot_coordinates_available
                        ? "Available"
                        : "Not available"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-[#F7F4EE] p-3">
                    <span className="text-sm text-[#4A6357]">
                      Shot direction
                    </span>
                    <span className="text-sm font-medium text-[#A84A22]">
                      {shotAnalysis.shot_direction_available
                        ? "Available"
                        : "Not available"}
                    </span>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-6 text-[#4A6357]">
                  Wagon wheels and shot-direction visualisations require
                  actual shot-location data. CricIQ will not generate
                  misleading shot maps when those coordinates are unavailable.
                </p>
              </div>

              <p className="mt-4 text-xs text-[#4A6357]">
                Dataset: {shotAnalysis.dataset_scope}
              </p>
            </>
          ) : (
            <div className="rounded-xl border border-[#E3DCCD] bg-white p-5">
              <p className="text-sm text-[#4A6357]">
                Shot analysis is currently unavailable for this player.
              </p>
            </div>
          )}
        </section>

        {/* Dataset coverage */}
        <div className="mt-10 rounded-xl border border-[#A84A22]/30/40 bg-[#A84A22]/[0.08]/20 p-5">
          <p className="text-sm font-medium text-[#A84A22]">
            Dataset coverage note
          </p>
          <p className="mt-2 text-xs leading-6 text-[#4A6357]">
            These statistics are calculated from CricIQ's currently ingested
            Cricsheet IPL ball-by-ball dataset. They represent the available
            IPL historical records, not the player's complete career across
            all formats and competitions. Profile verification and statistical
            coverage are separate.
          </p>
        </div>

      </div>
    </main>
  );
}

export default function PlayerProfilePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F7F4EE] px-6 py-12 text-[#14261F]">
          <div className="mx-auto max-w-6xl">
            <p className="animate-pulse text-[#4A6357]">
              Loading player intelligence...
            </p>
          </div>
        </main>
      }
    >
      <PlayerProfileContent />
    </Suspense>
  );
}
