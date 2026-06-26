import React, { useState } from "react";
import { ArrowRight, Sparkles, BookOpen, Target, Globe, Trophy, Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import { GoalType, LanguageType, UserLevel, UserProfile } from "../types";

interface SplashOnboardingProps {
  onComplete: (profile: Partial<UserProfile>) => void;
}

export default function SplashOnboarding({ onComplete }: SplashOnboardingProps) {
  const [step, setStep] = useState<number>(0); // 0: Splash screen, 1: Goal, 2: Language, 3: Level, 4: Account/Guest
  const [goal, setGoal] = useState<GoalType>(GoalType.REGULAR);
  const [language, setLanguage] = useState<LanguageType>(LanguageType.TAMIL);
  const [level, setLevel] = useState<UserLevel>(UserLevel.BEGINNER);
  
  // Account Form States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(true);
  const [error, setError] = useState("");

  const handleStart = () => {
    setStep(1);
  };

  const handleGoalSelect = (selectedGoal: GoalType) => {
    setGoal(selectedGoal);
    setStep(2);
  };

  const handleLanguageSelect = (selectedLang: LanguageType) => {
    setLanguage(selectedLang);
    setStep(3);
  };

  const handleLevelSelect = (selectedLevel: UserLevel) => {
    setLevel(selectedLevel);
    setStep(4);
  };

  const handleSubmitAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (isSignUp && (!email.includes("@") || password.length < 6)) {
      setError("Please enter a valid email and a password of at least 6 characters.");
      return;
    }

    onComplete({
      name,
      goal,
      targetLanguage: language,
      level,
      isGuest: false,
      email,
    });
  };

  const handleContinueAsGuest = () => {
    onComplete({
      name: name.trim() || "Language Explorer",
      goal,
      targetLanguage: language,
      level,
      isGuest: true,
    });
  };

  return (
    <div id="splash-onboarding-container" className="min-h-screen bg-[#F8F9FA] dark:bg-zinc-950 text-[#1A1A1A] dark:text-zinc-100 flex flex-col justify-center items-center p-6 transition-colors duration-200">
      
      {/* 0. SPLASH SCREEN */}
      {step === 0 && (
        <div id="splash-screen" className="text-center max-w-lg space-y-8 animate-fade-in py-10">
          <div className="relative inline-block">
            <div className="relative bg-indigo-600 p-6 rounded-2xl shadow-sm border border-indigo-700">
              <BookOpen className="w-16 h-16 text-white" />
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl md:text-5xl font-sans font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
              VEERA <span className="text-indigo-600">ENGLISH</span>
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 font-medium text-lg max-w-sm mx-auto">
              Dynamic path to master global languages with minimalist efficiency.
            </p>
          </div>

          {/* Core Feature Highlights */}
          <div className="grid grid-cols-2 gap-4 text-left max-w-md mx-auto pt-4">
            <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-gray-200 dark:border-zinc-850 flex items-start gap-2.5 shadow-xs">
              <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm">Dynamic AI</h4>
                <p className="text-xs text-zinc-500">Tailored challenges</p>
              </div>
            </div>
            <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-gray-200 dark:border-zinc-850 flex items-start gap-2.5 shadow-xs">
              <Trophy className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm">Gamified Path</h4>
                <p className="text-xs text-zinc-500">Streaks, gems & lives</p>
              </div>
            </div>
          </div>

          <button
            id="btn-start"
            onClick={handleStart}
            className="w-full max-w-xs inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-xl shadow-sm hover:scale-[1.01] active:scale-95 transition-all text-base duration-150 group cursor-pointer"
          >
            Get Started
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      )}

      {/* 1. CHOOSE GOAL */}
      {step === 1 && (
        <div id="step-goal" className="w-full max-w-md space-y-6 text-center animate-slide-in">
          <div className="space-y-2">
            <div className="inline-flex items-center justify-center bg-indigo-50 dark:bg-indigo-950/50 p-3 rounded-xl text-indigo-600 dark:text-indigo-400 mb-2">
              <Target className="w-8 h-8" />
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">What is your learning goal?</h2>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">How much time do you want to invest daily?</p>
          </div>

          <div className="space-y-3 pt-2">
            {[
              { type: GoalType.CASUAL, time: "5 min/day", desc: "Easy, light practice" },
              { type: GoalType.REGULAR, time: "10 min/day", desc: "Steady, regular growth" },
              { type: GoalType.SERIOUS, time: "15 min/day", desc: "High dedication progress" },
              { type: GoalType.INTENSE, time: "20 min/day", desc: "Rapid fluency mastery" }
            ].map((item) => (
              <button
                key={item.type}
                onClick={() => handleGoalSelect(item.type)}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-zinc-800 hover:border-indigo-600 bg-white dark:bg-zinc-900 transition-all text-left shadow-xs hover:shadow-sm active:scale-[0.99] group cursor-pointer"
              >
                <div>
                  <h3 className="font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                    {item.type}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{item.desc}</p>
                </div>
                <span className="bg-gray-100 dark:bg-zinc-850 text-zinc-700 dark:text-zinc-300 font-bold px-3 py-1 rounded-md text-xs group-hover:bg-indigo-600 group-hover:text-white transition-all">
                  {item.time}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. CHOOSE LANGUAGE */}
      {step === 2 && (
        <div id="step-language" className="w-full max-w-md space-y-6 text-center animate-slide-in">
          <div className="space-y-2">
            <div className="inline-flex items-center justify-center bg-indigo-50 dark:bg-indigo-950/50 p-3 rounded-xl text-indigo-600 dark:text-indigo-400 mb-2">
              <Globe className="w-8 h-8" />
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">Choose language to learn</h2>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">You can change this anytime in settings.</p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              { type: LanguageType.TAMIL, native: "தமிழ்", flag: "🇮🇳" },
              { type: LanguageType.HINDI, native: "हिन्दी", flag: "🇮🇳" },
              { type: LanguageType.SPANISH, native: "Español", flag: "🇪🇸" },
              { type: LanguageType.FRENCH, native: "Français", flag: "🇫🇷" },
              { type: LanguageType.JAPANESE, native: "日本語", flag: "🇯🇵" },
              { type: LanguageType.ENGLISH, native: "English", flag: "🇺🇸" }
            ].map((item) => (
              <button
                key={item.type}
                onClick={() => handleLanguageSelect(item.type)}
                className="flex flex-col items-center justify-center p-5 rounded-xl border border-gray-200 dark:border-zinc-800 hover:border-indigo-600 bg-white dark:bg-zinc-900 transition-all text-center shadow-xs hover:shadow-sm hover:scale-[1.01] active:scale-95 cursor-pointer"
              >
                <span className="text-3xl mb-2">{item.flag}</span>
                <span className="font-bold text-sm text-zinc-800 dark:text-zinc-100">{item.type}</span>
                <span className="text-xs text-zinc-400 dark:text-zinc-500">{item.native}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. CHOOSE LEVEL */}
      {step === 3 && (
        <div id="step-level" className="w-full max-w-md space-y-6 text-center animate-slide-in">
          <div className="space-y-2">
            <div className="inline-flex items-center justify-center bg-indigo-50 dark:bg-indigo-950/50 p-3 rounded-xl text-indigo-600 dark:text-indigo-400 mb-2">
              <Trophy className="w-8 h-8" />
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">What is your level?</h2>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">We will adjust the AI difficulty accordingly.</p>
          </div>

          <div className="space-y-3 pt-2">
            {[
              { level: UserLevel.BEGINNER, desc: "New to the language, learning basic words & greetings" },
              { level: UserLevel.INTERMEDIATE, desc: "Can form simple sentences and hold survival conversations" },
              { level: UserLevel.ADVANCED, desc: "Looking to polish grammar, fluency, and business speech" }
            ].map((item) => (
              <button
                key={item.level}
                onClick={() => handleLevelSelect(item.level)}
                className="w-full p-4 rounded-xl border border-gray-200 dark:border-zinc-800 hover:border-indigo-600 bg-white dark:bg-zinc-900 transition-all text-left shadow-xs hover:shadow-sm hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
              >
                <h3 className="font-bold text-zinc-800 dark:text-zinc-100 text-base">{item.level}</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{item.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4. CREATE ACCOUNT OR CONTINUE AS GUEST */}
      {step === 4 && (
        <div id="step-auth" className="w-full max-w-md space-y-6 animate-slide-in">
          <div className="text-center space-y-2">
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 animate-fade-in">Track Your Progress</h2>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">
              Save your streaks, earn gems, and lock in achievements.
            </p>
          </div>

          {/* Account Creation Form Card */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-xs border border-gray-200 dark:border-zinc-800 space-y-4">
            <h3 className="font-bold text-lg border-b border-gray-100 dark:border-zinc-800 pb-2 text-zinc-800 dark:text-zinc-200">
              {isSignUp ? "Create Personalized Profile" : "Log In to Veera"}
            </h3>

            {error && (
              <div className="bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs p-3 rounded-lg border border-rose-100 dark:border-rose-900/30">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmitAccount} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 block mb-1">Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg py-2.5 pl-9 pr-4 text-sm focus:outline-none focus:border-indigo-600 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 block mb-1">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg py-2.5 pl-9 pr-4 text-sm focus:outline-none focus:border-indigo-600 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 block mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg py-2.5 pl-9 pr-10 text-sm focus:outline-none focus:border-indigo-600 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg shadow-sm mt-2 transition-colors cursor-pointer text-sm"
              >
                {isSignUp ? "Sign Up & Sync Profile" : "Log In & Sync"}
              </button>
            </form>

            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 border-t border-gray-100 dark:border-zinc-850 pt-3 mt-4">
              <button 
                type="button" 
                onClick={() => setIsSignUp(!isSignUp)}
                className="hover:underline text-indigo-600 dark:text-indigo-400 font-semibold"
              >
                {isSignUp ? "Already have an account? Log In" : "Need an account? Sign Up"}
              </button>
            </div>
          </div>

          {/* Guest alternative button */}
          <div className="text-center pt-2">
            <span className="text-xs text-zinc-400 dark:text-zinc-500">Or continue offline</span>
            <button
              id="btn-guest"
              onClick={handleContinueAsGuest}
              className="w-full mt-2 bg-gray-200 dark:bg-zinc-800 hover:bg-gray-300 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 font-bold py-3 px-6 rounded-lg transition-colors text-sm cursor-pointer"
            >
              Continue as Guest
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
