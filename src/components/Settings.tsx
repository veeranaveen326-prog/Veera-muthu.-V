import React, { useState } from "react";
import { Settings as SettingsIcon, Globe, Target, Bell, Trash2, Check, Moon, Sun, Info, Phone, Download } from "lucide-react";
import { UserProfile, GoalType, LanguageType, UserLevel } from "../types";

interface SettingsProps {
  userProfile: UserProfile;
  onUpdateSettings: (settings: Partial<UserProfile>) => void;
  onResetProgress: () => void;
  onShowAbout: () => void;
}

export default function Settings({ userProfile, onUpdateSettings, onResetProgress, onShowAbout }: SettingsProps) {
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onUpdateSettings({ targetLanguage: e.target.value as LanguageType });
    showSuccess("Language target updated successfully!");
  };

  const handleGoalChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onUpdateSettings({ goal: e.target.value as GoalType });
    showSuccess("Daily practice goal adjusted!");
  };

  const handleLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onUpdateSettings({ level: e.target.value as UserLevel });
    showSuccess("Vocabulary proficiency level reconfigured!");
  };

  const toggleNotifications = () => {
    onUpdateSettings({ notificationsEnabled: !userProfile.notificationsEnabled });
    showSuccess("Practice reminders preference updated!");
  };

  const toggleTheme = () => {
    const nextTheme = userProfile.theme === "light" ? "dark" : "light";
    onUpdateSettings({ theme: nextTheme });
    showSuccess(`${nextTheme === "dark" ? "Dark Mode" : "Light Mode"} configured!`);
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  return (
    <div id="settings-container" className="max-w-xl mx-auto px-4 py-6 space-y-6">
      
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex bg-indigo-50 dark:bg-indigo-950/40 p-3.5 rounded-xl text-indigo-600 dark:text-indigo-400 mb-2">
          <SettingsIcon className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">System Settings</h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-sm mx-auto">
          Tailor your daily study objectives, audio voice defaults, and user profile sync settings.
        </p>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs p-3.5 rounded-lg border border-emerald-200/50 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-500 shrink-0" />
          <span className="font-bold">{successMsg}</span>
        </div>
      )}

      {/* Core Settings Options Form */}
      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 space-y-5 shadow-xs">
        
        {/* Language Selection */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-gray-150 dark:border-zinc-800/60 pb-4">
          <div className="flex gap-2.5 items-start">
            <Globe className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" />
            <div>
              <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">Target Language</h4>
              <p className="text-xs text-zinc-400">Change your active study track</p>
            </div>
          </div>
          <select
            value={userProfile.targetLanguage}
            onChange={handleLanguageChange}
            className="bg-zinc-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg py-2 px-3 text-xs font-bold focus:outline-none focus:border-indigo-600 cursor-pointer"
          >
            {Object.values(LanguageType).map(lang => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>

        {/* Goal Selection */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-gray-150 dark:border-zinc-800/60 pb-4">
          <div className="flex gap-2.5 items-start">
            <Target className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
            <div>
              <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">Practice Intent</h4>
              <p className="text-xs text-zinc-400">Modify daily minutes dedication goal</p>
            </div>
          </div>
          <select
            value={userProfile.goal}
            onChange={handleGoalChange}
            className="bg-zinc-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg py-2 px-3 text-xs font-bold focus:outline-none focus:border-indigo-600 cursor-pointer"
          >
            {Object.values(GoalType).map(g => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        {/* Level Selection */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-gray-150 dark:border-zinc-800/60 pb-4">
          <div className="flex gap-2.5 items-start">
            <SettingsIcon className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
            <div>
              <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">Vocabulary Level</h4>
              <p className="text-xs text-zinc-400">Adjust content difficulty</p>
            </div>
          </div>
          <select
            value={userProfile.level}
            onChange={handleLevelChange}
            className="bg-zinc-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg py-2 px-3 text-xs font-bold focus:outline-none focus:border-indigo-600 cursor-pointer"
          >
            {Object.values(UserLevel).map(lvl => (
              <option key={lvl} value={lvl}>{lvl}</option>
            ))}
          </select>
        </div>

        {/* Theme toggle */}
        <div className="flex items-center justify-between gap-3 border-b border-gray-150 dark:border-zinc-800/60 pb-4">
          <div className="flex gap-2.5 items-start">
            {userProfile.theme === "dark" ? (
              <Moon className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
            ) : (
              <Sun className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
            )}
            <div>
              <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">Theme Preference</h4>
              <p className="text-xs text-zinc-400">Toggle light vs eye-friendly dark layouts</p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className="bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-3.5 py-1.5 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs font-bold cursor-pointer"
          >
            {userProfile.theme === "light" ? "Light Mode" : "Dark Mode"}
          </button>
        </div>

        {/* Practice Reminders */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex gap-2.5 items-start">
            <Bell className="w-5 h-5 text-rose-500 mt-0.5 shrink-0" />
            <div>
              <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">Daily Reminders</h4>
              <p className="text-xs text-zinc-400">Get reminders to keep streaks alive</p>
            </div>
          </div>
          <button
            onClick={toggleNotifications}
            className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 cursor-pointer ${
              userProfile.notificationsEnabled ? "bg-indigo-600" : "bg-zinc-300 dark:bg-zinc-800"
            }`}
          >
            <div className={`bg-white w-4 h-4 rounded-full transition-transform duration-200 ${
              userProfile.notificationsEnabled ? "translate-x-6" : ""
            }`} />
          </button>
        </div>

      </div>

      {/* About Creator Section */}
      <div className="bg-indigo-50/30 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 rounded-xl p-5 space-y-4">
        <h4 className="font-bold text-sm text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
          <Info className="w-4 h-4" /> About App Creator
        </h4>
        <div className="space-y-2 text-xs">
          <p className="text-zinc-600 dark:text-zinc-300">
            This educational platform was handcrafted with care to make target language practice accessible and immersive for global language learners.
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1.5">
            <div className="bg-white dark:bg-zinc-900 p-2.5 rounded-lg border border-gray-150 dark:border-zinc-800/80">
              <span className="text-zinc-400 block mb-0.5 text-[10px]">Creator Name</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200 text-xs">VEERAMUTHU</span>
            </div>
            <div className="bg-white dark:bg-zinc-900 p-2.5 rounded-lg border border-gray-150 dark:border-zinc-800/80">
              <span className="text-zinc-400 block mb-0.5 text-[10px]">Studying Course</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200 text-xs">B.Sc Cyber Security</span>
            </div>
          </div>
        </div>
        <button
          onClick={onShowAbout}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2.5 rounded-lg shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Info className="w-3.5 h-3.5" />
          <span>Show Full Developer Profile</span>
        </button>
      </div>

      {/* Download App Source Code ZIP Section */}
      <div className="bg-emerald-50/40 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-900/30 rounded-xl p-5 space-y-4">
        <h4 className="font-bold text-sm text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
          <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Download & Export App
        </h4>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          You can download the full-stack codebase of this application (including the React frontend, Tailwind styles, and the Express/Gemini AI backend) directly.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-2.5">
          <a
            href="/api/download"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold py-2.5 px-4 rounded-lg shadow-xs transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Source ZIP</span>
          </a>
          
          <button
            onClick={() => alert("To export directly to your GitHub repository:\n\n1. Look at the upper right corner of your Google AI Studio workspace.\n2. Click the 'Share' or 'Export' option in the settings menu.\n3. Choose 'Export to GitHub' or 'Download ZIP' directly from the platform menu for an integrated flow!")}
            className="flex-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-800 dark:text-zinc-200 text-xs font-extrabold py-2.5 px-4 rounded-lg border border-gray-200 dark:border-zinc-700 transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>GitHub Export Guide</span>
          </button>
        </div>
      </div>

      {/* Dangerous/Reset Options */}
      <div className="bg-rose-50/40 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-900/30 rounded-xl p-5 space-y-3">
        <h4 className="font-bold text-sm text-rose-800 dark:text-rose-400 flex items-center gap-1.5">
          <Trash2 className="w-4 h-4" /> Clear All Progress
        </h4>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
          Warning: Resetting will clear all your streaks, total XP, earned gems, purchased items, and return you back to onboarding. This action is permanent.
        </p>
        <button
          onClick={() => {
            if (confirm("Are you absolutely sure you want to reset all your progress?")) {
              onResetProgress();
            }
          }}
          className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow-xs transition-colors cursor-pointer"
        >
          Reset Profile Now
        </button>
      </div>

    </div>
  );
}
