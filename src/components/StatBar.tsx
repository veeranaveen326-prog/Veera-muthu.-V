import React from "react";
import { Flame, Sparkles, Heart, Zap, Info } from "lucide-react";
import { UserStats } from "../types";

interface StatBarProps {
  stats: UserStats;
  dailyGoalXp: number;
  onShowAbout: () => void;
}

export default function StatBar({ stats, dailyGoalXp, onShowAbout }: StatBarProps) {
  const xpPercentage = Math.min(100, Math.round((stats.xpToday / dailyGoalXp) * 100));

  return (
    <div id="stat-bar" className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md sticky top-0 z-30 border-b border-zinc-200 dark:border-zinc-800 py-3 px-4 shadow-sm transition-colors duration-200">
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Core Stats indicators */}
        <div className="flex items-center justify-between md:justify-start gap-4 flex-wrap">
          {/* Streak */}
          <div id="stat-streak" className="flex items-center gap-1.5 bg-orange-50 dark:bg-orange-950/40 px-3 py-1.5 rounded-full border border-orange-100 dark:border-orange-900/30 transition-all hover:scale-105">
            <Flame className="w-5 h-5 text-orange-500 fill-orange-500 animate-pulse" />
            <span className="font-sans font-bold text-orange-700 dark:text-orange-400 text-sm">
              {stats.streak} day{stats.streak !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Gems */}
          <div id="stat-gems" className="flex items-center gap-1.5 bg-cyan-50 dark:bg-cyan-950/40 px-3 py-1.5 rounded-full border border-cyan-100 dark:border-cyan-900/30 transition-all hover:scale-105">
            <Sparkles className="w-5 h-5 text-cyan-500 fill-cyan-500" />
            <span className="font-sans font-bold text-cyan-700 dark:text-cyan-400 text-sm">
              {stats.gems}
            </span>
          </div>

          {/* Lives */}
          <div id="stat-lives" className="flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/40 px-3 py-1.5 rounded-full border border-rose-100 dark:border-rose-900/30 transition-all hover:scale-105">
            <Heart className={`w-5 h-5 text-rose-500 ${stats.lives > 0 ? "fill-rose-500 animate-bounce" : "opacity-40"}`} />
            <span className="font-sans font-bold text-rose-700 dark:text-rose-400 text-sm">
              {stats.lives}
            </span>
          </div>
        </div>

        {/* Daily XP Progress Tracker & About Button */}
        <div className="flex items-center gap-3 flex-1 md:max-w-md">
          <div id="stat-xp" className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 rounded-xl border border-zinc-200/60 dark:border-zinc-800 flex-1">
            <Zap className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-zinc-500 dark:text-zinc-400">XP Today</span>
                <span className="font-bold text-zinc-700 dark:text-zinc-300">
                  {stats.xpToday} / {dailyGoalXp}
                </span>
              </div>
              <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-amber-400 to-yellow-500 h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${xpPercentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* About Creator Trigger Button */}
          <button
            onClick={onShowAbout}
            className="bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 border border-indigo-150 dark:border-indigo-900/30 p-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold shrink-0 shadow-xs"
            title="About Creator"
          >
            <Info className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">About</span>
          </button>
        </div>
      </div>
    </div>
  );
}
