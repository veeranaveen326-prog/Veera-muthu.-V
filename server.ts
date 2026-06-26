import express from "express";
import path from "path";
import dotenv from "dotenv";
import fs from "fs";
import { execSync } from "child_process";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("GEMINI_API_KEY not found in environment. AI endpoints will run in demo/fallback mode.");
}

// Robust wrapper with automatic retry and model-switching fallback
async function generateWithRetry(aiClient: GoogleGenAI, params: any, retries = 3, initialDelay = 1000): Promise<any> {
  let lastError: any = null;
  const currentParams = { ...params };
  let delay = initialDelay;
  const originalModel = currentParams.model;

  for (let i = 0; i <= retries; i++) {
    try {
      // Rotate models strategically during retries to bypass high-concurrency capacity constraints
      if (i === 0) {
        currentParams.model = originalModel;
      } else if (i === 1) {
        // Fall back to the highly stable, high-capacity, lighter gemini-3.1-flash-lite model
        currentParams.model = originalModel === "gemini-3.5-flash" ? "gemini-3.1-flash-lite" : "gemini-3.5-flash";
      } else if (i === 2) {
        // Try stable gemini-flash-latest alias
        currentParams.model = "gemini-flash-latest";
      } else {
        // Last attempt, go back to the original model selection
        currentParams.model = originalModel;
      }

      return await aiClient.models.generateContent(currentParams);
    } catch (err: any) {
      lastError = err;
      const errMsg = err.message || "";
      const errStatus = err.status || (err.error && err.error.status) || "";
      
      const isTransient = 
        errStatus === "UNAVAILABLE" || 
        errStatus === "RESOURCE_EXHAUSTED" || 
        errMsg.includes("503") || 
        errMsg.includes("429") ||
        errMsg.toLowerCase().includes("overloaded") ||
        errMsg.toLowerCase().includes("capacity") ||
        errMsg.toLowerCase().includes("busy") ||
        errMsg.toLowerCase().includes("limit");

      if (i < retries && isTransient) {
        const jitter = Math.floor(Math.random() * 300);
        const actualDelay = delay + jitter;
        
        console.warn(`Gemini call returned transient error (attempt ${i + 1}/${retries + 1}). Retrying in ${actualDelay}ms... Rotating model selection to: ${currentParams.model}. Msg: ${errMsg}`);
        
        await new Promise((resolve) => setTimeout(resolve, actualDelay));
        delay *= 1.8; // Exponential backoff scaling
      } else {
        break;
      }
    }
  }
  throw lastError;
}

// 0. APP DOWNLOAD & PACKAGING ENDPOINTS
app.get("/api/download", (req, res) => {
  try {
    const archiveName = "language_learning_app_by_veeramuthu.zip";
    const archivePath = path.join(process.cwd(), archiveName);
    
    // Remove stale file if exists
    if (fs.existsSync(archivePath)) {
      fs.unlinkSync(archivePath);
    }
    
    // Attempt using 'zip' utility
    try {
      execSync(`zip -r ${archiveName} src package.json tsconfig.json vite.config.ts server.ts index.html .env.example .gitignore metadata.json`);
      if (fs.existsSync(archivePath)) {
        res.setHeader("Content-Disposition", `attachment; filename=${archiveName}`);
        res.setHeader("Content-Type", "application/zip");
        return res.download(archivePath, archiveName, () => {
          try {
            if (fs.existsSync(archivePath)) fs.unlinkSync(archivePath);
          } catch (unlinkErr) {}
        });
      }
    } catch (zipErr) {
      console.warn("zip utility failed or not found, falling back to tar.gz:", zipErr);
    }

    // Fallback to 'tar.gz' which is always supported on Linux
    const tarName = "language_learning_app_by_veeramuthu.tar.gz";
    const tarPath = path.join(process.cwd(), tarName);
    
    if (fs.existsSync(tarPath)) {
      fs.unlinkSync(tarPath);
    }

    execSync(`tar -czf ${tarName} src package.json tsconfig.json vite.config.ts server.ts index.html .env.example .gitignore metadata.json`);
    
    if (fs.existsSync(tarPath)) {
      res.setHeader("Content-Disposition", `attachment; filename=${tarName}`);
      res.setHeader("Content-Type", "application/gzip");
      return res.download(tarPath, tarName, () => {
        try {
          if (fs.existsSync(tarPath)) fs.unlinkSync(tarPath);
        } catch (unlinkErr) {}
      });
    }

    res.status(500).send("Archiving failed. No ZIP or Tar utility succeeded.");
  } catch (err: any) {
    console.error("Download error:", err);
    res.status(500).send("Packaging error: " + (err.message || err));
  }
});

app.get("/download", (req, res) => {
  res.redirect("/api/download");
});

