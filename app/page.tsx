'use client';

import { useState, useEffect } from 'react';
import { GuestEntry } from '@/components/guest-entry';
import { GameBoard } from '@/components/game-board';
import { HighscoreList } from '@/components/highscore-list';
import { Confetti } from '@/components/confetti';

export type GameState = 'entry' | 'playing' | 'gameover';

export interface HighscoreEntry {
  name: string;
  score: number;
}

export default function Home() {
  const [gameState, setGameState] = useState<GameState>('entry');
  const [playerName, setPlayerName] = useState('');
  const [score, setScore] = useState(0);
  const [highscores, setHighscores] = useState<HighscoreEntry[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('sumysumy-highscores');
    if (saved) {
      setHighscores(JSON.parse(saved));
    }
  }, []);

  const handleStartGame = (name: string) => {
    setPlayerName(name);
    setScore(0);
    setGameState('playing');
  };

  const handleScoreUpdate = (points: number) => {
    setScore((prev) => prev + points);
    if (points > 0) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 1500);
    }
  };

  const handleGameOver = (finalScore: number) => {
    const newEntry: HighscoreEntry = { name: playerName, score: finalScore };
    const updated = [...highscores, newEntry].sort((a, b) => b.score - a.score).slice(0, 3);
    setHighscores(updated);
    localStorage.setItem('sumysumy-highscores', JSON.stringify(updated));
    setGameState('entry');
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden">
      {/* Background grid pattern */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `linear-gradient(oklch(0.5 0.1 195) 1px, transparent 1px),
                           linear-gradient(90deg, oklch(0.5 0.1 195) 1px, transparent 1px)`,
          backgroundSize: '30px 30px',
        }}
      />

      {showConfetti && <Confetti />}

      <div className="relative z-10 w-full max-w-xl">
        {gameState === 'entry' && (
          <>
            <GuestEntry onStart={handleStartGame} />
            {highscores.length > 0 && (
              <div className="mt-6">
                <HighscoreList highscores={highscores} />
              </div>
            )}
          </>
        )}

        {gameState === 'playing' && (
          <GameBoard
            playerName={playerName}
            onScoreUpdate={handleScoreUpdate}
            onGameOver={handleGameOver}
            currentScore={score}
          />
        )}
      </div>
    </main>
  );
}
