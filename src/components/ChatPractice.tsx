import React, { useState, useEffect, useRef } from "react";
import { MessageCircle, Send, Sparkles, RefreshCw, Volume2, HelpCircle, ArrowRight, Compass } from "lucide-react";
import { UserProfile } from "../types";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ChatPracticeProps {
  userProfile: UserProfile;
}

const CONVERSATION_TOPICS = [
  { id: "cafe", title: "At a Local Cafe", desc: "Order a warm beverage, specify dietary requirements, and pay the tab.", icon: "☕" },
  { id: "travel", title: "Asking Directions", desc: "Find your way to the historic train station or request local taxi help.", icon: "🗺️" },
  { id: "hobby", title: "Casual Hobbies Talk", desc: "Practice sharing your favorite pastimes, sports, or books.", icon: "🎨" },
  { id: "custom", title: "Free Practice", desc: "Talk about absolutely anything on your mind with tutor Veera.", icon: "💬" }
];

export default function ChatPractice({ userProfile }: ChatPracticeProps) {
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [tutorReplying, setTutorReplying] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, tutorReplying]);

  const handleStartTopic = async (topicId: string, topicTitle: string) => {
    setActiveTopic(topicTitle);
    setLoading(true);
    setMessages([]);

    const initialSystemPrompt = `Hello! I am your Veera AI Language Tutor. Let's practice speaking ${userProfile.targetLanguage} at a ${userProfile.level} level. We are simulating a scenario: "${topicTitle}". Please start by saying hello or order something!`;

    // Try starting conversation with tutor
    try {
      const response = await fetch("/api/chat/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: `Start the conversation for topic "${topicTitle}"` }],
          language: userProfile.targetLanguage,
          level: userProfile.level,
          topic: topicTitle
        })
      });
      const data = await response.json();
      if (data.success && data.reply) {
        setMessages([{ role: "assistant", content: data.reply }]);
      } else {
        setMessages([{ role: "assistant", content: initialSystemPrompt }]);
      }
    } catch (e) {
      setMessages([{ role: "assistant", content: initialSystemPrompt }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || tutorReplying) return;

    const userMsg = userInput.trim();
    const updatedMessages = [...messages, { role: "user" as const, content: userMsg }];
    setMessages(updatedMessages);
    setUserInput("");
    setTutorReplying(true);

    try {
      const response = await fetch("/api/chat/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          language: userProfile.targetLanguage,
          level: userProfile.level,
          topic: activeTopic
        })
      });
      const data = await response.json();
      if (data.success && data.reply) {
        setMessages([...updatedMessages, { role: "assistant", content: data.reply }]);
      } else {
        setMessages([...updatedMessages, { role: "assistant", content: `I hear you! Practice is the key. Let's keep talking in ${userProfile.targetLanguage}!` }]);
      }
    } catch (error) {
      setMessages([...updatedMessages, { role: "assistant", content: `Network glitch! Let's continue practicing. Tell me more about your day in ${userProfile.targetLanguage}!` }]);
    } finally {
      setTutorReplying(false);
    }
  };

  // Play assistant voice using browser speech synthesis
  const handlePlayVoice = (text: string) => {
    const speech = new SpeechSynthesisUtterance(text);
    if (userProfile.targetLanguage === "Spanish") speech.lang = "es-ES";
    else if (userProfile.targetLanguage === "Tamil") speech.lang = "ta-IN";
    else if (userProfile.targetLanguage === "Hindi") speech.lang = "hi-IN";
    else if (userProfile.targetLanguage === "French") speech.lang = "fr-FR";
    else if (userProfile.targetLanguage === "Japanese") speech.lang = "ja-JP";
    else speech.lang = "en-US";
    window.speechSynthesis.speak(speech);
  };

  return (
    <div id="chat-practice-container" className="max-w-2xl mx-auto px-4 py-6 flex flex-col h-[78vh]">
      
      {/* Scenario / Topic Selector */}
      {!activeTopic ? (
        <div className="space-y-6 flex-1 flex flex-col justify-center animate-fade-in">
          <div className="text-center space-y-2">
            <div className="inline-flex bg-indigo-50 dark:bg-indigo-950/40 p-3.5 rounded-xl text-indigo-600 dark:text-indigo-400 mb-2">
              <Compass className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 animate-fade-in">AI Conversational Practice</h2>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-sm mx-auto">
              Master complex grammar and situational vocabulary safely through friendly chat.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {CONVERSATION_TOPICS.map((topic) => (
              <button
                key={topic.id}
                onClick={() => handleStartTopic(topic.id, topic.title)}
                className="p-5 rounded-xl border border-gray-200 dark:border-zinc-800 hover:border-indigo-600 bg-white dark:bg-zinc-900 transition-all text-left shadow-xs flex gap-4 items-start cursor-pointer"
              >
                <span className="text-3xl bg-zinc-50 dark:bg-zinc-950 p-3 rounded-lg">{topic.icon}</span>
                <div className="space-y-1">
                  <h3 className="font-bold text-zinc-800 dark:text-zinc-100">{topic.title}</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-normal">{topic.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Active Conversation Practice Flow */
        <div className="flex flex-col h-full bg-white dark:bg-zinc-900 rounded-xl shadow-xs border border-gray-200 dark:border-zinc-800 overflow-hidden flex-1">
          
          {/* Active Header */}
          <div className="bg-zinc-50 dark:bg-zinc-950/40 px-5 py-4 border-b border-gray-150 dark:border-zinc-800 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-extrabold tracking-wider uppercase">Active Scenario</span>
              <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">{activeTopic}</h3>
            </div>
            <button
              onClick={() => setActiveTopic(null)}
              className="text-xs bg-gray-150 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold px-3 py-1.5 rounded-lg cursor-pointer border border-gray-200 dark:border-zinc-700"
            >
              Change Scenario
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-full space-y-2 text-zinc-400 text-xs font-bold">
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Entering simulated cafe scenario...</span>
              </div>
            ) : (
              messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col max-w-[85%] ${
                    m.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
                  } animate-fade-in`}
                >
                  <div className={`p-3.5 rounded-xl text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-indigo-600 text-white rounded-tr-none shadow-xs"
                      : "bg-gray-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-tl-none border border-gray-150 dark:border-zinc-700 shadow-xs"
                  }`}>
                    <p>{m.content}</p>
                  </div>

                  {m.role === "assistant" && (
                    <button
                      onClick={() => handlePlayVoice(m.content)}
                      className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1 mt-1 hover:underline cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Listen Pronunciation
                    </button>
                  )}
                </div>
              ))
            )}

            {tutorReplying && (
              <div className="flex items-center gap-2 text-zinc-400 text-xs font-bold">
                <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                <span>Veera is listening & thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestion Prompt Helpers for Beginners */}
          {messages.length > 0 && messages[messages.length - 1].role === "assistant" && !tutorReplying && (
            <div className="px-4 py-2 bg-zinc-50 dark:bg-zinc-950/40 border-t border-gray-200 dark:border-zinc-800 overflow-x-auto whitespace-nowrap flex gap-2">
              {[
                "Hello!",
                "Yes, thank you.",
                "How much does this cost?",
                "Could you please speak slower?"
              ].map((phrase, idx) => (
                <button
                  key={idx}
                  onClick={() => setUserInput(phrase)}
                  className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 hover:border-indigo-600 text-xs px-3 py-1.5 rounded-lg font-bold text-zinc-600 dark:text-zinc-300 cursor-pointer shadow-xs transition-colors"
                >
                  {phrase}
                </button>
              ))}
            </div>
          )}

          {/* Text input area */}
          <form onSubmit={handleSendMessage} className="bg-zinc-50 dark:bg-zinc-950 px-4 py-3 border-t border-gray-200 dark:border-zinc-800 flex gap-2 items-center">
            <input
              type="text"
              required
              disabled={tutorReplying}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder={`Reply in ${userProfile.targetLanguage}...`}
              className="flex-1 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg py-2.5 px-4 text-sm focus:outline-none focus:border-indigo-600 transition-colors"
            />
            <button
              type="submit"
              disabled={tutorReplying || !userInput.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white p-2.5 rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}
