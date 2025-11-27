'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Delete, CornerDownLeft } from 'lucide-react';

interface GameBoardProps {
  playerName: string;
  currentScore: number;
  onScoreUpdate: (points: number) => void;
  onGameOver: (finalScore: number) => void;
}

interface Round {
  baseNumber: number;
  answer: number;
  target: 10 | 100 | 1000;
}

const TARGETS: (10 | 100 | 1000)[] = [10, 100, 1000];
const INITIAL_TIME = 15;
const MAX_TIME = 20;
const TIME_BONUS_FAST = 3;
const TIME_BONUS_MEDIUM = 1.5;
const TOTAL_ROUNDS = 100;

function generateRound(): Round {
  const target = TARGETS[Math.floor(Math.random() * TARGETS.length)];
  const answer = Math.floor(Math.random() * (target - 1)) + 1;
  const baseNumber = target - answer;
  return { baseNumber, answer, target };
}

function playSound(type: 'correct' | 'wrong') {
  try {
    const audioContext = new (window.AudioContext ||
      (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    if (type === 'correct') {
      oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2);
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.4);
    } else {
      oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(150, audioContext.currentTime + 0.15);
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.3);
    }
  } catch {
    // Audio not available
  }
}

export function GameBoard({ playerName, currentScore, onScoreUpdate, onGameOver }: GameBoardProps) {
  const [round, setRound] = useState<Round>(generateRound);
  const [userAnswer, setUserAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [roundNumber, setRoundNumber] = useState(1);
  const [scoreToAdd, setScoreToAdd] = useState<number | null>(null);
  const [showCryingCat, setShowCryingCat] = useState(false);
  const [bounceBase, setBounceBase] = useState(true);
  const roundStartTime = useRef(Date.now());
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const scoreRef = useRef(currentScore);

  useEffect(() => {
    scoreRef.current = currentScore;
  }, [currentScore]);

  const endGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    playSound('wrong');
    setShowCryingCat(true);
    setTimeout(() => {
      onGameOver(scoreRef.current);
    }, 2000);
  }, [onGameOver]);

  const nextRound = useCallback(() => {
    if (roundNumber >= TOTAL_ROUNDS) {
      onGameOver(scoreRef.current);
      return;
    }
    setRound(generateRound());
    setUserAnswer('');
    setFeedback(null);
    setScoreToAdd(null);
    setRoundNumber((prev) => prev + 1);
    setBounceBase(true);
    setTimeout(() => setBounceBase(false), 600);
    roundStartTime.current = Date.now();
  }, [roundNumber, onGameOver]);

  const checkAnswer = useCallback(() => {
    const parsed = Number.parseInt(userAnswer, 10);
    const isCorrect = !isNaN(parsed) && parsed === round.answer;

    if (isCorrect) {
      playSound('correct');
      setFeedback('correct');

      const timeTaken = (Date.now() - roundStartTime.current) / 1000;
      let timeBonus = 0;
      if (timeTaken < 3) {
        timeBonus = TIME_BONUS_FAST;
      } else if (timeTaken < 6) {
        timeBonus = TIME_BONUS_MEDIUM;
      }

      setTimeLeft((prev) => Math.min(prev + timeBonus, MAX_TIME));

      const points = Math.round(timeLeft * 10);
      setScoreToAdd(points);
      onScoreUpdate(points);

      setTimeout(nextRound, 800);
    } else {
      setFeedback('wrong');
      setTimeout(endGame, 1000);
    }
  }, [userAnswer, round.answer, timeLeft, onScoreUpdate, nextRound, endGame]);

  useEffect(() => {
    if (feedback !== null) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setFeedback('wrong');
          setTimeout(endGame, 1000);
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [feedback, endGame]);

  useEffect(() => {
    setBounceBase(true);
    const timer = setTimeout(() => setBounceBase(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleNumpadPress = (num: string) => {
    if (feedback !== null) return;
    if (userAnswer.length < 4) {
      setUserAnswer((prev) => prev + num);
    }
  };

  const handleDelete = () => {
    if (feedback !== null) return;
    setUserAnswer((prev) => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    if (feedback !== null || !userAnswer) return;
    checkAnswer();
  };

  const progressPercent = (timeLeft / MAX_TIME) * 100;

  if (showCryingCat) {
    return (
      <div className="fixed inset-0 bg-background/90 flex flex-col items-center justify-center z-50 animate-fade-in">
        <img
          src="/images/image.png"
          alt="Crying cat"
          className="w-48 h-48 sm:w-64 sm:h-64 object-contain animate-bounce-cat"
        />
        <p className="text-2xl sm:text-3xl font-bold text-destructive mt-4 animate-pulse">:)))</p>
        <p className="text-lg text-muted-foreground mt-2">Điểm: {currentScore}</p>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-4 sm:gap-6 ${feedback === 'wrong' ? 'animate-shake' : ''}`}>
      {/* Header: Round, Score, Timer */}
      <div className="flex items-center justify-between gap-2">
        <div className="bg-accent/20 border border-accent rounded-lg px-3 py-1.5 text-accent font-bold text-sm">
          CÂU {roundNumber}/{TOTAL_ROUNDS}
        </div>

        <div
          className={`text-3xl sm:text-4xl font-black text-foreground ${
            scoreToAdd ? 'animate-score-pop' : ''
          }`}
        >
          {currentScore}
        </div>

        <div className="border border-border rounded-lg px-3 py-1.5 font-mono font-bold text-sm min-w-[60px] text-center">
          {timeLeft.toFixed(1)}s
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2.5 bg-secondary rounded-full overflow-hidden">
        <div
          className={`h-full bg-accent transition-all duration-100 ${
            timeLeft > 5 ? 'animate-progress-glow' : ''
          }`}
          style={{
            width: `${progressPercent}%`,
            backgroundColor:
              timeLeft <= 3
                ? 'oklch(0.55 0.2 25)'
                : timeLeft <= 5
                ? 'oklch(0.8 0.18 85)'
                : undefined,
          }}
        />
      </div>

      {/* Game card */}
      <div
        className={`bg-card rounded-2xl p-4 sm:p-6 border border-border ${
          feedback === 'correct' ? 'animate-pulse-success' : ''
        } ${feedback === 'wrong' ? 'animate-wrong-flash' : ''}`}
      >
        <p className="text-muted-foreground text-center text-sm sm:text-base font-semibold mb-4 sm:mb-6 tracking-wide">
          CỘNG THÊM BAO NHIÊU?
        </p>

        <div className="flex items-center justify-center gap-2 sm:gap-4 mb-6 sm:mb-8">
          <span
            className={`text-4xl sm:text-6xl stylized-number text-foreground ${
              bounceBase ? 'animate-base-bounce' : ''
            }`}
          >
            {round.baseNumber}
          </span>
          <span className="text-3xl sm:text-5xl font-bold text-muted-foreground">+</span>
          <div className="min-w-[90px] sm:min-w-[80px] text-center">
            {userAnswer ? (
              <span
                className={`text-4xl sm:text-6xl font-black question-mark ${
                  feedback === 'correct'
                    ? 'text-success'
                    : feedback === 'wrong'
                    ? 'text-destructive'
                    : ''
                }`}
              >
                {userAnswer}
              </span>
            ) : (
              <span className="text-4xl sm:text-6xl font-black question-mark animate-glow-pulse">
                ?
              </span>
            )}
          </div>
          <span className="text-3xl sm:text-5xl font-bold text-muted-foreground">=</span>
          <span className="text-4xl sm:text-6xl stylized-number target-number">{round.target}</span>
        </div>

        {scoreToAdd && (
          <div className="text-center mb-4 text-success font-bold text-xl animate-bounce-in">
            +{scoreToAdd} điểm!
          </div>
        )}

        {feedback === 'wrong' && (
          <div className="text-center mb-4 text-destructive font-bold text-xl animate-bounce-in">
            Đáp án là {round.answer}
          </div>
        )}
      </div>

      {/* Numpad */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            onClick={() => handleNumpadPress(String(num))}
            disabled={feedback !== null}
            className="numpad-btn h-14 sm:h-16 disabled:opacity-50"
          >
            {num}
          </button>
        ))}

        <button
          onClick={handleDelete}
          disabled={feedback !== null}
          className="numpad-btn numpad-delete h-14 sm:h-16 disabled:opacity-50"
        >
          <Delete className="w-6 h-6" />
        </button>

        <button
          onClick={() => handleNumpadPress('0')}
          disabled={feedback !== null}
          className="numpad-btn h-14 sm:h-16 disabled:opacity-50"
        >
          0
        </button>

        <button
          onClick={handleSubmit}
          disabled={feedback !== null || !userAnswer}
          className="numpad-btn numpad-enter h-14 sm:h-16 disabled:opacity-50"
        >
          <CornerDownLeft className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
