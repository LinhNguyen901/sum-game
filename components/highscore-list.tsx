'use client';

import type { HighscoreEntry } from '@/app/page';

interface HighscoreListProps {
  highscores: HighscoreEntry[];
  currentPlayer?: string;
}

export function HighscoreList({ highscores, currentPlayer }: HighscoreListProps) {
  if (highscores.length === 0) return null;

  return (
    <div className="bg-card rounded-2xl p-4 sm:p-6 border border-border animate-slide-up">
      <h3 className="text-lg font-bold text-accent mb-4 text-center">Điểm Cao</h3>
      <div className="space-y-2">
        {highscores.map((entry, index) => (
          <div
            key={`${entry.name}-${index}`}
            className={`flex justify-between items-center p-3 rounded-xl transition-all ${
              entry.name === currentPlayer ? 'bg-accent/20 border border-accent/40' : 'bg-secondary'
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-black ${
                  index === 0
                    ? 'bg-primary text-primary-foreground'
                    : index === 1
                    ? 'bg-muted-foreground/60 text-foreground'
                    : index === 2
                    ? 'bg-orange-500/60 text-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {index + 1}
              </span>
              <span className="font-semibold">{entry.name}</span>
            </div>
            <span className="font-black text-primary text-lg">{entry.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
