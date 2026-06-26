import React, { useState } from "react";
import { Trophy, Shield, Award, Sparkles, TrendingUp, HelpCircle } from "lucide-react";
import { UserProfile, LeaderboardUser } from "../types";
import { mockLeaderboards } from "../data/lessonsData";

interface LeaderboardProps {
  userProfile: UserProfile;
}

export default function Leaderboard({ userProfile }: LeaderboardProps) {
  const [activeLeague, setActiveLeague] = useState<string>("Bronze");
  const leagues = ["Bronze", "Silver", "Gold", "Diamond"];

  // Merge current user dynamically inside active league mock list
  const currentLeaderboardData: LeaderboardUser[] = (mockLeaderboards[activeLeague] || []).map(u => {
    if (u.isCurrentUser) {
      return {
        ...u,
        name: userProfile.name,
        xp: userProfile.stats.totalXp,
      };
    }
    return u;
  }).sort((a, b) => b.xp - a.xp);

  return (
    <div id="leaderboard-container" className="max-w-xl mx-auto px-4 py-6 space-y-6">
      
      {/* Title block */}
      <div className="text-center space-y-2">
        <div className="inline-flex bg-indigo-50 dark:bg-indigo-950/40 p-3.5 rounded-xl text-indigo-600 dark:text-indigo-400 mb-2">
          <Trophy className="w-8 h-8 fill-indigo-100 dark:fill-indigo-950/20" />
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">Weekly Leagues</h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-sm mx-auto">
          Compete against other players globally. Finish in the Top 3 to advance to the next league tier!
        </p>
      </div>

      {/* League Selection Tabs */}
      <div className="flex border-b border-gray-200 dark:border-zinc-800 pt-2 justify-center gap-1.5 overflow-x-auto">
        {leagues.map((league) => (
          <button
            key={league}
            onClick={() => setActiveLeague(league)}
            className={`px-4 py-2.5 font-bold text-xs rounded-t-lg transition-all border-b-2 cursor-pointer ${
              activeLeague === league
                ? "border-indigo-600 text-indigo-600 bg-indigo-50/10 dark:text-indigo-400"
                : "border-transparent text-zinc-400 hover:text-zinc-600"
            }`}
          >
            {league} League
          </button>
        ))}
      </div>

      {/* Standings List */}
      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-xs">
        <div className="bg-zinc-50 dark:bg-zinc-950/40 px-5 py-3 border-b border-gray-150 dark:border-zinc-800 flex justify-between text-[11px] uppercase font-extrabold text-zinc-400 tracking-wider">
          <span>Rank & User</span>
          <span>Weekly XP</span>
        </div>

        <div className="divide-y divide-gray-150 dark:divide-zinc-800">
          {currentLeaderboardData.map((user, idx) => {
            const isSelf = user.isCurrentUser;
            const rank = idx + 1;

            return (
              <div
                key={idx}
                className={`px-5 py-3.5 flex items-center justify-between transition-colors ${
                  isSelf 
                    ? "bg-indigo-50/20 dark:bg-indigo-950/10 border-l-4 border-indigo-600 font-bold" 
                    : ""
                }`}
              >
                <div className="flex items-center gap-4">
                  {/* Rank indicator badge */}
                  <div className="w-6 text-center">
                    {rank === 1 ? (
                      <span className="text-lg">🥇</span>
                    ) : rank === 2 ? (
                      <span className="text-lg">🥈</span>
                    ) : rank === 3 ? (
                      <span className="text-lg">🥉</span>
                    ) : (
                      <span className="text-xs font-extrabold text-zinc-400">{rank}</span>
                    )}
                  </div>

                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded-full ${user.avatarColor} flex items-center justify-center text-white font-extrabold text-xs shadow-xs uppercase`}>
                    {user.name[0]}
                  </div>

                  {/* Name */}
                  <div className="space-y-0.5">
                    <span className="text-sm text-zinc-800 dark:text-zinc-100">
                      {user.name} {isSelf && <span className="text-[10px] bg-indigo-600 text-white rounded px-1.5 py-0.5 ml-1 uppercase font-extrabold">You</span>}
                    </span>
                    {rank <= 3 && (
                      <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold block flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" /> Promotion Zone
                      </span>
                    )}
                  </div>
                </div>

                {/* Score */}
                <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-950 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-zinc-800 text-xs font-extrabold">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>{user.xp} XP</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
