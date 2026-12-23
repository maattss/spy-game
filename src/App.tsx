import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Moon, Sun, X } from "lucide-react";
import { PACKS } from "./content";
import { COPY } from "./copy";
import { createRound, getLocationKey, getMaxSpyCount, MAX_PLAYER_COUNT, MIN_PLAYER_COUNT } from "./game";
import { loadGame, saveGame } from "./storage";
import type { GamePhase, Locale, Player, RoundState } from "./types";
import { Button } from "./components/ui/button";
import { DealSection, PointSection, ResultSection, SetupSection } from "./components/game/phase-sections";
import { QuitDialog } from "./components/game/quit-dialog";

const DEFAULT_PLAYER_COUNT = 4;
const THEME_STORAGE_KEY = "spy-theme";
const USED_LOCATIONS_STORAGE_KEY_PREFIX = "spy-used-locations-";
const DEFAULT_PACK_IDS = [PACKS[0]?.id ?? "classic"];

type Theme = "dark" | "light";

function buzz(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // Vibration is best-effort
  }
}

function newPlayer(name: string): Player {
  return { id: crypto.randomUUID(), name };
}

function buildDefaultPlayers(): Player[] {
  return Array.from({ length: DEFAULT_PLAYER_COUNT }, () => newPlayer(""));
}

function getInitialTheme(): Theme {
  if (typeof window === "undefined") {
    return "dark";
  }

  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function usedLocationsStorageKey(packIds: string[]): string {
  return USED_LOCATIONS_STORAGE_KEY_PREFIX + [...packIds].sort().join(",");
}

function loadUsedLocationKeys(packIds: string[]): string[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(usedLocationsStorageKey(packIds));
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
      return parsed as string[];
    }
  } catch {
    // Ignore malformed data
  }
  return [];
}

function saveUsedLocationKeys(packIds: string[], keys: string[]): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(usedLocationsStorageKey(packIds), JSON.stringify(keys));
  } catch {
    // Ignore quota errors
  }
}