// 1. DYNAMIC EXERCISE GENERATOR
app.post("/api/exercises/generate", async (req, res) => {
  const { topic, language, level, score = 50 } = req.body;

  if (!ai) {
    return res.json({
      success: false,
      message: "AI engine in demo mode. Falling back to built-in exercises.",
      exercises: getFallbackExercises(topic, language, level)
    });
  }

  try {
    const prompt = `Generate 5 structured language learning exercises for a user learning "${language}" at "${level}" level, focusing on the topic/module "${topic}".
Adjust difficulty based on previous score/proficiency level of ${score}/100.
Create a variety of exercise types from:
- 'multiple-choice' (options, correct index)
- 'translate' (sentence or word to translate)
- 'fill-blank' (sentence with gap, array of options, correct option)
- 'match-pairs' (list of left and right terms to pair, maximum 4 pairs)
- 'arrange-words' (target sentence, list of scrambled words to arrange)
- 'listen-type' (word/phrase that the user should listen to and type)
- 'speak-word' (target phrase to say)
- 'true-false' (statement, correct boolean value or True/False string)

Ensure answers are fully accurate for the language (e.g., if language is Tamil, Spanish, French, Hindi, Japanese, etc. and they are learning English, or vice versa. Ensure translations are accurate). Provide clear instructions for each.`;

    const response = await generateWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an elite, professional, engaging curriculum designer for a world-class language app (like Duolingo). Return a precise JSON array of exercises matching the requested schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            exercises: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING, description: "One of: multiple-choice, translate, fill-blank, match-pairs, arrange-words, listen-type, speak-word, true-false" },
                  question: { type: Type.STRING, description: "The main text or instruction of the question" },
                  context: { type: Type.STRING, description: "Additional context, phrase, or audio text to speak" },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "For multiple choice or fill-blank options"
                  },
                  answer: { type: Type.STRING, description: "The correct answer as string (exact word, index for multiple choice, or ordered words)" },
                  scrambledWords: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "For arrange-words type, the scrambled parts"
                  },
                  pairs: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        left: { type: Type.STRING },
                        right: { type: Type.STRING }
                      }
                    },
                    description: "For match-pairs type, up to 4 key-value matchings"
                  }
                },
                required: ["id", "type", "question", "answer"]
              }
            }
          },
          required: ["exercises"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json({ success: true, exercises: data.exercises });
  } catch (error: any) {
    console.warn("AI Exercise generation transiently failed, successfully fell back to curated dataset:", error.message || error);
    res.json({
      success: false,
      message: "AI generation failed, using high-quality local cache instead.",
      exercises: getFallbackExercises(topic, language, level)
    });
  }
});

// 2. AI WRONG ANSWER EXPLAINER
app.post("/api/exercises/explain", async (req, res) => {
  const { question, userAnswer, correctAnswer, language, context = "" } = req.body;

  if (!ai) {
    return res.json({
      explanation: `Demo Mode: Always verify that the spelling matches "${correctAnswer}" exactly. Double-check grammar rules in ${language}.`
    });
  }

  try {
    const prompt = `The user is learning ${language}. They made a mistake in an exercise.
Question/Instruction: "${question}"
Additional context: "${context}"
Their incorrect answer: "${userAnswer}"
The correct answer: "${correctAnswer}"

Explain briefly and kindly (max 2-3 sentences) why their answer is incorrect and why the correct answer is indeed correct. Give a personalized grammatical tip or pronunciation hint. Keep the tone encouraging, warm, and helpful like a personal tutor. No markdown formatting like bolding or bullets, just standard plain text.`;

    const response = await generateWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a warm, supportive, and brilliant language tutor. Explain mistakes clearly in a single short paragraph."
      }
    });

    res.json({ success: true, explanation: response.text?.trim() });
  } catch (error: any) {
    console.warn("Gemini explanation transiently failed, using generic fallback:", error.message || error);
    res.json({
      success: false,
      explanation: `Remember, "${correctAnswer}" is the standard form used in ${language}. Practice makes perfect!`
    });
  }
});

// 3. AI CHAT CONVERSATION PRACTICE
app.post("/api/chat/message", async (req, res) => {
  const { messages, language, level, topic } = req.body;

  if (!ai) {
    return res.json({
      reply: `[Demo Mode AI Tutor] Nice try! I noticed you are practicing ${topic}. Let's try saying something simple in ${language} corresponding to your ${level} level!`
    });
  }

  try {
    const chatHistory = messages.map((m: any) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }]
    }));

    // Insert system instruction into the chat initiation or as part of content
    const systemInstruction = `You are an interactive, immersive language conversation tutor named Veera.
The user wants to practice speaking "${language}" at "${level}" proficiency.
The conversational setting/topic is: "${topic}".
Your goals:
1. Speak primarily in simple phrases of ${language} suited for a ${level} level.
2. If they make spelling or grammar mistakes, gently point them out or correct them.
3. Provide English translations in parentheses for complex words if necessary so they can learn.
4. Keep replies brief, inviting, and end with an easy question to keep the conversation flowing.
5. Do not use complex markdown or bullet lists. Keep it conversational.`;

    const response = await generateWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: [
        { role: "user", parts: [{ text: `Let's start our conversation. Setup instructions: ${systemInstruction}` }] },
        ...chatHistory
      ],
    });

    res.json({ success: true, reply: response.text?.trim() });
  } catch (error: any) {
    console.warn("Gemini Chat transiently failed, using elegant placeholder response:", error.message || error);
    res.json({
      success: false,
      reply: `I apologize, my neural networks are experiencing static. Let's practice saying 'Hello' or 'Thank you' in your target language in the meantime!`
    });
  }
});

