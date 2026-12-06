'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  RotateCcw,
  Trophy,
  SlidersHorizontal,
} from 'lucide-react';

type Difficulty = '4x4' | '4x5' | '6x4';
type DeckTheme = 'space' | 'dev' | 'animals';

const DECKS: Record<DeckTheme, string[]> = {
  space: ['🚀', '🛸', '👾', '🤖', '⭐', '🌙', '☄️', '🪐', '🔭', '🌌', '🛰️', '🌞'],
  dev: ['💻', '⚡', '🔐', '🧠', '🛠️', '📦', '🐛', '🔥', '🌐', '⚙️', '📡', '💾'],
  animals: ['🦁', '🐼', '🦊', '🦉', '🐙', '🐬', '🦋', '🐢', '🦅', '🦄', '🐝', '🦈'],
};

interface CardItem {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export default function MemoryMatchPage() {
  const [difficulty, setDifficulty] = useState<Difficulty>('4x4');
  const [theme, setTheme] = useState<DeckTheme>('space');
  const [cards, setCards] = useState<CardItem[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [turns, setTurns] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [bestTurns, setBestTurns] = useState<number | null>(null);
  const [isGameOver, setIsGameOver] = useState(false);

  const [railCollapsed, setRailCollapsed] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    try {
      const saved = localStorage.getItem(`memory_best_${difficulty}`);
      setBestTurns(saved ? Number(saved) : null);
    } catch {}
  }, [difficulty]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {}
  };