export function App() {
  const [saved] = useState(loadGame);
  const [locale, setLocale] = useState<Locale>(saved?.locale ?? "nb");
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  const [players, setPlayers] = useState<Player[]>(() => saved?.players ?? buildDefaultPlayers());
  const [selectedPackIds, setSelectedPackIds] = useState<string[]>(saved?.selectedPackIds ?? DEFAULT_PACK_IDS);
  const [spyCount, setSpyCount] = useState(saved?.spyCount ?? 1);
  const [nextStarterPlayerIndex, setNextStarterPlayerIndex] = useState(saved?.nextStarterPlayerIndex ?? 0);
  const [usedLocationKeys, setUsedLocationKeys] = useState<string[]>(() => loadUsedLocationKeys(selectedPackIds));
  const [hasPlayed, setHasPlayed] = useState(saved?.hasPlayed ?? false);

  const [phase, setPhase] = useState<GamePhase>(saved?.phase ?? "setup");
  const [round, setRound] = useState<RoundState | null>(saved?.round ?? null);

  const [revealIndex, setRevealIndex] = useState(saved?.revealIndex ?? 0);
  const [showCard, setShowCard] = useState(false);
  const [isQuitting, setIsQuitting] = useState(false);

  const text = COPY[locale];
  const maxSpyCount = getMaxSpyCount(players.length);
  const isMidRound = phase === "deal" || phase === "point";

  const canStartGame =
    players.length >= MIN_PLAYER_COUNT && selectedPackIds.length > 0 && spyCount >= 1 && spyCount <= maxSpyCount;

  const selectedLocations = useMemo(
    () => PACKS.filter((pack) => selectedPackIds.includes(pack.id)).flatMap((pack) => pack.locations),
    [selectedPackIds],
  );

  const currentRevealPlayer = round?.players[revealIndex] ?? null;
  const currentRevealAssignment = currentRevealPlayer ? round?.assignments[currentRevealPlayer.id] : null;

  function playerPlaceholder(index: number): string {
    return locale === "nb" ? `Spiller ${index + 1}` : `Player ${index + 1}`;
  }

  function displayPlayerName(name: string, index: number): string {
    const trimmedName = name.trim();
    return trimmedName.length > 0 ? trimmedName : playerPlaceholder(index);
  }

  function toggleLocale() {
    setLocale((current) => (current === "nb" ? "en" : "nb"));
  }

  function toggleTheme() {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }

  function addPlayer() {
    if (players.length >= MAX_PLAYER_COUNT) {
      return;
    }
    setPlayers((current) => [...current, newPlayer("")]);
  }

  function removePlayer(id: string) {
    if (players.length <= MIN_PLAYER_COUNT) {
      return;
    }
    setPlayers((current) => current.filter((player) => player.id !== id));
  }

  function updatePlayerName(id: string, name: string) {
    setPlayers((current) => current.map((player) => (player.id === id ? { ...player, name } : player)));
  }

  function togglePack(packId: string) {
    const nextPackIds = selectedPackIds[0] === packId ? selectedPackIds : [packId];
    const hasPackSelectionChanged =
      nextPackIds.length !== selectedPackIds.length || nextPackIds.some((id, index) => id !== selectedPackIds[index]);

    if (hasPackSelectionChanged) {
      setUsedLocationKeys(loadUsedLocationKeys(nextPackIds));
    }
    setSelectedPackIds(nextPackIds);
  }

  function updateSpyCount(value: number) {
    if (!Number.isFinite(value)) {
      return;
    }
    const normalized = Math.max(1, Math.min(maxSpyCount, Math.trunc(value)));
    setSpyCount(normalized);
  }

  function startRound() {
    if (!canStartGame) {
      return;
    }
    const normalizedStarterPlayerIndex = players.length > 0 ? nextStarterPlayerIndex % players.length : 0;
    const usedLocationKeySet = new Set(usedLocationKeys);
    const hasUsedAllSelectedLocations =
      selectedLocations.length > 0 && selectedLocations.every((location) => usedLocationKeySet.has(getLocationKey(location)));

    const createdRound = createRound({
      players,
      selectedPackIds,
      spyCount,
      starterPlayerIndex: normalizedStarterPlayerIndex,
      excludedLocationKeys: usedLocationKeys,
    });
    const nextLocationKey = getLocationKey(createdRound.location);
    const nextUsedLocationKeys = hasUsedAllSelectedLocations
      ? [nextLocationKey]
      : [...usedLocationKeys, nextLocationKey];

    setRound(createdRound);
    setUsedLocationKeys(nextUsedLocationKeys);
    saveUsedLocationKeys(selectedPackIds, nextUsedLocationKeys);
    setHasPlayed(true);
    setPhase("deal");
    setRevealIndex(createdRound.starterPlayerIndex);
    setShowCard(false);
    setNextStarterPlayerIndex((value) => (players.length > 0 ? (value + 1) % players.length : 0));
  }

  function revealCard() {
    setShowCard(true);
    buzz(30);
  }

  function goToNextReveal() {
    if (!round) {
      return;
    }

    const nextRevealIndex = (revealIndex + 1) % round.players.length;
    if (nextRevealIndex === round.starterPlayerIndex) {
      setPhase("point");
      setShowCard(false);
      return;
    }

    setRevealIndex(nextRevealIndex);
    setShowCard(false);
  }

  function endToSetup() {
    setPhase("setup");
    setIsQuitting(false);
    setRound(null);
    setShowCard(false);
  }

  useEffect(() => {
    setSpyCount((current) => {
      const value = Number.isFinite(current) ? Math.trunc(current) : 1;
      const clamped = Math.max(1, Math.min(maxSpyCount, value));
      return clamped === current ? current : clamped;
    });
  }, [maxSpyCount]);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage is best-effort
    }
    const themeColor = theme === "dark" ? "#090f1b" : "#eef2fa";
    document.querySelector("meta[name='theme-color']")?.setAttribute("content", themeColor);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // Survive reloads: phones often discard the tab while the group is talking.
  useEffect(() => {
    saveGame({
      locale,
      players,
      selectedPackIds,
      spyCount,
      nextStarterPlayerIndex,
      hasPlayed,
      phase,
      round,
      revealIndex,
    });
  }, [locale, players, selectedPackIds, spyCount, nextStarterPlayerIndex, hasPlayed, phase, round, revealIndex]);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);

  return (
    <main className="app">
      <div className="app__inner">
        <header className="topbar">
          <div className="brand">
            <div className="brand__text">
              <h1 className="brand__title">
                spy<span className="brand__dot">.</span>
              </h1>
              {phase === "setup" && <p className="brand__tagline">{text.tagline}</p>}
            </div>
          </div>

          <div className="topbar__controls">
            {isMidRound ? (
              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={() => setIsQuitting(true)}
                aria-label={text.quit}
              >
                <X size={18} />
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={toggleLocale}
                  aria-label={`${text.languageLabel}: ${locale === "nb" ? text.english : text.norwegian}`}
                >
                  <span className="lang-code" aria-hidden="true">
                    {locale === "nb" ? "EN" : "NO"}
                  </span>
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={toggleTheme}
                  aria-label={`${text.themeLabel}: ${theme === "dark" ? text.light : text.dark}`}
                >
                  {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                </Button>
              </>
            )}
          </div>
        </header>

        {phase === "setup" && (
          <SetupSection
            text={text}
            locale={locale}
            players={players}
            selectedPackIds={selectedPackIds}
            spyCount={spyCount}
            maxSpyCount={maxSpyCount}
            showRules={!hasPlayed}
            canStartGame={canStartGame}
            minPlayerCount={MIN_PLAYER_COUNT}
            maxPlayerCount={MAX_PLAYER_COUNT}
            onUpdatePlayerName={updatePlayerName}
            onRemovePlayer={removePlayer}
            onAddPlayer={addPlayer}
            onSetSpyCount={updateSpyCount}
            onTogglePack={togglePack}
            onStartRound={startRound}
            displayPlayerName={displayPlayerName}
            playerPlaceholder={playerPlaceholder}
          />
        )}

        {phase === "deal" && round && currentRevealPlayer && currentRevealAssignment && (
          <DealSection
            text={text}
            locale={locale}
            round={round}
            revealIndex={revealIndex}
            showCard={showCard}
            revealPlayerName={displayPlayerName(currentRevealPlayer.name, revealIndex)}
            isSpy={currentRevealAssignment.isSpy}
            onShowCard={revealCard}
            onNextReveal={goToNextReveal}
          />
        )}

        {phase === "point" && round && (
          <PointSection
            text={text}
            starterName={displayPlayerName(
              round.players[round.starterPlayerIndex].name,
              round.starterPlayerIndex,
            )}
            onTick={buzz}
            onShowResult={() => setPhase("result")}
          />
        )}

        {phase === "result" && round && (
          <ResultSection
            text={text}
            locale={locale}
            round={round}
            onNewRound={startRound}
            onBackToSetup={endToSetup}
            displayPlayerName={displayPlayerName}
          />
        )}
      </div>

      {isQuitting && <QuitDialog text={text} onCancel={() => setIsQuitting(false)} onConfirm={endToSetup} />}
    </main>
  );
}
