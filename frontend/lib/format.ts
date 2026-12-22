import type { MatchInningsSummary, MatchTeam } from "@/lib/api";

export type MatchResultShape = {
  winner: MatchTeam | null;
  innings: MatchInningsSummary[];
};

export function formatDate(value: string | null) {
  if (!value) return "Date unknown";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function resultLabel(match: MatchResultShape) {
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

export function teamName(innings: { team: MatchTeam | null }) {
  return innings.team?.short_name ?? innings.team?.name ?? "Unknown";
}
