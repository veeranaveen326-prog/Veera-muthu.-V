import React, { useState, useEffect } from "react";
import { 
  Flame, Sparkles, Heart, Zap, Map, MessageSquare, ShoppingBag, 
  Trophy, User, Settings as SettingsIcon, BookOpen, Download,
  CheckCircle, Lock, Play, HelpCircle, LogOut, X, GraduationCap, Building2, MapPin, Phone, Shield
} from "lucide-react";
import { 
  UserProfile, GoalType, LanguageType, UserLevel, Lesson, Unit, ShopItem 
} from "./types";
import { units, shopItems, initialAchievements } from "./data/lessonsData";

// Components
import StatBar from "./components/StatBar";
import SplashOnboarding from "./components/SplashOnboarding";
import LessonScreen from "./components/LessonScreen";
import ChatPractice from "./components/ChatPractice";
import Shop from "./components/Shop";
import Leaderboard from "./components/Leaderboard";
import Profile from "./components/Profile";
import Settings from "./components/Settings";
import OfflineStudy from "./components/OfflineStudy";

const PROFILE_LOCAL_STORAGE_KEY = "veera_user_profile_v2";

export default function App() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<"path" | "chat" | "shop" | "leaderboard" | "profile" | "settings" | "offline">("path");
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [showAboutModal, setShowAboutModal] = useState(false);

  // Load profile on initial load
  useEffect(() => {
    const raw = localStorage.getItem(PROFILE_LOCAL_STORAGE_KEY);
    if (raw) {
      try {
        const parsed: UserProfile = JSON.parse(raw);
        // Sync check/lives regeneration over time (adds hearts if timestamp matches)
        const updatedProfile = regenerateHearts(parsed);
        setUserProfile(updatedProfile);
      } catch (e) {
        console.warn("Could not load saved user state, loading onboarding.");
      }
    }
  }, []);

  // Sync profile edits to persistence
  const saveProfile = (newProfile: UserProfile) => {
    setUserProfile(newProfile);
    localStorage.setItem(PROFILE_LOCAL_STORAGE_KEY, JSON.stringify(newProfile));
  };

  const regenerateHearts = (profile: UserProfile): UserProfile => {
    if (profile.stats.lives >= 5) return profile;

    // Standard heartbeat: restore up to 5 lives if a full day or hours have elapsed since last loss
    const now = new Date().getTime();
    const lastDate = profile.stats.lastPracticeDate 
      ? new Date(profile.stats.lastPracticeDate).getTime() 
      : 0;

    const hourDiff = Math.floor((now - lastDate) / (1000 * 60 * 60));
    if (hourDiff >= 2) {
      const livesToRestore = Math.min(5 - profile.stats.lives, Math.floor(hourDiff / 2));
      if (livesToRestore > 0) {
        return {
          ...profile,
          stats: {
            ...profile.stats,
            lives: profile.stats.lives + livesToRestore,
            lastPracticeDate: new Date().toISOString()
          }
        };
      }
    }
    return profile;
  };

  const handleOnboardingComplete = (partialProfile: Partial<UserProfile>) => {
    const fullProfile: UserProfile = {
      name: partialProfile.name || "Language Explorer",
      goal: partialProfile.goal || GoalType.REGULAR,
      targetLanguage: partialProfile.targetLanguage || LanguageType.TAMIL,
      level: partialProfile.level || UserLevel.BEGINNER,
      isGuest: partialProfile.isGuest ?? true,
      email: partialProfile.email,
      stats: {
        streak: 5, // initial engagement streak specified in mockup stats!
        gems: 120, // Initial specified gems
        lives: 5,
        xpToday: 30, // Initial today's XP progress
        totalXp: 180,
        lastPracticeDate: new Date().toISOString(),
      },
      completedLessons: ["lesson_1", "lesson_2"], // Curated completed lessons in mock spec
      activeLessonId: "lesson_3", // Current active lesson node
      itemsPurchased: {
        heart_refill: 0,
        streak_freeze: 0,
        golden_avatar: 0,
        offline_basics: 0,
      },
      offlineMaterialsDownloaded: [],
      achievements: ["first_steps"],
      theme: "light",
      notificationsEnabled: true,
    };

    saveProfile(fullProfile);
    setActiveTab("path");
  };

  const handleUpdateSettings = (updates: Partial<UserProfile>) => {
    if (!userProfile) return;
    const merged = { ...userProfile, ...updates };
    saveProfile(merged);
  };

  const handlePurchase = (item: ShopItem) => {
    if (!userProfile) return;

    const isHeartRefill = item.type === "heart";
    const nextLives = isHeartRefill ? 5 : userProfile.stats.lives;
    const nextGems = userProfile.stats.gems - item.cost;

    const nextPurchased = {
      ...userProfile.itemsPurchased,
      [item.id]: (userProfile.itemsPurchased[item.id] || 0) + 1,
    };

    const nextDownloaded = item.type === "material" 
      ? [...userProfile.offlineMaterialsDownloaded, item.id] 
      : userProfile.offlineMaterialsDownloaded;

    // Trigger cosmetic Golden Border achievement if purchased golden_avatar
    const nextAchievements = [...userProfile.achievements];
    if (item.id === "golden_avatar" && !nextAchievements.includes("gem_collector_500")) {
      nextAchievements.push("gem_collector_500");
    }

    saveProfile({
      ...userProfile,
      stats: {
        ...userProfile.stats,
        gems: nextGems,
        lives: nextLives,
      },
      itemsPurchased: nextPurchased,
      offlineMaterialsDownloaded: nextDownloaded,
      achievements: nextAchievements,
    });
  };

  const handleDownloadMaterial = (materialId: string) => {
    if (!userProfile) return;
    if (userProfile.offlineMaterialsDownloaded.includes(materialId)) return;

    saveProfile({
      ...userProfile,
      offlineMaterialsDownloaded: [...userProfile.offlineMaterialsDownloaded, materialId],
    });
  };

  // Triggers when a lesson is finished playing
  const handleLessonFinished = (xpEarned: number, gemsEarned: number, finalLives: number) => {
    if (!userProfile || !activeLesson) return;

    const wasCompleted = userProfile.completedLessons.includes(activeLesson.id);
    const nextCompleted = wasCompleted 
      ? userProfile.completedLessons 
      : [...userProfile.completedLessons, activeLesson.id];

    // Auto-advance activeLessonId to the next locked lesson if available
    const flatLessons = units.flatMap(u => u.lessons);
    const currentIdx = flatLessons.findIndex(l => l.id === activeLesson.id);
    const nextLessonId = currentIdx !== -1 && currentIdx + 1 < flatLessons.length
      ? flatLessons[currentIdx + 1].id
      : userProfile.activeLessonId;

    // Check achievement completions
    const nextAchievements = [...userProfile.achievements];
    if (nextCompleted.length === 1 && !nextAchievements.includes("first_steps")) {
      nextAchievements.push("first_steps");
    }
    if (xpEarned >= 30 && !nextAchievements.includes("perfect_score")) {
      nextAchievements.push("perfect_score");
    }

    saveProfile({
      ...userProfile,
      stats: {
        ...userProfile.stats,
        totalXp: userProfile.stats.totalXp + xpEarned,
        xpToday: userProfile.stats.xpToday + xpEarned,
        gems: userProfile.stats.gems + gemsEarned,
        lives: finalLives,
        lastPracticeDate: new Date().toISOString(),
      },
      completedLessons: nextCompleted,
      activeLessonId: nextLessonId,
      achievements: nextAchievements,
    });

    setActiveLesson(null);
    setActiveTab("path");
  };

  const handleResetProgress = () => {
    localStorage.removeItem(PROFILE_LOCAL_STORAGE_KEY);
    setUserProfile(null);
    setActiveTab("path");
  };

  // Sync html document classes based on current theme preference
  useEffect(() => {
    if (userProfile?.theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [userProfile?.theme]);

  if (!userProfile) {
    return <SplashOnboarding onComplete={handleOnboardingComplete} />;
  }

  // Active Daily XP goal ceiling minutes
  const dailyGoalXp = userProfile.goal === GoalType.CASUAL ? 20 
    : userProfile.goal === GoalType.REGULAR ? 30 
    : userProfile.goal === GoalType.SERIOUS ? 50 
    : 80;

  return (
    <div id="app-wrapper" className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 pb-20 transition-colors duration-200">
      
      {/* 1. Header component */}
      {!activeLesson && (
        <StatBar stats={userProfile.stats} dailyGoalXp={dailyGoalXp} onShowAbout={() => setShowAboutModal(true)} />
      )}

      {/* 2. Main interactive viewport */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {activeLesson ? (
          <LessonScreen 
            lesson={activeLesson}
            userProfile={userProfile}
            onLessonFinished={handleLessonFinished}
            onCancel={() => setActiveLesson(null)}
          />
        ) : (
          <>
            {/* PATH / MAP VIEW */}
            {activeTab === "path" && (
              <div id="path-map" className="space-y-8 animate-fade-in">
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">Your Learning Path</h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                    Complete consecutive nodes to progress your {userProfile.targetLanguage} capabilities!
                  </p>
                </div>

                {/* Vertically Scrolling Units with Interactive Nodes */}
                <div className="space-y-12 max-w-md mx-auto relative pt-4">
                  {units.map((unit, unitIdx) => {
                    return (
                      <div key={unit.id} className="space-y-6">
                        {/* Unit Title Header banner */}
                        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 shadow-xs">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-600 dark:text-indigo-400">Unit {unitIdx + 1}</span>
                          <h3 className="text-lg font-extrabold mt-1 text-zinc-900 dark:text-zinc-100">{unit.title}</h3>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">{unit.description}</p>
                        </div>

                        {/* Vertically Offset Nodes List */}
                        <div className="relative flex flex-col items-center space-y-10 py-4">
                          {unit.lessons.map((lesson, lessonIdx) => {
                            const isCompleted = userProfile.completedLessons.includes(lesson.id);
                            const isUnlocked = lesson.id === userProfile.activeLessonId || isCompleted;
                            const isCurrent = lesson.id === userProfile.activeLessonId;

                            // Dynamic horizontal alignment shift (zig-zag path!)
                            const shiftClass = lessonIdx % 3 === 0 ? "md:translate-x-12" 
                              : lessonIdx % 3 === 2 ? "md:-translate-x-12" 
                              : "";

                            return (
                              <div 
                                key={lesson.id} 
                                className={`flex flex-col items-center relative z-10 transition-transform duration-300 ${shiftClass}`}
                              >
                                {/* Circle button node */}
                                <button
                                  id={`lesson-node-${lesson.id}`}
                                  disabled={!isUnlocked}
                                  onClick={() => setActiveLesson(lesson)}
                                  className={`w-14 h-14 rounded-full flex items-center justify-center font-extrabold text-lg transition-all cursor-pointer relative border shadow-xs ${
                                    isCompleted 
                                      ? "bg-emerald-500 border-emerald-600 text-white hover:scale-105" 
                                      : isCurrent 
                                        ? "bg-indigo-600 border-indigo-700 text-white ring-4 ring-indigo-100 dark:ring-indigo-950/40 hover:scale-105" 
                                        : "bg-gray-100 border-gray-200 text-gray-400 dark:bg-zinc-800 dark:border-zinc-700 cursor-not-allowed"
                                  }`}
                                >
                                  {isCompleted ? (
                                    <CheckCircle className="w-6 h-6 fill-white text-emerald-500" />
                                  ) : !isUnlocked ? (
                                    <Lock className="w-5 h-5" />
                                  ) : (
                                    <Play className="w-5 h-5 fill-white" />
                                  )}
                                </button>

                                {/* Label description underneath */}
                                <div className="text-center mt-2 bg-white dark:bg-zinc-900 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-zinc-800 shadow-xs max-w-[140px]">
                                  <h4 className="font-bold text-xs text-zinc-800 dark:text-zinc-200 truncate">{lesson.title}</h4>
                                  <span className="text-[10px] text-zinc-400 block font-semibold mt-0.5">
                                    {isCompleted ? "Done" : isCurrent ? "Active" : "Locked"}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* AI CONVERSATION PRACTICE */}
            {activeTab === "chat" && <ChatPractice userProfile={userProfile} />}

            {/* GEM SHOP */}
            {activeTab === "shop" && <Shop userProfile={userProfile} onPurchase={handlePurchase} />}

            {/* LEADERBOARD / LEAGUES */}
            {activeTab === "leaderboard" && <Leaderboard userProfile={userProfile} />}

            {/* PROFILE / ACHIEVEMENTS */}
            {activeTab === "profile" && <Profile userProfile={userProfile} onShowAbout={() => setShowAboutModal(true)} />}

            {/* SETTINGS PREFERENCES */}
            {activeTab === "settings" && (
              <Settings 
                userProfile={userProfile} 
                onUpdateSettings={handleUpdateSettings}
                onResetProgress={handleResetProgress}
                onShowAbout={() => setShowAboutModal(true)}
              />
            )}

            {/* OFFLINE ACCESS FLASHCARDS */}
            {activeTab === "offline" && (
              <OfflineStudy 
                userProfile={userProfile}
                onDownloadMaterial={handleDownloadMaterial}
              />
            )}
          </>
        )}
      </main>

      {/* 3. Global persistent bottom navigation bar */}
      {!activeLesson && (
        <nav id="bottom-nav" className="bg-white dark:bg-zinc-900 border-t border-gray-200 dark:border-zinc-800 py-2 fixed bottom-0 inset-x-0 z-30 shadow-sm">
          <div className="max-w-2xl mx-auto flex items-center justify-around px-2">
            {[
              { id: "path", label: "Path", icon: Map },
              { id: "chat", label: "Tutor", icon: MessageSquare },
              { id: "shop", label: "Shop", icon: ShoppingBag },
              { id: "leaderboard", label: "Leagues", icon: Trophy },
              { id: "offline", label: "Offline", icon: Download },
              { id: "profile", label: "Profile", icon: User },
              { id: "settings", label: "Settings", icon: SettingsIcon }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex flex-col items-center justify-center flex-1 py-1 px-1.5 transition-all cursor-pointer ${
                    isActive 
                      ? "text-indigo-600 dark:text-indigo-400 font-bold scale-[1.02]" 
                      : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="text-[10px] mt-1 tracking-tight">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* About Creator Modal (Dynamic Showcase overlay) */}
      {showAboutModal && (
        <div id="about-creator-modal" className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl relative animate-scale-up">
            
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 text-white p-6 relative">
              <button 
                onClick={() => setShowAboutModal(false)}
                className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              
              <div className="flex items-center gap-3">
                <div className="bg-white/10 p-2.5 rounded-xl">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold tracking-tight">App Creator Profile</h3>
                  <p className="text-indigo-200 text-xs">Platform Developer & Cyber Sec Practitioner</p>
                </div>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-5">
              
              {/* Profile Card details */}
              <div className="space-y-4">
                {/* Creator Name */}
                <div className="flex items-start gap-3">
                  <div className="bg-indigo-50 dark:bg-indigo-950/40 p-2 rounded-lg text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">Creator Name</span>
                    <span className="font-extrabold text-zinc-950 dark:text-zinc-50 text-base">VEERAMUTHU</span>
                  </div>
                </div>

                {/* Course/Studying */}
                <div className="flex items-start gap-3">
                  <div className="bg-indigo-50 dark:bg-indigo-950/40 p-2 rounded-lg text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">Studying</span>
                    <span className="font-bold text-zinc-800 dark:text-zinc-200 text-sm">B.Sc Cyber Security</span>
                  </div>
                </div>

                {/* College */}
                <div className="flex items-start gap-3">
                  <div className="bg-indigo-50 dark:bg-indigo-950/40 p-2 rounded-lg text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">College Name</span>
                    <span className="font-bold text-zinc-800 dark:text-zinc-200 text-sm">
                      Manar Thirumalai Nayakar College, Madurai
                    </span>
                  </div>
                </div>

                {/* Native Village */}
                <div className="flex items-start gap-3">
                  <div className="bg-indigo-50 dark:bg-indigo-950/40 p-2 rounded-lg text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">Native Village</span>
                    <span className="font-bold text-zinc-800 dark:text-zinc-200 text-sm">Maharajapuram</span>
                  </div>
                </div>
              </div>

              {/* Call to action card */}
              <div className="bg-zinc-50 dark:bg-zinc-950 border border-gray-150 dark:border-zinc-800 rounded-xl p-4 text-center space-y-2.5">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Have an app development idea? Connect with Veeramuthu for premium React, Cyber Security, or mobile app creations.
                </p>
                
                <a 
                  href="tel:7358807234"
                  className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm px-5 py-2.5 rounded-xl shadow-md transition-all hover:scale-102 cursor-pointer w-full"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call 7358807234</span>
                </a>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="bg-zinc-50 dark:bg-zinc-950 px-6 py-4 border-t border-gray-150 dark:border-zinc-800 flex justify-end">
              <button 
                onClick={() => setShowAboutModal(false)}
                className="bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 font-bold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                Close Profile
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
