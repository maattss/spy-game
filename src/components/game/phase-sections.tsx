import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, ChevronDown, MapPin, MessagesSquare, Plus, RotateCcw, Users, VenetianMask, X } from "lucide-react";
import { PACKS } from "../../content";
import type { AppText } from "../../copy";
import type { Locale, Player, RoundState } from "../../types";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { SpyMark } from "./spy-mark";

type DisplayNameFn = (name: string, index: number) => string;
type PlaceholderFn = (index: number) => string;

const relativeStep = (currentIndex: number, starterIndex: number, totalPlayers: number) =>
  ((currentIndex - starterIndex + totalPlayers) % totalPlayers) + 1;

/** Lets the display styles shrink so the longest word fits on one line. */
const fitLongestWord = (value: string) =>
  ({ "--longest-word": Math.max(...value.split(/\s+/).map((word) => word.length)) }) as React.CSSProperties;

function CardHead({ icon, title, hint }: { icon: React.ReactNode; title: string; hint?: string }) {
  return (
    <CardHeader>
      <span className="card-icon" aria-hidden="true">
        {icon}
      </span>
      <div className="card-headings">
        <CardTitle>{title}</CardTitle>
        {hint && <CardDescription>{hint}</CardDescription>}
      </div>
    </CardHeader>
  );
}

type SetupSectionProps = {
  text: AppText;
  locale: Locale;
  players: Player[];
  selectedPackIds: string[];
  spyCount: number;
  maxSpyCount: number;
  showRules: boolean;
  canStartGame: boolean;
  minPlayerCount: number;
  maxPlayerCount: number;
  onUpdatePlayerName: (id: string, name: string) => void;
  onRemovePlayer: (id: string) => void;
  onAddPlayer: () => void;
  onSetSpyCount: (value: number) => void;
  onTogglePack: (id: string) => void;
  onStartRound: () => void;
  displayPlayerName: DisplayNameFn;
  playerPlaceholder: PlaceholderFn;
};

