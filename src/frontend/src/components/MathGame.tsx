import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  ChevronRight,
  Flame,
  Play,
  RotateCcw,
  Star,
  Timer,
  Trophy,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAllHighScores, useSaveHighScore } from "../hooks/useQueries";
import {
  type GameQuestion,
  LEVEL_CONFIG,
  QUESTIONS_PER_LEVEL,
  TIME_PER_QUESTION,
  generateQuestion,
} from "../utils/gameProblems";

type GameState =
  | "idle"
  | "playing"
  | "feedback"
  | "level_complete"
  | "game_over";

const LEVEL_COLORS = [
  "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
  "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/40 dark:text-fuchsia-300",
  "bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300",
  "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
];

function getStarCount(correctCount: number): number {
  if (correctCount >= QUESTIONS_PER_LEVEL) return 3;
  if (correctCount >= Math.ceil(QUESTIONS_PER_LEVEL * 0.6)) return 2;
  if (correctCount >= 1) return 1;
  return 0;
}

export function MathGame() {
  const [gameState, setGameState] = useState<GameState>("idle");
  const [currentLevel, setCurrentLevel] = useState(1);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<GameQuestion | null>(
    null,
  );
  const [userAnswer, setUserAnswer] = useState("");
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [feedbackAnim, setFeedbackAnim] = useState(false);
  const [sessionHighScores, setSessionHighScores] = useState<
    Record<number, number>
  >({});
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [isNewBest, setIsNewBest] = useState(false);
  const answerInputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { data: highScores } = useAllHighScores();
  const { mutate: saveHighScore } = useSaveHighScore();

  const backendHighScores = useCallback((): Record<number, number> => {
    if (!highScores) return {};
    const map: Record<number, number> = {};
    for (const entry of highScores) {
      map[Number(entry.level)] = Number(entry.score);
    }
    return map;
  }, [highScores]);

  const getHighScore = useCallback(
    (level: number): number => {
      const bhs = backendHighScores();
      const backend = bhs[level] ?? 0;
      const session = sessionHighScores[level] ?? 0;
      return Math.max(backend, session);
    },
    [backendHighScores, sessionHighScores],
  );

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    setTimeLeft(TIME_PER_QUESTION);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          stopTimer();
          setFeedback("wrong");
          setFeedbackAnim(true);
          setTimeout(() => setFeedbackAnim(false), 500);
          setStreak(0);
          setGameState("feedback");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }, [stopTimer]);

  const loadQuestion = useCallback((level: number) => {
    const q = generateQuestion(level);
    setCurrentQuestion(q);
    setUserAnswer("");
    setFeedback(null);
  }, []);

  const startGame = useCallback(
    (level: number) => {
      setCurrentLevel(level);
      setQuestionIndex(0);
      setScore(0);
      setCorrectCount(0);
      setStreak(0);
      setIsNewBest(false);
      setGameState("playing");
      loadQuestion(level);
      startTimer();
      setTimeout(() => answerInputRef.current?.focus(), 100);
    },
    [loadQuestion, startTimer],
  );

  useEffect(() => {
    return () => stopTimer();
  }, [stopTimer]);

  const submitAnswer = useCallback(() => {
    if (!currentQuestion || gameState !== "playing") return;
    const parsed = Number.parseFloat(userAnswer.replace(",", "."));
    if (Number.isNaN(parsed)) return;

    stopTimer();
    const tol = currentQuestion.tolerance;
    const correct =
      Math.abs(parsed - currentQuestion.answer) <= (tol > 0 ? tol : 0.001);

    if (correct) {
      const levelCfg = LEVEL_CONFIG[currentLevel - 1];
      const timeBonus = Math.floor(timeLeft * 2);
      const newStreak = streak + 1;
      const streakBonus = newStreak >= 3 ? Math.floor(newStreak * 5) : 0;
      const points =
        levelCfg.basePoints * currentLevel + timeBonus + streakBonus;
      setScore((s) => s + points);
      setCorrectCount((c) => c + 1);
      setStreak(newStreak);
      setFeedback("correct");
    } else {
      setStreak(0);
      setFeedback("wrong");
    }
    setFeedbackAnim(true);
    setTimeout(() => setFeedbackAnim(false), 500);
    setGameState("feedback");
  }, [
    currentQuestion,
    gameState,
    userAnswer,
    stopTimer,
    timeLeft,
    currentLevel,
    streak,
  ]);

  const nextQuestion = useCallback(() => {
    const nextIdx = questionIndex + 1;
    if (nextIdx >= QUESTIONS_PER_LEVEL) {
      setGameState("level_complete");
      const finalScore = score;
      const prevBest = getHighScore(currentLevel);
      const newBest = finalScore > prevBest;
      setIsNewBest(newBest);
      if (newBest) {
        setSessionHighScores((prev) => ({
          ...prev,
          [currentLevel]: finalScore,
        }));
        saveHighScore({ level: currentLevel, score: finalScore });
      }
    } else {
      setQuestionIndex(nextIdx);
      setGameState("playing");
      loadQuestion(currentLevel);
      startTimer();
      setTimeout(() => answerInputRef.current?.focus(), 100);
    }
  }, [
    questionIndex,
    score,
    currentLevel,
    loadQuestion,
    startTimer,
    saveHighScore,
    getHighScore,
  ]);

  const advanceToNextLevel = useCallback(() => {
    if (currentLevel < 10) {
      startGame(currentLevel + 1);
    } else {
      setGameState("game_over");
    }
  }, [currentLevel, startGame]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") submitAnswer();
  };

  const timerPercent = (timeLeft / TIME_PER_QUESTION) * 100;
  const timerColor =
    timeLeft > 15
      ? "bg-success"
      : timeLeft > 8
        ? "bg-amber-500"
        : "bg-destructive";

  const starCount = getStarCount(correctCount);

  return (
    <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Trophy size={16} className="text-primary" />
          <h2 className="text-sm font-semibold text-foreground">
            Math Challenge
          </h2>
          {gameState !== "idle" && (
            <Badge
              variant="secondary"
              className={cn(
                "text-xs font-semibold px-2",
                LEVEL_COLORS[(currentLevel - 1) % LEVEL_COLORS.length],
              )}
            >
              Level {currentLevel}
            </Badge>
          )}
        </div>
        {gameState !== "idle" && (
          <div className="flex items-center gap-3">
            {streak >= 2 && (
              <div className="flex items-center gap-1 text-orange-500">
                <Flame size={13} className="fill-orange-500" />
                <span className="text-xs font-bold tabular-nums">{streak}</span>
              </div>
            )}
            <div className="text-right">
              <div className="text-xs text-muted-foreground">Score</div>
              <div className="text-sm font-bold text-foreground tabular-nums">
                {score}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-muted-foreground">Best</div>
              <div className="text-sm font-bold text-primary tabular-nums">
                {getHighScore(currentLevel)}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4">
        <AnimatePresence mode="wait">
          {/* IDLE state */}
          {gameState === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              data-ocid="game.section"
            >
              <p className="text-sm text-muted-foreground mb-4">
                Choose a level to start. Beat the timer, earn points, reach
                Level 10!
              </p>
              <div
                className="grid grid-cols-5 gap-1.5 mb-4"
                data-ocid="game.list"
              >
                {LEVEL_CONFIG.map((cfg) => (
                  <button
                    type="button"
                    key={cfg.level}
                    onClick={() => setSelectedLevel(cfg.level)}
                    className={cn(
                      "rounded-lg p-2 text-center transition-all border text-xs font-medium",
                      selectedLevel === cfg.level
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground",
                    )}
                    data-ocid={`game.item.${cfg.level}`}
                  >
                    <div className="font-bold text-sm">{cfg.level}</div>
                    <div className="text-[10px] leading-tight mt-0.5 opacity-80">
                      {cfg.name}
                    </div>
                  </button>
                ))}
              </div>

              <div className="rounded-lg border border-border bg-muted/30 px-3 py-2.5 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span
                      className={cn(
                        "text-xs font-semibold px-1.5 py-0.5 rounded",
                        LEVEL_COLORS[(selectedLevel - 1) % LEVEL_COLORS.length],
                      )}
                    >
                      Level {selectedLevel}
                    </span>
                    <span className="text-xs text-muted-foreground ml-2">
                      {LEVEL_CONFIG[selectedLevel - 1].description}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Star size={11} className="text-amber-500" />
                    Best:{" "}
                    <span className="font-semibold text-foreground">
                      {getHighScore(selectedLevel)}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                className="w-full gap-2"
                onClick={() => startGame(selectedLevel)}
                data-ocid="game.primary_button"
              >
                <Play size={14} /> Start Level {selectedLevel}
              </Button>
            </motion.div>
          )}

          {/* PLAYING / FEEDBACK state */}
          {(gameState === "playing" || gameState === "feedback") &&
            currentQuestion && (
              <motion.div
                key="playing"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">
                    Question {questionIndex + 1} / {QUESTIONS_PER_LEVEL}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs">
                    <Timer
                      size={12}
                      className={
                        timeLeft <= 8
                          ? "text-destructive"
                          : "text-muted-foreground"
                      }
                    />
                    <span
                      className={cn(
                        "tabular-nums font-semibold",
                        timeLeft <= 8
                          ? "text-destructive"
                          : timeLeft <= 15
                            ? "text-amber-500"
                            : "text-foreground",
                      )}
                    >
                      {timeLeft}s
                    </span>
                  </div>
                </div>

                <div
                  className="h-1.5 bg-muted rounded-full overflow-hidden mb-4"
                  data-ocid="game.loading_state"
                >
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-1000",
                      timerColor,
                    )}
                    style={{ width: `${timerPercent}%` }}
                  />
                </div>

                <motion.div
                  key={currentQuestion.display}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={cn(
                    "rounded-xl border-2 bg-muted/20 px-4 py-5 mb-4 text-center",
                    feedback === "correct"
                      ? "border-success/60 bg-success/10"
                      : feedback === "wrong"
                        ? "border-destructive/60 bg-destructive/10"
                        : "border-border",
                    feedbackAnim && feedback === "correct" && "answer-correct",
                    feedbackAnim && feedback === "wrong" && "answer-wrong",
                  )}
                  data-ocid="game.card"
                >
                  <div className="text-3xl font-bold font-mono text-foreground mb-1">
                    {currentQuestion.display}
                  </div>
                  <div className="text-xs text-muted-foreground">= ?</div>
                  {feedback && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "mt-3 text-sm font-semibold",
                        feedback === "correct"
                          ? "text-success"
                          : "text-destructive",
                      )}
                      data-ocid={
                        feedback === "correct"
                          ? "game.success_state"
                          : "game.error_state"
                      }
                    >
                      {feedback === "correct"
                        ? `\u2713 Correct!${streak >= 3 ? ` 🔥 ${streak} streak!` : ""} +${
                            LEVEL_CONFIG[currentLevel - 1].basePoints *
                              currentLevel +
                            Math.floor(timeLeft * 2) +
                            (streak >= 3 ? Math.floor(streak * 5) : 0)
                          } pts`
                        : `\u2717 Wrong! Answer: ${currentQuestion.answer}`}
                    </motion.div>
                  )}
                </motion.div>

                {gameState === "playing" && (
                  <div className="flex gap-2">
                    <Input
                      ref={answerInputRef}
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Your answer..."
                      className="font-mono text-base"
                      autoComplete="off"
                      data-ocid="game.input"
                    />
                    <Button
                      onClick={submitAnswer}
                      className="shrink-0"
                      data-ocid="game.submit_button"
                    >
                      Submit
                    </Button>
                  </div>
                )}

                {gameState === "feedback" && (
                  <Button
                    className="w-full gap-2"
                    onClick={nextQuestion}
                    data-ocid="game.secondary_button"
                  >
                    {questionIndex + 1 >= QUESTIONS_PER_LEVEL ? (
                      <>
                        <Trophy size={14} /> See Results
                      </>
                    ) : (
                      <>
                        <ChevronRight size={14} /> Next Question
                      </>
                    )}
                  </Button>
                )}
              </motion.div>
            )}

          {/* LEVEL COMPLETE state */}
          {gameState === "level_complete" && (
            <motion.div
              key="level_complete"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="text-center"
              data-ocid="game.panel"
            >
              <div className="text-5xl mb-2">🏆</div>
              <h3 className="text-lg font-bold text-foreground mb-1">
                Level {currentLevel} Complete!
              </h3>
              <p className="text-sm text-muted-foreground mb-3">
                Score: <span className="font-bold text-primary">{score}</span>
                {isNewBest && (
                  <span className="ml-2 text-success font-semibold text-xs">
                    ★ New Best!
                  </span>
                )}
              </p>
              <div className="flex items-center justify-center gap-2 mb-1">
                {["star-1", "star-2", "star-3"].map((key, i) => (
                  <Star
                    key={key}
                    size={24}
                    className={cn(
                      i < starCount
                        ? "text-amber-500 fill-amber-500"
                        : "text-muted-foreground/30",
                    )}
                  />
                ))}
              </div>
              <p className="text-xs text-muted-foreground mb-4">
                {correctCount}/{QUESTIONS_PER_LEVEL} correct
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 gap-1.5"
                  onClick={() => startGame(currentLevel)}
                  data-ocid="game.secondary_button"
                >
                  <RotateCcw size={14} /> Replay
                </Button>
                {currentLevel < 10 ? (
                  <Button
                    className="flex-1 gap-1.5"
                    onClick={advanceToNextLevel}
                    data-ocid="game.primary_button"
                  >
                    Level {currentLevel + 1} <ChevronRight size={14} />
                  </Button>
                ) : (
                  <Button
                    className="flex-1 gap-1.5"
                    onClick={() => setGameState("game_over")}
                    data-ocid="game.primary_button"
                  >
                    <Trophy size={14} /> Final Score
                  </Button>
                )}
              </div>
            </motion.div>
          )}

          {/* GAME OVER state */}
          {gameState === "game_over" && (
            <motion.div
              key="game_over"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center"
              data-ocid="game.panel"
            >
              <div className="text-5xl mb-3">🎉</div>
              <h3 className="text-xl font-bold text-foreground mb-1">
                Game Complete!
              </h3>
              <p className="text-sm text-muted-foreground mb-5">
                You conquered all 10 levels!
              </p>
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="rounded-xl bg-primary/10 border border-primary/20 p-3">
                  <div className="text-xs text-muted-foreground mb-0.5">
                    Final Score
                  </div>
                  <div className="text-2xl font-bold text-primary">{score}</div>
                </div>
                <div className="rounded-xl bg-success/10 border border-success/20 p-3">
                  <div className="text-xs text-muted-foreground mb-0.5">
                    All-Time Best
                  </div>
                  <div className="text-2xl font-bold text-success">
                    {getHighScore(10)}
                  </div>
                </div>
              </div>
              <Button
                className="w-full gap-2"
                onClick={() => {
                  setGameState("idle");
                  setScore(0);
                }}
                data-ocid="game.primary_button"
              >
                <RotateCcw size={14} /> Play Again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
