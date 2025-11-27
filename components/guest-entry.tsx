'use client';

import type React from 'react';
import { useState } from 'react';

interface GuestEntryProps {
  onStart: (name: string) => void;
}

export function GuestEntry({ onStart }: GuestEntryProps) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onStart(name.trim());
    }
  };

  return (
    <div className="bg-card rounded-2xl p-6 border border-border animate-slide-up">
      {/* <h1 className="text-2xl sm:text-3xl font-black text-center mb-6 game-title">🦩🦩</h1> */}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nhập tên của bạn"
          className="w-full bg-input border border-border rounded-xl px-4 py-4 text-foreground text-lg placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
          maxLength={20}
          autoFocus
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold text-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] hover:brightness-110 active:scale-95 active:brightness-90"
        >
          Chơi
        </button>
      </form>
    </div>
  );
}