  const initializeGame = useCallback(
    (diff = difficulty, dk = theme) => {
      const pairCount = diff === '4x4' ? 8 : diff === '4x5' ? 10 : 12;
      const pool = DECKS[dk].slice(0, pairCount);
      const shuffled = [...pool, ...pool]
        .sort(() => Math.random() - 0.5)
        .map((emoji, index) => ({
          id: index,
          emoji,
          isFlipped: false,
          isMatched: false,
        }));
      setCards(shuffled);
      setFlippedIndices([]);
      setTurns(0);
      setSeconds(0);
      setIsGameOver(false);
    },
    [difficulty, theme]
  );

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  useEffect(() => {
    if (isGameOver || cards.length === 0) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [isGameOver, cards.length]);

  useEffect(() => {
    if (flippedIndices.length === 2) {
      const [first, second] = flippedIndices;
      if (cards[first].emoji === cards[second].emoji) {
        setCards((prev) => prev.map((c, i) => (i === first || i === second ? { ...c, isMatched: true, isFlipped: true } : c)));
        setFlippedIndices([]);
      } else {
        const t = setTimeout(() => {
          setCards((prev) => prev.map((c, i) => (i === first || i === second ? { ...c, isFlipped: false } : c)));
          setFlippedIndices([]);
        }, 750);
        return () => clearTimeout(t);
      }
      setTurns((t) => t + 1);
    }
  }, [flippedIndices, cards]);

  useEffect(() => {
    if (cards.length > 0 && cards.every((c) => c.isMatched)) {
      setIsGameOver(true);
      if (bestTurns === null || turns < bestTurns) {
        setBestTurns(turns);
        try {
          localStorage.setItem(`memory_best_${difficulty}`, String(turns));
        } catch {}
      }
    }
  }, [cards, turns, bestTurns, difficulty]);

  const handleCardClick = (index: number) => {
    if (flippedIndices.length === 2 || cards[index].isFlipped || cards[index].isMatched) return;
    setCards((prev) => prev.map((c, i) => (i === index ? { ...c, isFlipped: true } : c)));
    setFlippedIndices((prev) => [...prev, index]);
  };

  const matchedPairs = cards.filter((c) => c.isMatched).length / 2;
  const totalPairs = cards.length / 2;
  const gridCols = difficulty === '6x4' ? 'grid-cols-6' : difficulty === '4x5' ? 'grid-cols-5' : 'grid-cols-4';

  return (
    <div className="fixed inset-0 z-[90] w-full h-[100dvh] overflow-hidden flex flex-col bg-[#F3F5F8] dark:bg-[#0B0F17] text-[#0F172A] dark:text-slate-100 transition-colors">
      <header className="h-[52px] shrink-0 bg-white dark:bg-[#111827] border-b border-[#E5E7EB] dark:border-slate-800 px-3 sm:px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/games"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 hover:bg-[#EFF6FF] dark:hover:bg-slate-700 text-[12px] font-semibold shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back to Arcade</span>
            <span className="sm:hidden">Arcade</span>
          </Link>
          <div className="min-w-0">
            <div className="text-[14px] font-bold truncate flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#2563EB] shrink-0" />
              Memory Match Studio
            </div>
            <div className="text-[11px] text-[#94A3B8] truncate">
              {difficulty} Grid • {matchedPairs}/{totalPairs} Pairs Matched • 100% Offline
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 text-xs font-mono font-bold">
            <span>Turns: {turns}</span>
            <span className="text-slate-400">•</span>
            <span>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>
          </div>
          <button
            type="button"
            onClick={() => initializeGame()}
            className="px-2.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Shuffle</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className={`hidden md:flex flex-col shrink-0 bg-white dark:bg-[#111827] border-r border-[#E5E7EB] dark:border-slate-800 transition-all duration-200 ${railCollapsed ? 'w-[52px]' : 'w-[252px]'}`}>
          <div className="p-2.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
            {!railCollapsed && (
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1.5 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB]" /> Match Setup
              </span>
            )}
            <button type="button" onClick={() => setRailCollapsed((v) => !v)} className="p-1.5 rounded-lg hover:bg-[#F8FAFC] dark:hover:bg-slate-800 text-slate-500 ml-auto cursor-pointer">
              {railCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
          {!railCollapsed && (
            <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Grid Size</div>
                {([
                  { id: '4x4', label: '4×4 (8 Pairs)' },
                  { id: '4x5', label: '4×5 (10 Pairs)' },
                  { id: '6x4', label: '6×4 (12 Pairs)' },
                ] as Array<{ id: Difficulty; label: string }>).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDifficulty(d.id)}
                    className={`w-full px-3 py-2 rounded-lg font-bold text-left cursor-pointer ${difficulty === d.id ? 'bg-[#EFF6FF] dark:bg-blue-600/20 text-[#2563EB] dark:text-blue-400' : 'bg-[#F8FAFC] dark:bg-slate-800/60 text-slate-600 dark:text-slate-300'}`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Card Deck</div>
                {([
                  { id: 'space', label: '🚀 Space & Sci-Fi' },
                  { id: 'dev', label: '💻 Developer Icons' },
                  { id: 'animals', label: '🦁 Wildlife' },
                ] as Array<{ id: DeckTheme; label: string }>).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className={`w-full px-3 py-2 rounded-lg font-semibold text-left cursor-pointer ${theme === t.id ? 'bg-[#EFF6FF] dark:bg-blue-600/20 text-[#2563EB] dark:text-blue-400' : 'bg-[#F8FAFC] dark:bg-slate-800/60 text-slate-600 dark:text-slate-300'}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#E5E7EB] dark:border-slate-700 space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" /> Personal Best
                </div>
                <div className="text-lg font-black font-mono text-[#2563EB]">
                  {bestTurns !== null ? `${bestTurns} Turns` : 'No record yet'}
                </div>
              </div>
            </div>
          )}
        </aside>

        <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {isGameOver && (
            <div className="mb-4 px-5 py-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 font-bold text-sm flex items-center gap-3">
              <span>🎉 Completed in {turns} turns ({seconds}s)!</span>
              <button
                type="button"
                onClick={() => initializeGame()}
                className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
              >
                Play Again
              </button>
            </div>
          )}

          <div className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 shadow-xl">
            <div className={`grid ${gridCols} gap-2.5 sm:gap-3.5`}>
              {cards.map((card, index) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleCardClick(index)}
                  className={`w-11 h-11 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-2xl border-2 text-2xl sm:text-4xl flex items-center justify-center transition-all cursor-pointer select-none ${
                    card.isMatched
                      ? 'bg-emerald-500/15 border-emerald-500/60 scale-95'
                      : card.isFlipped
                        ? 'bg-[#EFF6FF] dark:bg-blue-600/20 border-[#2563EB]'
                        : 'bg-[#F8FAFC] dark:bg-slate-800 border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB]'
                  }`}
                >
                  {card.isFlipped || card.isMatched ? card.emoji : <span className="text-slate-300 dark:text-slate-600 text-lg font-black">?</span>}
                </button>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

// Copyright (c) 2026 Isuru Sameera (https://adins.lk)
