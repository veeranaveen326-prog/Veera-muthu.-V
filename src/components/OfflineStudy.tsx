import React, { useState } from "react";
import { Download, Check, Volume2, BookOpen, ChevronRight, Bookmark, RefreshCw } from "lucide-react";
import { UserProfile } from "../types";

interface OfflineStudyProps {
  userProfile: UserProfile;
  onDownloadMaterial: (materialId: string) => void;
}

const STUDY_PACKS = [
  {
    id: "offline_basics",
    title: "Unit 1: Foundations Guide",
    desc: "Complete grammatical rule deck, core pronunciations, and flashcards for Unit 1 lessons.",
    size: "1.2 MB",
    words: [
      { term: "Hello / Greetings", local: "Vanakkam (வணக்கம்) / Namaste (नमस्ते)", desc: "Formal gesture of respect with joined palms." },
      { term: "Thank you", local: "Nandri (நன்றி) / Dhanyavad (धन्यवाद)", desc: "Express gratitude." },
      { term: "Yes", local: "Am (ஆம்) / Haan (हाँ)", desc: "Affirmative confirmation." },
      { term: "No", local: "Illai (இல்லை) / Nahi (नहीं)", desc: "Negative stance." },
      { term: "Numbers sequence", local: "1: Onru/Ek, 2: Irandu/Do, 3: Moondru/Teen", desc: "Basic counting blocks." }
    ]
  },
  {
    id: "offline_phrases",
    title: "Unit 2: Practical Situations",
    desc: "Dining out vocabulary, airport survival terminology, and monetary transactions cheat sheet.",
    size: "2.4 MB",
    words: [
      { term: "How much?", local: "Idhu evalavu? (இது எவ்வளவு?) / Yeh kitne ka hai? (यह कितने का है?)", desc: "Ask the price of an item." },
      { term: "Water", local: "Thaneer (தண்ணீர்) / Paani (पानी)", desc: "Essential travel necessity." },
      { term: "Where is...?", local: "Engal irukiradhu? (எங்கு இருக்கிறது?) / ...kahan hai? (...कहाँ है?)", desc: "Request geographical directions." }
    ]
  }
];

export default function OfflineStudy({ userProfile, onDownloadMaterial }: OfflineStudyProps) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [activePackId, setActivePackId] = useState<string | null>(null);
  const [activeCardIdx, setActiveCardIdx] = useState<number>(0);
  const [showLocalWord, setShowLocalWord] = useState(false);

  const handleDownload = (packId: string) => {
    setDownloadingId(packId);
    setTimeout(() => {
      onDownloadMaterial(packId);
      setDownloadingId(null);
    }, 1500); // simulate fast download
  };

  const activePack = STUDY_PACKS.find(p => p.id === activePackId);

  return (
    <div id="offline-study-container" className="max-w-xl mx-auto px-4 py-6 space-y-6 animate-fade-in">
      
      {/* Title Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex bg-indigo-50 dark:bg-indigo-950/40 p-3.5 rounded-xl text-indigo-600 dark:text-indigo-400 mb-2">
          <Download className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">Offline Study Materials</h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-sm mx-auto">
          No internet? No worries! Access your downloaded study sheets, flashcards, and grammatical tips offline anytime.
        </p>
      </div>

      {activePackId && activePack ? (
        /* ACTIVE FLASHCARD MODE */
        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-gray-150 dark:border-zinc-800 pb-3">
            <div>
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-extrabold tracking-wider uppercase">Flashcard Mode</span>
              <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">{activePack.title}</h4>
            </div>
            <button
              onClick={() => {
                setActivePackId(null);
                setShowLocalWord(false);
              }}
              className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold px-3 py-1.5 rounded-lg border border-gray-200 dark:border-zinc-700 hover:bg-zinc-200 cursor-pointer"
            >
              Back to Downloads
            </button>
          </div>

          {/* Core Interactive Card */}
          <div 
            onClick={() => setShowLocalWord(!showLocalWord)}
            className="bg-zinc-50 dark:bg-zinc-950/40 border border-gray-200 dark:border-zinc-850 rounded-xl h-52 flex flex-col items-center justify-center p-6 text-center shadow-xs cursor-pointer relative transition-all active:scale-98"
          >
            <Bookmark className="absolute top-4 right-4 text-indigo-500 w-5 h-5" />

            {!showLocalWord ? (
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-indigo-600 dark:text-indigo-400 tracking-wider">English Word</span>
                <h3 className="text-2xl font-extrabold text-zinc-800 dark:text-zinc-100 font-sans">
                  {activePack.words[activeCardIdx].term}
                </h3>
                <span className="text-xs text-zinc-400 font-medium block pt-3">Click to Flip Card</span>
              </div>
            ) : (
              <div className="space-y-1 animate-fade-in">
                <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 tracking-wider">Local Translation</span>
                <h3 className="text-2xl font-extrabold text-zinc-800 dark:text-zinc-100 font-sans">
                  {activePack.words[activeCardIdx].local}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 italic max-w-sm mx-auto">
                  {activePack.words[activeCardIdx].desc}
                </p>
                <span className="text-xs text-zinc-400 font-medium block pt-3">Click to see word again</span>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs font-bold text-zinc-400">
              Card {activeCardIdx + 1} of {activePack.words.length}
            </span>

            <button
              onClick={() => {
                setShowLocalWord(false);
                setActiveCardIdx((prev) => (prev + 1) % activePack.words.length);
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 px-5 rounded-lg flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <span>Next Card</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* PACK DOWNLOAD LIST */
        <div className="space-y-3">
          {STUDY_PACKS.map((pack) => {
            const isDownloaded = userProfile.offlineMaterialsDownloaded.includes(pack.id);
            const isDownloading = downloadingId === pack.id;

            return (
              <div
                key={pack.id}
                className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 flex items-start gap-4"
              >
                <span className="text-3xl bg-zinc-50 dark:bg-zinc-950 p-3 rounded-lg border border-gray-150 dark:border-zinc-800">📚</span>

                <div className="flex-1 space-y-2">
                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">{pack.title}</h4>
                      <span className="text-[10px] text-zinc-400 font-bold">{pack.size}</span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-normal mt-1">{pack.desc}</p>
                  </div>

                  {/* Downloader Trigger button */}
                  {isDownloaded ? (
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-emerald-600 dark:text-emerald-400 text-xs font-extrabold flex items-center gap-1">
                        <Check className="w-4 h-4" /> Downloaded
                      </span>
                      <button
                        onClick={() => {
                          setActivePackId(pack.id);
                          setActiveCardIdx(0);
                        }}
                        className="bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-150 text-indigo-700 dark:text-indigo-400 text-xs font-bold px-4 py-2 rounded-lg cursor-pointer"
                      >
                        Launch Flashcards
                      </button>
                    </div>
                  ) : (
                    <button
                      disabled={isDownloading}
                      onClick={() => handleDownload(pack.id)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 text-xs font-bold py-2.5 px-5 rounded-lg flex items-center gap-1.5 shadow-xs mt-2 cursor-pointer"
                    >
                      {isDownloading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Downloading...</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          <span>Free Download</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