export function SetupSection({
  text,
  locale,
  players,
  selectedPackIds,
  spyCount,
  maxSpyCount,
  showRules,
  canStartGame,
  minPlayerCount,
  maxPlayerCount,
  onUpdatePlayerName,
  onRemovePlayer,
  onAddPlayer,
  onSetSpyCount,
  onTogglePack,
  onStartRound,
  displayPlayerName,
  playerPlaceholder,
}: SetupSectionProps) {
  const rosterRef = useRef<HTMLDivElement>(null);
  const previousPlayerCount = useRef(players.length);
  const selectedPack = PACKS.find((pack) => selectedPackIds.includes(pack.id));
  const packHint = selectedPack
    ? `${selectedPack.locations
        .slice(0, 3)
        .map((location) => location.name[locale])
        .join(", ")} ${text.andMore}`
    : undefined;
  const spyOptions = Array.from({ length: maxSpyCount }, (_, index) => index + 1);

  function focusName(index: number) {
    const input = rosterRef.current?.querySelectorAll("input")[index];
    input?.focus();
    return input !== undefined;
  }

  useEffect(() => {
    if (players.length > previousPlayerCount.current) {
      focusName(players.length - 1);
    }
    previousPlayerCount.current = players.length;
  }, [players.length]);

  return (
    <div className="phase phase--setup">
      <details className="ui-card rules-card" open={showRules}>
        <summary className="rules-card__summary">
          <span className="card-icon" aria-hidden="true">
            <BookOpen size={17} />
          </span>
          <h2 className="ui-card__title">{text.howToPlay}</h2>
          <ChevronDown className="rules-card__chevron" size={18} aria-hidden="true" />
        </summary>
        <CardContent>
          <ol className="rules">
            <li>{text.ruleDeal}</li>
            <li>{text.ruleSecret}</li>
            <li>{text.ruleTalk}</li>
            <li>{text.rulePoint}</li>
          </ol>
        </CardContent>
      </details>

      <Card className="players-card">
        <CardHead icon={<Users size={17} />} title={text.players} hint={text.playerCountHint} />
        <CardContent>
          <div className="roster" ref={rosterRef}>
            {players.map((player, index) => (
              <div className="roster__row" key={player.id}>
                <span className="roster__index" aria-hidden="true">
                  {index + 1}
                </span>
                <Input
                  aria-label={`${text.nameFor} ${displayPlayerName(player.name, index)}`}
                  value={player.name}
                  placeholder={playerPlaceholder(index)}
                  autoComplete="off"
                  autoCapitalize="words"
                  spellCheck={false}
                  maxLength={20}
                  enterKeyHint={index < players.length - 1 ? "next" : "done"}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.nativeEvent.isComposing && !focusName(index + 1)) {
                      event.currentTarget.blur();
                    }
                  }}
                  onChange={(event) => onUpdatePlayerName(player.id, event.target.value)}
                />
                <Button
                  type="button"
                  size="icon"
                  variant="quiet"
                  className="roster__remove"
                  disabled={players.length <= minPlayerCount}
                  aria-label={`${text.remove} ${displayPlayerName(player.name, index)}`}
                  onClick={() => onRemovePlayer(player.id)}
                >
                  <X size={15} />
                </Button>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="full"
            disabled={players.length >= maxPlayerCount}
            onClick={onAddPlayer}
          >
            <Plus size={16} />
            {text.addPlayer}
          </Button>
        </CardContent>
      </Card>

      <Card className="spies-card">
        <CardHead icon={<VenetianMask size={17} />} title={text.spiesCount} hint={text.spyCountHint} />
        <CardContent>
          <div className="segmented" role="group" aria-label={text.spiesCount}>
            {spyOptions.map((option) => (
              <button
                key={option}
                type="button"
                className={`segmented__option ${option === spyCount ? "is-active" : ""}`}
                aria-pressed={option === spyCount}
                aria-label={`${text.spyCountOption} ${option}`}
                onClick={() => onSetSpyCount(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="packs-card">
        <CardHead icon={<MapPin size={17} />} title={text.locationPacks} hint={packHint} />
        <CardContent>
          <div className="packs">
            {PACKS.map((pack) => {
              const isSelected = selectedPackIds.includes(pack.id);
              return (
                <button
                  key={pack.id}
                  type="button"
                  className={`pack ${isSelected ? "is-active" : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => onTogglePack(pack.id)}
                >
                  {pack.name[locale]}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="action-bar">
        <Button type="button" size="full" disabled={!canStartGame} onClick={onStartRound}>
          {text.startRound}
          <ArrowRight size={17} />
        </Button>
      </div>
    </div>
  );
}

type DealSectionProps = {
  text: AppText;
  locale: Locale;
  round: RoundState;
  revealIndex: number;
  showCard: boolean;
  revealPlayerName: string;
  isSpy: boolean;
  onShowCard: () => void;
  onNextReveal: () => void;
};

export function DealSection({
  text,
  locale,
  round,
  revealIndex,
  showCard,
  revealPlayerName,
  isSpy,
  onShowCard,
  onNextReveal,
}: DealSectionProps) {
  const totalPlayers = round.players.length;
  const step = relativeStep(revealIndex, round.starterPlayerIndex, totalPlayers);

  return (
    <div className="phase phase--deal">
      <div className="progress" role="img" aria-label={text.playerStep(step, totalPlayers)}>
        {Array.from({ length: totalPlayers }, (_, index) => (
          <span
            key={index}
            className={`progress__dot ${index + 1 < step ? "is-done" : ""} ${index + 1 === step ? "is-current" : ""}`}
          />
        ))}
      </div>

      <div className="deal__meta">
        <p className="kicker">{showCard ? text.cardFor : text.passPhoneTo}</p>
        <h2 className="deal__name" style={fitLongestWord(revealPlayerName)}>
          {revealPlayerName}
        </h2>
      </div>

      <div className={`flip ${showCard ? "is-flipped" : ""}`}>
        <div className="flip__inner">
          <button
            type="button"
            className="flip__face flip__face--front"
            onClick={onShowCard}
            tabIndex={showCard ? -1 : 0}
            aria-hidden={showCard}
          >
            <span className="flip__mark">
              <SpyMark size={104} />
            </span>
            <span className="flip__cta">{text.tapToReveal}</span>
            <span className="flip__note">{text.keepItHidden}</span>
          </button>

          {/* Rendered only while revealed: the back face stays visible during the flip-back,
              so keeping it filled would leak the next player's role to the current holder. */}
          <div
            className={`flip__face flip__face--back ${showCard ? (isSpy ? "is-spy" : "is-agent") : ""}`}
            aria-hidden={!showCard}
          >
            {showCard && (
              <>
                <span className="role__icon" aria-hidden="true">
                  {isSpy ? <VenetianMask size={34} /> : <MapPin size={34} />}
                </span>
                <p className="role">{isSpy ? text.youAreSpy : text.youAreAgent}</p>
                {isSpy ? (
                  <>
                    <p className="role__note">{text.spyInstruction}</p>
                    {round.spyIds.length > 1 && <p className="role__label">{text.spyCompany(round.spyIds.length)}</p>}
                  </>
                ) : (
                  <>
                    <p className="role__label">{text.location}</p>
                    <p className="role__location" style={fitLongestWord(round.location.name[locale])}>{round.location.name[locale]}</p>
                    <p className="role__note">{text.agentInstruction}</p>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <div className="action-bar">
        <Button type="button" size="full" disabled={!showCard} onClick={onNextReveal}>
          {step === totalPlayers ? text.hideAndTalk : text.hideAndPass}
          <ArrowRight size={17} />
        </Button>
      </div>
    </div>
  );
}

type PointSectionProps = {
  text: AppText;
  starterName: string;
  onTick: (pattern: number | number[]) => void;
  onShowResult: () => void;
};

const COUNTDOWN_START = 3;
const COUNTDOWN_STEP_MS = 900;
const DOUBLE_TAP_GUARD_MS = 500;

/** Each step's button replaces the last one in the same spot, so ignore taps right after `step` changes. */
function useDoubleTapGuard(step: unknown) {
  const changedAt = useRef(0);

  useEffect(() => {
    changedAt.current = performance.now();
  }, [step]);

  return (action: () => void) => {
    if (performance.now() - changedAt.current > DOUBLE_TAP_GUARD_MS) {
      action();
    }
  };
}

export function PointSection({ text, starterName, onTick, onShowResult }: PointSectionProps) {
  // null = still talking, 3..1 = counting, 0 = point now
  const [count, setCount] = useState<number | null>(null);
  const guarded = useDoubleTapGuard(count);

  useEffect(() => {
    if (count === null) {
      return;
    }
    onTick(count === 0 ? [80, 60, 160] : 40);
    if (count === 0) {
      return;
    }
    const timeout = window.setTimeout(() => setCount(count - 1), COUNTDOWN_STEP_MS);
    return () => window.clearTimeout(timeout);
  }, [count, onTick]);

  return (
    <div className="phase phase--point">
      <div className="point">
        {count === null ? (
          <>
            <span className="point__icon" aria-hidden="true">
              <MessagesSquare size={34} />
            </span>
            <p className="kicker">{text.talkKicker}</p>
            <h2 className="point__title" style={fitLongestWord(starterName)}>
              {text.talkTitle(starterName)}
            </h2>
            <p className="point__instruction">{text.talkInstruction}</p>
          </>
        ) : (
          <p className="countdown" key={count} aria-live="assertive">
            {count === 0 ? text.pointNow : count}
          </p>
        )}
      </div>

      <div className="action-bar">
        {count === null && (
          <Button type="button" size="full" onClick={() => guarded(() => setCount(COUNTDOWN_START))}>
            {text.startCountdown}
          </Button>
        )}
        {count !== null && count > 0 && (
          <Button type="button" variant="secondary" size="full" onClick={() => setCount(null)}>
            {text.cancel}
          </Button>
        )}
        {count === 0 && (
          <Button type="button" size="full" onClick={() => guarded(onShowResult)}>
            {text.showResult}
          </Button>
        )}
      </div>
    </div>
  );
}

type ResultSectionProps = {
  text: AppText;
  locale: Locale;
  round: RoundState;
  onNewRound: () => void;
  onBackToSetup: () => void;
  displayPlayerName: DisplayNameFn;
};

export function ResultSection({ text, locale, round, onNewRound, onBackToSetup, displayPlayerName }: ResultSectionProps) {
  // The spy is revealed first so they can guess before the location is shown.
  const [showLocation, setShowLocation] = useState(false);
  const guarded = useDoubleTapGuard(showLocation);

  const spyNames = round.players.flatMap((player, index) =>
    round.assignments[player.id]?.isSpy ? [displayPlayerName(player.name, index)] : [],
  );
  const hasOneSpy = spyNames.length === 1;
  const joinedSpyNames = hasOneSpy
    ? spyNames[0]
    : `${spyNames.slice(0, -1).join(", ")} ${text.and} ${spyNames[spyNames.length - 1]}`;

  return (
    <div className="phase phase--result">
      <div className="reveal reveal--spy">
        <span className="role__icon" aria-hidden="true">
          <VenetianMask size={34} />
        </span>
        <p className="reveal__label">{hasOneSpy ? text.spyWas : text.spiesWere}</p>
        <h2
          className={`reveal__value ${spyNames.length > 2 ? "is-long" : ""}`}
          style={fitLongestWord(joinedSpyNames)}
        >
          {joinedSpyNames}
        </h2>
      </div>

      <div className={`reveal reveal--location ${showLocation ? "is-shown" : ""}`} aria-live="polite">
        <p className="reveal__label">{text.location}</p>
        {showLocation ? (
          <p className="reveal__value" style={fitLongestWord(round.location.name[locale])}>
            {round.location.name[locale]}
          </p>
        ) : (
          <>
            <p className="reveal__value reveal__value--hidden" aria-label={text.locationHidden}>
              ? ? ?
            </p>
            <p className="reveal__note">{hasOneSpy ? text.lastGuess : text.lastGuessMany}</p>
          </>
        )}
      </div>

      {showLocation ? (
        <div className="action-bar action-bar--split" key="next">
          <Button type="button" size="full" onClick={onNewRound}>
            <RotateCcw size={16} />
            {text.newRound}
          </Button>
          <Button type="button" variant="ghost" size="full" onClick={() => guarded(onBackToSetup)}>
            {text.toSetup}
          </Button>
        </div>
      ) : (
        <div className="action-bar" key="reveal">
          <Button type="button" size="full" onClick={() => guarded(() => setShowLocation(true))}>
            {text.showLocation}
          </Button>
        </div>
      )}
    </div>
  );
}
