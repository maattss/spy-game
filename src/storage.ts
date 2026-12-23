import { PACKS } from "./content";
import { getMaxSpyCount, MAX_PLAYER_COUNT, MIN_PLAYER_COUNT } from "./game";
import type { GamePhase, Locale, Player, RoundState } from "./types";

const GAME_STORAGE_KEY = "spy-game";

export interface SavedGame {
  locale: Locale;
  players: Player[];
  selectedPackIds: string[];
  spyCount: number;
  nextStarterPlayerIndex: number;
  hasPlayed: boolean;
  phase: GamePhase;
  round: RoundState | null;
  revealIndex: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPlayer(value: unknown): value is Player {
  return isRecord(value) && typeof value.id === "string" && typeof value.name === "string";
}

function isPlayerList(value: unknown): value is Player[] {
  return (
    Array.isArray(value) &&
    value.length >= MIN_PLAYER_COUNT &&
    value.length <= MAX_PLAYER_COUNT &&
    value.every(isPlayer) &&
    new Set(value.map((player) => player.id)).size === value.length
  );
}

function isIndex(value: unknown, length: number): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) < length;
}

function isRound(value: unknown): value is RoundState {
  if (!isRecord(value) || !isPlayerList(value.players)) {
    return false;
  }
  const { players, location, assignments, spyIds, starterPlayerIndex } = value;
  return (
    isRecord(location) &&
    isRecord(location.name) &&
    typeof location.name.nb === "string" &&
    typeof location.name.en === "string" &&
    Array.isArray(spyIds) &&
    spyIds.length > 0 &&
    isRecord(assignments) &&
    players.every((player) => {
      const assignment = assignments[player.id];
      return isRecord(assignment) && typeof assignment.isSpy === "boolean";
    }) &&
    isIndex(starterPlayerIndex, players.length)
  );
}

/** Validates saved data piece by piece; returns null if the players can't be recovered. */
export function parseSavedGame(raw: string | null): SavedGame | null {
  if (!raw) {
    return null;
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(data) || !isPlayerList(data.players)) {
    return null;
  }

  const { players } = data;
  const pack = Array.isArray(data.selectedPackIds)
    ? PACKS.find((candidate) => candidate.id === (data.selectedPackIds as unknown[])[0])
    : undefined;
  const spyCount = Number.isInteger(data.spyCount) ? (data.spyCount as number) : 1;
  const round = isRound(data.round) ? data.round : null;
  const phase = data.phase === "deal" || data.phase === "point" || data.phase === "result" ? data.phase : "setup";
  const canResume = round !== null && phase !== "setup" && isIndex(data.revealIndex, round.players.length);

  return {
    locale: data.locale === "en" ? "en" : "nb",
    players,
    selectedPackIds: [(pack ?? PACKS[0]).id],
    spyCount: Math.max(1, Math.min(getMaxSpyCount(players.length), spyCount)),
    nextStarterPlayerIndex: isIndex(data.nextStarterPlayerIndex, players.length) ? data.nextStarterPlayerIndex : 0,
    hasPlayed: data.hasPlayed === true,
    phase: canResume ? phase : "setup",
    round: canResume ? round : null,
    revealIndex: canResume ? (data.revealIndex as number) : 0,
  };
}

export function loadGame(): SavedGame | null {
  try {
    return parseSavedGame(window.localStorage.getItem(GAME_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveGame(game: SavedGame): void {
  try {
    window.localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify(game));
  } catch {
    // Storage is best-effort (private mode, quota)
  }
}
