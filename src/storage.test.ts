import { describe, expect, it } from "vitest";
import { createRound, getMaxSpyCount } from "./game";
import { parseSavedGame, type SavedGame } from "./storage";

const players = ["a", "b", "c", "d"].map((id) => ({ id, name: id.toUpperCase() }));

function savedGame(overrides: Partial<SavedGame> = {}): SavedGame {
  return {
    locale: "en",
    players,
    selectedPackIds: ["norway"],
    spyCount: 2,
    nextStarterPlayerIndex: 1,
    hasPlayed: true,
    phase: "point",
    round: createRound({ players, selectedPackIds: ["norway"], spyCount: 2, starterPlayerIndex: 0 }),
    revealIndex: 3,
    ...overrides,
  };
}

describe("getMaxSpyCount", () => {
  it("tillater høyst halvparten som spioner", () => {
    expect([3, 4, 5, 12].map(getMaxSpyCount)).toEqual([1, 2, 2, 6]);
  });
});

describe("parseSavedGame", () => {
  it("gjenoppretter en pågående runde uendret", () => {
    const game = savedGame();
    expect(parseSavedGame(JSON.stringify(game))).toEqual(game);
  });

  it("avviser manglende eller ødelagte data", () => {
    expect(parseSavedGame(null)).toBeNull();
    expect(parseSavedGame("{oops")).toBeNull();
    expect(parseSavedGame(JSON.stringify(savedGame({ players: players.slice(0, 2) })))).toBeNull();
  });

  it("går til oppsett når runden er ugyldig, men beholder spillerne", () => {
    const parsed = parseSavedGame(JSON.stringify({ ...savedGame(), round: { players } }));
    expect(parsed).toMatchObject({ phase: "setup", round: null, revealIndex: 0, players });
  });

  it("faller tilbake ved ukjent pakke og for mange spioner", () => {
    const parsed = parseSavedGame(JSON.stringify(savedGame({ selectedPackIds: ["finnes-ikke"], spyCount: 9 })));
    expect(parsed).toMatchObject({ selectedPackIds: ["classic"], spyCount: 2 });
  });
});
