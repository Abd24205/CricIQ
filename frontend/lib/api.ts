
const API_BASE_URL = "http://localhost:8000";

export interface DashboardStats {
  matches_analysed: number;
  players_tracked: number;
  teams_covered: number;
  deliveries_analysed: number;
}

export interface PlayerSearchResult {
  id: number;
  full_name: string;
  display_name: string | null;
  country: string | null;
  batting_style: string | null;
  bowling_style: string | null;
  playing_role: string | null;
}

export interface PlayerProfile extends PlayerSearchResult {
  profile_source: string | null;
  source_url: string | null;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/dashboard`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch CricIQ dashboard statistics");
  }

  const result = await response.json();

  return result.data;
}

export async function searchPlayers(
  query: string,
  limit = 10
): Promise<PlayerSearchResult[]> {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
  });

  const response = await fetch(
    `${API_BASE_URL}/api/v1/players/search?${params.toString()}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to search players");
  }

  return response.json();
}

export async function getPlayerProfile(
  playerId: number
): Promise<PlayerProfile> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/players/${playerId}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch player profile");
  }

  return response.json();
}

export async function getPlayerBattingStats(
  playerId: number,
  matchFormat = "T20"
): Promise<BattingStats> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/players/${playerId}/batting?match_format=${matchFormat}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch batting statistics");
  }

  return response.json();
}

export async function getPlayerBowlingStats(
  playerId: number,
  matchFormat = "T20"
): Promise<BowlingStats> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/players/${playerId}/bowling?match_format=${matchFormat}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch bowling statistics");
  }

  return response.json();
}

export async function comparePlayers(
  playerIds: number[],
  matchFormat = "T20"
): Promise<PlayerComparison[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/players/compare?match_format=${matchFormat}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(playerIds),
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to compare players");
  }

  return response.json();
}

export interface MatchupStats {
  batter_id: number;
  batter_name: string;
  bowler_id: number;
  bowler_name: string;
  match_format: string;
  deliveries: number;
  balls_faced: number;
  runs: number;
  dismissals: number;
  batting_average: number | null;
  strike_rate: number;
  fours: number;
  sixes: number;
}

export interface BattingStats {
  player_id: number;
  player_name: string;
  match_format: string;
  runs: number;
  balls_faced: number;
  dismissals: number;
  batting_average: number | null;
  strike_rate: number;
  fours: number;
  sixes: number;
  boundary_runs: number;
  boundary_percentage: number;
}

export interface BowlingStats {
  player_id: number;
  player_name: string;
  match_format: string;
  deliveries_bowled: number;
  legal_balls: number;
  overs: number;
  runs_conceded: number;
  wickets: number;
  bowling_average: number | null;
  economy_rate: number;
  bowling_strike_rate: number | null;
  fours_conceded: number;
  sixes_conceded: number;
  dot_balls: number;
  dot_ball_percentage: number;
}

export interface PlayerComparison {
  player_id: number;
  player_name: string;
  batting: BattingStats;
  bowling: BowlingStats;
}

export async function getMatchupStats(
  batterId: number,
  bowlerId: number,
  matchFormat = "T20"
): Promise<MatchupStats> {
  const params = new URLSearchParams({
    batter_id: String(batterId),
    bowler_id: String(bowlerId),
    match_format: matchFormat,
  });

  const response = await fetch(
    `${API_BASE_URL}/api/v1/matchups/?${params.toString()}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch matchup statistics");
  }

  return response.json();
}


export interface Team {
  id: number;
  name: string;
  short_name: string | null;
  team_type: string;
  country: string | null;
  matches_played: number;
}

export interface TeamOverview {
  team_id: number;
  team_name: string;
  matches_played: number;
  wins: number;
  losses: number;
  level_after_regular_innings: number;
  unknown_results: number;
  win_percentage: number;
}

export interface HeadToHead {
  team_id: number;
  team_name: string;
  opponent_id: number;
  opponent_name: string;
  matches_played: number;
  team_wins: number;
  opponent_wins: number;
  level_after_regular_innings: number;
  unknown_results: number;
}

export async function getTeams(): Promise<Team[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/teams/`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch teams");
  }

  const result = await response.json();
  return result.data;
}

export async function getTeamOverview(
  teamId: number
): Promise<TeamOverview> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/teams/${teamId}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch team overview");
  }

  const result = await response.json();
  return result.data;
}

export async function getHeadToHead(
  teamId: number,
  opponentId: number
): Promise<HeadToHead> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/teams/${teamId}/head-to-head/${opponentId}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch head-to-head statistics");
  }

  const result = await response.json();
  return result.data;
}


export interface ShotPhaseStats {
  runs: number;
  balls_faced: number;
  fours: number;
  sixes: number;
  strike_rate: number;
}

export interface ShotAnalysis {
  player_id: number;
  player_name: string;
  match_format: string;
  dataset_scope: string;
  total_runs: number;
  balls_faced: number;
  strike_rate: number;
  fours: number;
  sixes: number;
  boundary_runs: number;
  runs_distribution: Record<string, number>;
  phases: {
    powerplay: ShotPhaseStats;
    middle: ShotPhaseStats;
    death: ShotPhaseStats;
  };
  shot_coordinates_available: boolean;
  shot_direction_available: boolean;
}

