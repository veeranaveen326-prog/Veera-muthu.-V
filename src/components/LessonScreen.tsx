import React, { useState, useEffect, useRef } from "react";
import { 
  Volume2, Mic, ArrowRight, CheckCircle2, XCircle, RotateCcw, 
  Sparkles, Award, Zap, Heart, AlertCircle, HelpCircle, RefreshCw 
} from "lucide-react";
import { Exercise, Lesson, UserProfile, UserStats } from "../types";
import { getFallbackExercisesForLesson } from "../data/lessonsData";

interface LessonScreenProps {
  lesson: Lesson;
  userProfile: UserProfile;
  onLessonFinished: (xpEarned: number, gemsEarned: number, finalLives: number) => void;
  onCancel: () => void;
}

export default function LessonScreen({ lesson, userProfile, onLessonFinished, onCancel }: LessonScreenProps) {
  const [loading, setLoading] = useState(true);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [textAnswer, setTextAnswer] = useState("");
  const [matchSelected, setMatchSelected] = useState<{ side: "left" | "right", value: string } | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]); // values of matched left items
  const [scrambledSelected, setScrambledSelected] = useState<string[]>([]);
  const [livesRemaining, setLivesRemaining] = useState(userProfile.stats.lives);
  
  // Speed Challenge Timers
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [isSpeedChallenge, setIsSpeedChallenge] = useState(false);

  // Recognition state for Speak The Word
  const [isListening, setIsListening] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState("");

  // Feedback State
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [loadingExplanation, setLoadingExplanation] = useState(false);

  // XP accumulation
  const [earnedXp, setEarnedXp] = useState(0);
  const [perfectBonus, setPerfectBonus] = useState(true);

  // Audio Context for feedback sound effects (strictly localized)
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    fetchExercises();
  }, [lesson]);

  // Handle countdown for Speed Challenge
  useEffect(() => {
    if (!isSpeedChallenge || loading || isAnswered) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleCheckAnswer(); // auto check if time runs out
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isSpeedChallenge, loading, isAnswered, currentIndex]);

  const fetchExercises = async () => {
    setLoading(true);
    try {
      // Attempt backend AI generation
      const response = await fetch("/api/exercises/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: lesson.title,
          language: userProfile.targetLanguage,
          level: userProfile.level,
          score: userProfile.stats.totalXp > 100 ? 80 : 50,
        }),
      });
      const data = await response.json();
      if (data.success && data.exercises && data.exercises.length > 0) {
        setExercises(data.exercises);
      } else {
        // Fallback to high-quality precompiled dataset
        setExercises(getFallbackExercisesForLesson(lesson.id, userProfile.targetLanguage));
      }
    } catch (err) {
      console.warn("Could not retrieve AI exercises, using high-quality curated pool.");
      setExercises(getFallbackExercisesForLesson(lesson.id, userProfile.targetLanguage));
    } finally {
      setLoading(false);
    }
  };

  // Synthesize sounds dynamically using raw Web Audio API to prevent heavy assets loading
  const playSound = (type: "correct" | "incorrect") => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === "correct") {
        // Celebratory double-beep (major triad hint)
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        osc.start();
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
        osc.stop(ctx.currentTime + 0.25);
      } else {
        // Lower dramatic buzz sound
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {
      console.log("Audio synthesis disabled or blocked by browser permissions.");
    }
  };

  const currentExercise: Exercise | undefined = exercises[currentIndex];

  // TTS Voice Synthesis
  const handlePlayTts = () => {
    if (!currentExercise) return;
    const utteranceText = currentExercise.context || currentExercise.question;
    const utterance = new SpeechSynthesisUtterance(utteranceText);
    // Find matching language voice
    if (userProfile.targetLanguage === "Spanish") utterance.lang = "es-ES";
    else if (userProfile.targetLanguage === "Tamil") utterance.lang = "ta-IN";
    else if (userProfile.targetLanguage === "Hindi") utterance.lang = "hi-IN";
    else if (userProfile.targetLanguage === "French") utterance.lang = "fr-FR";
    else if (userProfile.targetLanguage === "Japanese") utterance.lang = "ja-JP";
    else utterance.lang = "en-US";

    window.speechSynthesis.speak(utterance);
  };

  // Speech Recognition wrapper for "Speak the Word" exercises
  const startSpeechRecognition = () => {
    const SpeechRecObj = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecObj) {
      alert("Speech recognition is not supported in this browser. Please type the answer or click bypass.");
      return;
    }

    const rec = new SpeechRecObj();
    rec.continuous = false;
    rec.interimResults = false;
    
    if (userProfile.targetLanguage === "Spanish") rec.lang = "es-ES";
    else if (userProfile.targetLanguage === "Tamil") rec.lang = "ta-IN";
    else if (userProfile.targetLanguage === "Hindi") rec.lang = "hi-IN";
    else if (userProfile.targetLanguage === "French") rec.lang = "fr-FR";
    else if (userProfile.targetLanguage === "Japanese") rec.lang = "ja-JP";
    else rec.lang = "en-US";

    rec.onstart = () => {
      setIsListening(true);
      setSpokenTranscript("");
    };

    rec.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setSpokenTranscript(transcript);
      setTextAnswer(transcript);
    };

    rec.onerror = (e: any) => {
      console.error(e);
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    rec.start();
  };

  // Handles individual matching operations in "match-pairs"
  const handleMatchSelect = (side: "left" | "right", val: string) => {
    if (!currentExercise || !currentExercise.pairs) return;

    if (!matchSelected) {
      setMatchSelected({ side, value: val });
    } else {
      // We have a selection already. Let's compare
      const prev = matchSelected;
      setMatchSelected(null);

      if (prev.side === side) {
        // Same side change selection
        setMatchSelected({ side, value: val });
        return;
      }

      // Check if they match in the list of pairs
      const leftVal = prev.side === "left" ? prev.value : val;
      const rightVal = prev.side === "right" ? prev.value : val;

      const isMatched = currentExercise.pairs.some(
        p => p.left === leftVal && p.right === rightVal
      );

      if (isMatched) {
        setMatchedPairs([...matchedPairs, leftVal]);
        // Synthesize nice soft double beep for partial correct
        playSound("correct");
      } else {
        // Buzz sound for incorrect match
        playSound("incorrect");
      }
    }
  };

  // Scrambled word builder clickers
  const handleScrambledClick = (word: string) => {
    if (scrambledSelected.includes(word)) {
      setScrambledSelected(scrambledSelected.filter(w => w !== word));
    } else {
      setScrambledSelected([...scrambledSelected, word]);
    }
  };

  const handleCheckAnswer = async () => {
    if (!currentExercise) return;

    let correct = false;
    let userResponse = "";

    // 1. Evaluate based on type
    if (currentExercise.type === "multiple-choice") {
      correct = selectedOption === currentExercise.answer;
      userResponse = selectedOption ? currentExercise.options?.[parseInt(selectedOption)] || "" : "No option selected";
    } else if (currentExercise.type === "translate" || currentExercise.type === "listen-type" || currentExercise.type === "speak-word") {
      userResponse = textAnswer.trim();
      const cleanAnswer = currentExercise.answer.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").trim();
      const cleanUser = userResponse.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").trim();
      correct = cleanUser === cleanAnswer || cleanAnswer.includes(cleanUser) && cleanUser.length > 2;
    } else if (currentExercise.type === "fill-blank") {
      correct = textAnswer.toLowerCase().trim() === currentExercise.answer.toLowerCase().trim() || selectedOption === currentExercise.answer;
      userResponse = textAnswer || selectedOption || "";
    } else if (currentExercise.type === "true-false") {
      correct = selectedOption?.toLowerCase() === currentExercise.answer.toLowerCase();
      userResponse = selectedOption || "";
    } else if (currentExercise.type === "arrange-words") {
      const assembled = scrambledSelected.join(" ");
      userResponse = assembled;
      correct = assembled.toLowerCase().trim() === currentExercise.answer.toLowerCase().trim();
    } else if (currentExercise.type === "match-pairs") {
      // Checked incrementally. Checked final correct if all elements matched
      correct = matchedPairs.length === (currentExercise.pairs?.length || 0);
      userResponse = `${matchedPairs.length} matches completed`;
    }

    setIsCorrect(correct);
    setIsAnswered(true);

    if (correct) {
      playSound("correct");
      setEarnedXp(prev => prev + 10);
    } else {
      playSound("incorrect");
      setPerfectBonus(false);
      setLivesRemaining(prev => Math.max(0, prev - 1));

      // Fetch AI explanation
      setLoadingExplanation(true);
      try {
        const res = await fetch("/api/exercises/explain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: currentExercise.question,
            context: currentExercise.context,
            userAnswer: userResponse,
            correctAnswer: currentExercise.answer,
            language: userProfile.targetLanguage
          })
        });
        const explanationData = await res.json();
        setAiExplanation(explanationData.explanation || null);
      } catch (e) {
        console.warn("Could not fetch AI error analysis.", e);
      } finally {
        setLoadingExplanation(false);
      }
    }
  };

  const handleNextQuestion = () => {
    // Check if user has run out of hearts
    if (livesRemaining <= 0) {
      // Terminate lesson immediately with 0 XP or partial XP
      onLessonFinished(Math.round(earnedXp / 2), 0, 0);
      return;
    }

    // Reset exercise state
    setSelectedOption(null);
    setTextAnswer("");
    setMatchSelected(null);
    setMatchedPairs([]);
    setScrambledSelected([]);
    setIsAnswered(false);
    setAiExplanation(null);
    setSpokenTranscript("");

    if (currentIndex + 1 < exercises.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Completed last exercise! Calculate bonus gems
      const finalXp = earnedXp + (perfectBonus ? 15 : 5); // perfect bonus XP
      const finalGems = perfectBonus ? 30 : 10; // gem reward!
      onLessonFinished(finalXp, finalGems, livesRemaining);
    }
  };

  if (loading) {
    return (
      <div id="lesson-loading" className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <RefreshCw className="w-12 h-12 text-indigo-600 dark:text-indigo-400 animate-spin" />
        <h3 className="font-bold text-xl">Compiling dynamic study session...</h3>
        <p className="text-sm text-zinc-500 max-w-xs">Veera AI is tailoring perfect challenges for your current level and past scores.</p>
      </div>
    );
  }

  if (exercises.length === 0 || !currentExercise) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500" />
        <h3 className="font-bold text-xl">Session Error</h3>
        <p className="text-zinc-500 text-sm max-w-sm">We couldn't load questions for this lesson right now.</p>
        <button onClick={onCancel} className="bg-zinc-200 dark:bg-zinc-800 font-bold px-6 py-2 rounded-xl text-sm">
          Return to Dashboard
        </button>
      </div>
    );
  }

  const progressPercent = Math.round((currentIndex / exercises.length) * 100);

  return (
    <div id="lesson-screen-container" className="max-w-xl mx-auto px-4 py-6 flex flex-col min-h-[85vh] justify-between">
      
      {/* 1. Header with custom progress bars & hearts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <button 
            onClick={onCancel}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 font-sans font-bold text-sm"
          >
            Quit
          </button>

          {/* Progress Bar */}
          <div className="flex-1 max-w-xs bg-zinc-200 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-indigo-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Hearts & Status indicators */}
          <div className="flex items-center gap-1.5 text-rose-500 font-bold text-sm">
            <Heart className="w-5 h-5 fill-rose-500 animate-pulse" />
            <span>{livesRemaining}</span>
          </div>
        </div>

        {/* Current Lesson Badge */}
        <div className="bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/30 rounded-xl p-3 flex items-center justify-between">
          <div>
            <span className="text-xs text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider">Active Practice</span>
            <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">{lesson.title}</h3>
          </div>
          <div className="flex items-center gap-1.5 bg-indigo-500 text-white rounded-lg px-2.5 py-1 text-xs font-bold">
            <Zap className="w-3.5 h-3.5 fill-white" />
            <span>+10 XP / match</span>
          </div>
        </div>
      </div>

      {/* 2. Interactive Interactive Canvas */}
      <div className="flex-1 my-8 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-500 shrink-0" />
            <h2 className="text-lg font-extrabold tracking-tight md:text-xl text-zinc-900 dark:text-zinc-100">
              {currentExercise.question}
            </h2>
          </div>
          
          {/* TTS trigger button if valid phrase */}
          {["multiple-choice", "translate", "listen-type", "speak-word"].includes(currentExercise.type) && (
            <button
              onClick={handlePlayTts}
              className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold bg-indigo-50 dark:bg-indigo-950/20 px-3 py-1.5 rounded-lg cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              Listen Pronunciation
            </button>
          )}
        </div>

        {/* Dynamic renders based on type */}

        {/* MULTIPLE CHOICE */}
        {currentExercise.type === "multiple-choice" && currentExercise.options && (
          <div className="space-y-2.5">
            {currentExercise.options.map((option, idx) => (
              <button
                key={idx}
                disabled={isAnswered}
                onClick={() => setSelectedOption(idx.toString())}
                className={`w-full p-4 rounded-xl border text-left transition-all font-medium text-sm flex items-center justify-between cursor-pointer ${
                  selectedOption === idx.toString()
                    ? "border-indigo-600 bg-indigo-50/40 dark:border-indigo-400 dark:bg-indigo-950/20"
                    : "border-gray-200 dark:border-zinc-800 hover:border-indigo-600"
                }`}
              >
                <span className="text-zinc-800 dark:text-zinc-200">{option}</span>
                <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-2 py-1 rounded-md font-bold">
                  Option {idx + 1}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* TRANSLATE / LISTEN & TYPE */}
        {(currentExercise.type === "translate" || currentExercise.type === "listen-type") && (
          <div className="space-y-3">
            <textarea
              disabled={isAnswered}
              value={textAnswer}
              onChange={(e) => setTextAnswer(e.target.value)}
              placeholder="Type your translation here..."
              className="w-full bg-zinc-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-4 text-sm focus:outline-none focus:border-indigo-600 transition-colors h-28"
            />
          </div>
        )}

        {/* SPEAK THE WORD (MIC) */}
        {currentExercise.type === "speak-word" && (
          <div className="flex flex-col items-center justify-center p-6 bg-zinc-50 dark:bg-zinc-900 border border-dashed border-gray-200 dark:border-zinc-800 rounded-xl space-y-4">
            <span className="text-xs text-zinc-500">Read and speak this phrase into your mic:</span>
            <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400">"{currentExercise.context || currentExercise.answer}"</p>
            
            <button
              type="button"
              onClick={startSpeechRecognition}
              className={`p-6 rounded-full transition-all ${
                isListening 
                  ? "bg-rose-500 text-white animate-ping" 
                  : "bg-indigo-600 text-white hover:scale-102"
              } cursor-pointer`}
            >
              <Mic className="w-8 h-8" />
            </button>
            <span className="text-[10px] font-bold text-zinc-400">
              {isListening ? "Listening closely... Speak now!" : "Click mic button to start speaking"}
            </span>

            {spokenTranscript && (
              <div className="w-full p-3 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg text-center text-sm">
                <span className="text-xs text-zinc-400 block mb-1">We heard:</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">"{spokenTranscript}"</span>
              </div>
            )}
          </div>
        )}

        {/* FILL IN THE BLANK */}
        {currentExercise.type === "fill-blank" && (
          <div className="space-y-4">
            <div className="p-4 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-gray-150 dark:border-zinc-800 text-center text-base font-bold text-zinc-800 dark:text-zinc-100">
              {currentExercise.question.includes("____") 
                ? currentExercise.question 
                : `${currentExercise.question} (Fill standard phrase)`}
            </div>

            {currentExercise.options ? (
              <div className="grid grid-cols-2 gap-3">
                {currentExercise.options.map((option, idx) => (
                  <button
                    key={idx}
                    disabled={isAnswered}
                    onClick={() => {
                      setSelectedOption(option);
                      setTextAnswer(option);
                    }}
                    className={`p-4 rounded-lg border font-bold text-sm transition-all text-center cursor-pointer ${
                      selectedOption === option 
                        ? "border-indigo-600 bg-indigo-50/50 dark:border-indigo-400 dark:bg-indigo-950/40" 
                        : "border-gray-200 dark:border-zinc-800 hover:border-indigo-600"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            ) : (
              <input
                type="text"
                disabled={isAnswered}
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
                placeholder="Fill in the missing word"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg py-3 px-4 text-center focus:outline-none focus:border-indigo-600 text-sm"
              />
            )}
          </div>
        )}

        {/* TRUE OR FALSE */}
        {currentExercise.type === "true-false" && (
          <div className="grid grid-cols-2 gap-4">
            {["True", "False"].map((option) => (
              <button
                key={option}
                disabled={isAnswered}
                onClick={() => setSelectedOption(option)}
                className={`p-6 rounded-xl border font-bold text-lg transition-all text-center cursor-pointer ${
                  selectedOption === option 
                    ? option === "True" 
                      ? "border-emerald-500 bg-emerald-50/50 dark:border-emerald-500 dark:bg-emerald-950/20 text-emerald-600"
                      : "border-rose-500 bg-rose-50/50 dark:border-rose-500 dark:bg-rose-950/20 text-rose-600"
                    : "border-gray-200 dark:border-zinc-800 hover:border-indigo-600"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        )}

        {/* ARRANGE WORDS (SCRAMBLED) */}
        {currentExercise.type === "arrange-words" && currentExercise.scrambledWords && (
          <div className="space-y-4">
            {/* Word Assembly Area */}
            <div className="min-h-[70px] bg-zinc-50 dark:bg-zinc-950 border border-dashed border-gray-200 dark:border-zinc-800 rounded-xl p-4 flex flex-wrap gap-2 items-center justify-center">
              {scrambledSelected.length === 0 ? (
                <span className="text-zinc-400 text-xs">Click words below to assemble translation</span>
              ) : (
                scrambledSelected.map((word, idx) => (
                  <button
                    key={idx}
                    disabled={isAnswered}
                    onClick={() => handleScrambledClick(word)}
                    className="bg-indigo-600 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-transform hover:scale-95 cursor-pointer"
                  >
                    {word}
                  </button>
                ))
              )}
            </div>

            {/* Scrambled Parts pool */}
            <div className="flex flex-wrap gap-2 justify-center pt-2">
              {currentExercise.scrambledWords.map((word, idx) => {
                const isUsed = scrambledSelected.includes(word);
                return (
                  <button
                    key={idx}
                    disabled={isAnswered || isUsed}
                    onClick={() => handleScrambledClick(word)}
                    className={`font-semibold px-4 py-2 rounded-lg border border-gray-200 dark:border-zinc-800 text-xs bg-white dark:bg-zinc-900 transition-all cursor-pointer ${
                      isUsed ? "opacity-30 cursor-not-allowed" : "hover:border-indigo-600"
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* MATCH PAIRS */}
        {currentExercise.type === "match-pairs" && currentExercise.pairs && (
          <div className="space-y-4">
            <span className="text-xs text-zinc-500 dark:text-zinc-400 block text-center">
              Select a term on the left and match it to its translation on the right!
            </span>
            <div className="grid grid-cols-2 gap-4">
              {/* Left Column */}
              <div className="space-y-2">
                {currentExercise.pairs.map((pair) => {
                  const isAlreadyMatched = matchedPairs.includes(pair.left);
                  const isCurrentSelection = matchSelected?.side === "left" && matchSelected.value === pair.left;
                  
                  return (
                    <button
                      key={pair.left}
                      disabled={isAnswered || isAlreadyMatched}
                      onClick={() => handleMatchSelect("left", pair.left)}
                      className={`w-full p-3 rounded-lg border text-center text-xs font-bold transition-all cursor-pointer ${
                        isAlreadyMatched
                          ? "border-emerald-500 bg-emerald-50/50 dark:border-emerald-500 dark:bg-emerald-950/20 text-emerald-600 line-through opacity-60"
                          : isCurrentSelection
                            ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700"
                            : "border-gray-200 dark:border-zinc-800 hover:border-indigo-600"
                      }`}
                    >
                      {pair.left}
                    </button>
                  );
                })}
              </div>

              {/* Right Column */}
              <div className="space-y-2">
                {currentExercise.pairs.map((pair) => {
                  // Find if this right value belongs to an already matched left
                  const rightValue = pair.right;
                  const isAlreadyMatched = matchedPairs.some(
                    leftKey => currentExercise.pairs?.find(p => p.left === leftKey)?.right === rightValue
                  );
                  const isCurrentSelection = matchSelected?.side === "right" && matchSelected.value === rightValue;

                  return (
                    <button
                      key={rightValue}
                      disabled={isAnswered || isAlreadyMatched}
                      onClick={() => handleMatchSelect("right", rightValue)}
                      className={`w-full p-3 rounded-lg border text-center text-xs font-bold transition-all cursor-pointer ${
                        isAlreadyMatched
                          ? "border-emerald-500 bg-emerald-50/50 dark:border-emerald-500 dark:bg-emerald-950/20 text-emerald-600 line-through opacity-60"
                          : isCurrentSelection
                            ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700"
                            : "border-gray-200 dark:border-zinc-800 hover:border-indigo-600"
                      }`}
                    >
                      {rightValue}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* 3. Interactive feedback card & Action Footer */}
      <div className="space-y-4">
        
        {/* Answer verification feedback box */}
        {isAnswered && (
          <div className={`p-4 rounded-xl border animate-bounce-short space-y-2 ${
            isCorrect 
              ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-900/40 dark:text-emerald-400" 
              : "bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/30 dark:border-rose-900/40 dark:text-rose-400"
          }`}>
            <div className="flex items-center gap-2">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-100 dark:fill-emerald-950" />
                  <span className="font-extrabold text-sm">Great job! 🎉 +10 XP</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-rose-500 fill-rose-100 dark:fill-rose-950" />
                  <span className="font-extrabold text-sm">Let's review this!</span>
                </>
              )}
            </div>

            {/* If incorrect, show correct answer clearly */}
            {!isCorrect && (
              <div className="text-xs space-y-1 bg-white/60 dark:bg-zinc-950/40 p-2.5 rounded-lg border border-gray-150 dark:border-zinc-800/50 mt-1">
                <span className="font-bold text-zinc-500 dark:text-zinc-400">Correct Answer:</span>
                <p className="font-extrabold text-xs text-zinc-800 dark:text-zinc-200">{currentExercise.answer}</p>
              </div>
            )}

            {/* AI tutor response or explainer */}
            {!isCorrect && (
              <div className="text-[11px] pt-1 border-t border-gray-150 dark:border-zinc-800/80 mt-2">
                <span className="font-extrabold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block mb-1">Veera AI Explainer:</span>
                {loadingExplanation ? (
                  <div className="flex items-center gap-1.5 text-zinc-400">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing grammar patterns...</span>
                  </div>
                ) : (
                  <p className="italic text-zinc-600 dark:text-zinc-300 font-medium leading-relaxed">
                    {aiExplanation || `Remember, "${currentExercise.answer}" is the precise standard form in ${userProfile.targetLanguage}.`}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Core button actions */}
        <div className="flex gap-3">
          {!isAnswered ? (
            <button
              id="btn-check-answer"
              onClick={handleCheckAnswer}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3.5 rounded-lg shadow-xs transition-colors text-sm cursor-pointer"
            >
              Check Answer
            </button>
          ) : (
            <button
              id="btn-next"
              onClick={handleNextQuestion}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3.5 rounded-lg shadow-xs transition-colors flex items-center justify-center gap-2 text-sm cursor-pointer"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

    </div>
  );
}
