import React from "react";
import { Award, Compass, Sparkles, TrendingUp, CheckCircle2, Star, Calendar, Info, Phone } from "lucide-react";
import { UserProfile, Achievement } from "../types";
import { initialAchievements } from "../data/lessonsData";

interface ProfileProps {
  userProfile: UserProfile;
  onShowAbout: () => void;
}

export default function Profile({ userProfile, onShowAbout }: ProfileProps) {
  // Merge profile achievements status dynamically
  const userCompletedAchievements = userProfile.achievements;
  
  const achievementsList: Achievement[] = initialAchievements.map(ach => {
    const isCompleted = userCompletedAchievements.includes(ach.id);
    let currentVal = ach.currentValue;

    if (ach.id === "first_steps") {
      currentVal = userProfile.completedLessons.length;
    } else if (ach.id === "streak_master_3") {
      currentVal = userProfile.stats.streak;
    } else if (ach.id === "gem_collector_500") {
      currentVal = userProfile.stats.gems;
    } else if (ach.id === "perfect_score") {
      currentVal = userCompletedAchievements.includes("perfect_score") ? 1 : 0;
    }

    const finalCompleted = isCompleted || currentVal >= ach.targetValue;

    return {
      ...ach,
      currentValue: currentVal,
      completed: finalCompleted
    };
  });

  return (
    <div id="profile-container" className="max-w-xl mx-auto px-4 py-6 space-y-6">
      
      {/* Upper avatar and bio block */}
      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 text-center space-y-4 shadow-xs relative overflow-hidden">
        {/* Decorative Golden Armor cosmetic border check */}
        <div className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center text-white font-extrabold text-3xl shadow-xs uppercase relative ${
          userProfile.itemsPurchased["golden_avatar"] > 0 
            ? "bg-gradient-to-tr from-amber-400 via-yellow-300 to-amber-500 ring-2 ring-amber-400 ring-offset-2 animate-pulse"
            : "bg-indigo-600"
        }`}>
          {userProfile.name[0]}
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">{userProfile.name}</h2>
          <span className="text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-md uppercase tracking-wider border border-indigo-150 dark:border-indigo-900/10">
            {userProfile.level} • {userProfile.targetLanguage} Learner
          </span>
        </div>

        {/* Quick summary numbers row */}
        <div className="grid grid-cols-3 gap-2 border-t border-gray-150 dark:border-zinc-800 pt-4">
          <div className="text-center">
            <span className="text-xs text-zinc-400 block mb-0.5">Total XP</span>
            <span className="text-lg font-extrabold text-zinc-800 dark:text-zinc-100">{userProfile.stats.totalXp}</span>
          </div>
          <div className="text-center border-x border-gray-150 dark:border-zinc-800">
            <span className="text-xs text-zinc-400 block mb-0.5">Lessons</span>
            <span className="text-lg font-extrabold text-zinc-800 dark:text-zinc-100">{userProfile.completedLessons.length}</span>
          </div>
          <div className="text-center">
            <span className="text-xs text-zinc-400 block mb-0.5">Status</span>
            <span className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400 block mt-0.5">
              {userProfile.isGuest ? "Guest" : "Synced"}
            </span>
          </div>
        </div>
      </div>

      {/* About Creator Card (Spec Requirement) */}
      <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/30 dark:from-indigo-950/20 dark:to-indigo-900/10 border border-indigo-150/80 dark:border-indigo-900/40 rounded-xl p-5 space-y-4 shadow-xs relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-extrabold text-base tracking-tight text-zinc-900 dark:text-zinc-100">About App Creator</h3>
          </div>
          <span className="text-[10px] bg-indigo-600 text-white font-extrabold px-2 py-0.5 rounded-full uppercase">
            Developer Info
          </span>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center border-b border-gray-150 dark:border-zinc-800 pb-2">
            <span className="text-zinc-500 dark:text-zinc-400 text-xs font-semibold">Creator Name</span>
            <span className="font-extrabold text-indigo-600 dark:text-indigo-400">VEERAMUTHU</span>
          </div>
          <div className="flex justify-between items-center border-b border-gray-150 dark:border-zinc-800 pb-2">
            <span className="text-zinc-500 dark:text-zinc-400 text-xs font-semibold">Studying</span>
            <span className="font-bold text-zinc-800 dark:text-zinc-200">B.Sc Cyber Security</span>
          </div>
          <div className="flex justify-between items-center border-b border-gray-150 dark:border-zinc-800 pb-2">
            <span className="text-zinc-500 dark:text-zinc-400 text-xs font-semibold">College Name</span>
            <span className="font-bold text-zinc-800 dark:text-zinc-200 text-right max-w-[220px]">
              Manar Thirumalai Nayakar College, Madurai
            </span>
          </div>
          <div className="flex justify-between items-center border-b border-gray-150 dark:border-zinc-800 pb-2">
            <span className="text-zinc-500 dark:text-zinc-400 text-xs font-semibold">Native Village</span>
            <span className="font-bold text-zinc-800 dark:text-zinc-200">Maharajapuram</span>
          </div>
          <div className="flex justify-between items-center pt-1">
            <span className="text-zinc-500 dark:text-zinc-400 text-xs font-semibold">App Creation Contact</span>
            <a 
              href="tel:7358807234"
              className="bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 shadow-xs transition-transform hover:scale-102 cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>7358807234</span>
            </a>
          </div>
        </div>

        <button
          onClick={onShowAbout}
          className="w-full text-center text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-bold pt-1 cursor-pointer"
        >
          View Dynamic Interactive Showcase &rarr;
        </button>
      </div>

      {/* Achievements Column */}
      <div className="space-y-3">
        <div className="flex items-center gap-1.5 px-1">
          <Award className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="font-extrabold text-base tracking-tight text-zinc-800 dark:text-zinc-100">Earned Badges</h3>
        </div>

        <div className="space-y-2.5">
          {achievementsList.map((ach) => {
            const progressPct = Math.min(100, Math.round((ach.currentValue / ach.targetValue) * 100));
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-xl border bg-white dark:bg-zinc-900 transition-all flex items-start gap-4 ${
                  ach.completed
                    ? "border-emerald-200 dark:border-emerald-900/30"
                    : "border-gray-200 dark:border-zinc-800"
                }`}
              >
                <span className={`text-3xl p-2.5 rounded-lg block ${ach.completed ? "bg-emerald-50 dark:bg-emerald-950/20" : "bg-zinc-50 dark:bg-zinc-950"}`}>
                  {ach.icon}
                </span>

                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">{ach.title}</h4>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-normal">{ach.description}</p>
                    </div>
                    {ach.completed && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    )}
                  </div>

                  {/* Progress bar */}
                  {!ach.completed && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold text-zinc-400">
                        <span>Progress</span>
                        <span>{ach.currentValue} / {ach.targetValue}</span>
                      </div>
                      <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-600 h-full rounded-full transition-all"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