export async function getPlayerShotAnalysis(
  playerId: number,
  matchFormat = "T20"
): Promise<ShotAnalysis> {
  const params = new URLSearchParams({
    match_format: matchFormat,
  });

  const response = await fetch(
    `${API_BASE_URL}/api/v1/players/${playerId}/shot-analysis?${params.toString()}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch player shot analysis");
  }

  return response.json();
}


export interface PlayerInsight {
  category: string;
  title: string;
  description: string;
  metric: string;
  value: number;
  evidence_level: string;
}

export interface PlayerInsights {
  player_id: number;
  player_name: string;
  match_format: string;
  dataset_scope: string;
  sample_size: {
    batting_balls: number;
    bowling_legal_balls: number;
  };
  minimum_sample_requirements: {
    batting_balls: number;
    bowling_legal_balls: number;
    phase_balls: number;
  };
  strengths: PlayerInsight[];
  weaknesses: PlayerInsight[];
  observations: PlayerInsight[];
}

export async function getPlayerInsights(
  playerId: number,
  matchFormat = "T20"
): Promise<PlayerInsights> {
  const params = new URLSearchParams({
    match_format: matchFormat,
  });

  const response = await fetch(
    `${API_BASE_URL}/api/v1/players/${playerId}/insights?${params.toString()}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch player insights");
  }

  return response.json();
}

export interface MatchTeam {
  id: number;
  name: string;
  short_name: string | null;
}

export interface MatchInningsSummary {
  number: number;
  team: MatchTeam | null;
  runs: number;
  wickets: number;
  legal_balls: number;
  overs: string;
  target_runs: number | null;
}

export interface MatchListItem {
  id: number;
  date: string | null;
  format: string;
  season: string | null;
  gender: string | null;
  competition: string | null;
  venue: { name: string; city: string | null } | null;
  innings: MatchInningsSummary[];
  winner: MatchTeam | null;
  outcome: string | null;
}

export interface SeasonCount {
  season: string;
  matches: number;
}

export interface MatchList {
  matches: MatchListItem[];
  total: number;
  limit: number;
  offset: number;
  formats: string[];
  seasons: string[];
  seasonCounts: SeasonCount[];
}

export interface ScorecardBatter {
  player_id: number;
  player_name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strike_rate: number;
  dismissal: string | null;
}

export interface ScorecardBowler {
  player_id: number;
  player_name: string;
  legal_balls: number;
  overs: string;
  runs_conceded: number;
  wickets: number;
  economy_rate: number;
  dot_balls: number;
}

export interface MatchInningsDetail extends MatchInningsSummary {
  is_completed: boolean;
  batting: ScorecardBatter[];
  bowling: ScorecardBowler[];
  top_batter: ScorecardBatter | null;
  top_bowler: ScorecardBowler | null;
}

export interface MatchDetail {
  id: number;
  date: string | null;
  format: string;
  season: string | null;
  gender: string | null;
  competition: string | null;
  venue: { name: string; city: string | null } | null;
  toss_winner: MatchTeam | null;
  toss_decision: string | null;
  winner: MatchTeam | null;
  outcome: string | null;
  innings: MatchInningsDetail[];
}

export interface MatchQuery {
  teamId?: number;
  matchFormat?: string;
  season?: string;
  limit?: number;
  offset?: number;
}

export async function getMatches(
  query: MatchQuery = {}
): Promise<MatchList> {
  const params = new URLSearchParams();

  if (query.teamId !== undefined) {
    params.set("team_id", String(query.teamId));
  }
  if (query.matchFormat) {
    params.set("match_format", query.matchFormat);
  }
  if (query.season) {
    params.set("season", query.season);
  }
  params.set("limit", String(query.limit ?? 20));
  params.set("offset", String(query.offset ?? 0));

  const response = await fetch(
    `${API_BASE_URL}/api/v1/matches?${params.toString()}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch matches");
  }

  const result = await response.json();

  return {
    matches: result.data,
    total: result.total,
    limit: result.limit,
    offset: result.offset,
    formats: result.formats ?? [],
    seasons: result.seasons ?? [],
    seasonCounts: result.season_counts ?? [],
  };
}

export async function getMatch(matchId: number): Promise<MatchDetail> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/matches/${matchId}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch match");
  }

  const result = await response.json();
  return result.data;
}

export interface LeadingScorer {
  player_id: number;
  player_name: string;
  runs: number;
  balls: number;
  strike_rate: number;
  innings: number;
}

export interface LeadingBowler {
  player_id: number;
  player_name: string;
  wickets: number;
  runs_conceded: number;
  legal_balls: number;
  overs: string;
  economy_rate: number;
}

export interface HighestTotal {
  match_id: number;
  team: string | null;
  opponent: string | null;
  runs: number;
  wickets: number;
  legal_balls: number;
  overs: string;
  date: string | null;
}

export interface Insights {
  leading_run_scorers: LeadingScorer[];
  leading_wicket_takers: LeadingBowler[];
  highest_team_totals: HighestTotal[];
}

export async function getInsights(limit = 3): Promise<Insights> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/insights?limit=${limit}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch insights");
  }

  const result = await response.json();
  return result.data;
}