// Serve dynamic fallback exercises if AI key is missing or fails
function getFallbackExercises(topic: string, language: string, level: string) {
  // Return structure matching standard exercise list
  const t = topic.toLowerCase();
  if (t.includes("greetings") || t.includes("basics")) {
    return [
      {
        id: "greet_1",
        type: "multiple-choice",
        question: `What is the most respectful greeting for 'Hello' in ${language}?`,
        options: language.toLowerCase() === "tamil" 
          ? ["Poitu Varen", "Vanakkam", "Nandri", "Epadi irukinga"]
          : ["Namaste", "Alvida", "Dhanyavad", "Haan"],
        answer: language.toLowerCase() === "tamil" ? "1" : "0", // Vanakkam is 1st index, Namaste is 0th index
      },
      {
        id: "greet_2",
        type: "translate",
        question: "Translate 'Thank you' to our target language:",
        answer: language.toLowerCase() === "tamil" ? "நன்றி" : "धन्यवाद"
      },
      {
        id: "greet_3",
        type: "fill-blank",
        question: "Choose the correct greeting for morning:",
        options: ["Kaalai Vanakkam", "Maalai Vanakkam", "Iravu Vanakkam"],
        answer: "Kaalai Vanakkam"
      },
      {
        id: "greet_4",
        type: "true-false",
        question: `True or False: 'Vanakkam' / 'Namaste' means Goodbye in this language.`,
        answer: "False"
      },
      {
        id: "greet_5",
        type: "match-pairs",
        question: "Match the following pairs:",
        pairs: [
          { left: "Hello", right: language.toLowerCase() === "tamil" ? "வணக்கம்" : "नमस्ते" },
          { left: "Thanks", right: language.toLowerCase() === "tamil" ? "நன்றி" : "धन्यवाद" },
          { left: "Yes", right: language.toLowerCase() === "tamil" ? "ஆம்" : "हाँ" },
          { left: "No", right: language.toLowerCase() === "tamil" ? "இல்லை" : "नहीं" }
        ],
        answer: "matched"
      }
    ];
  } else if (t.includes("numbers")) {
    return [
      {
        id: "num_1",
        type: "multiple-choice",
        question: `What is the number 'One' in ${language}?`,
        options: language.toLowerCase() === "tamil" ? ["Onru", "Irandu", "Moondru", "Naangu"] : ["Ek", "Do", "Teen", "Chaar"],
        answer: "0"
      },
      {
        id: "num_2",
        type: "translate",
        question: `Translate the number 'Two' into ${language} characters:`,
        answer: language.toLowerCase() === "tamil" ? "இரண்டு" : "दो"
      },
      {
        id: "num_3",
        type: "fill-blank",
        question: "Complete the sequence: Onru, Irandu, _____, Naangu",
        options: ["Moondru", "Aindhu", "Aaru"],
        answer: "Moondru"
      },
      {
        id: "num_4",
        type: "true-false",
        question: `True or False: 'Moondru' or 'Teen' means Three.`,
        answer: "True"
      },
      {
        id: "num_5",
        type: "arrange-words",
        question: "Arrange these numbers in ascending order:",
        scrambledWords: ["Irandu", "Onru", "Moondru"],
        answer: "Onru Irandu Moondru"
      }
    ];
  }

  // Generic backup fallback
  return [
    {
      id: "gen_1",
      type: "multiple-choice",
      question: `What is 'Hello' in ${language}?`,
      options: ["Vanakkam / Namaste", "Goodbye", "Excuse me", "Sorry"],
      answer: "0"
    },
    {
      id: "gen_2",
      type: "translate",
      question: `Translate 'Yes' to ${language}:`,
      answer: language.toLowerCase() === "tamil" ? "ஆம்" : "हाँ"
    },
    {
      id: "gen_3",
      type: "true-false",
      question: `Is learning ${language} a great superpower?`,
      answer: "True"
    }
  ];
}

// Vite and Static assets middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Veera server running on http://localhost:${PORT}`);
  });
}

startServer();
