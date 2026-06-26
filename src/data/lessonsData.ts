import { Unit, ShopItem, Achievement, LeaderboardUser, Exercise } from "../types";

export const units: Unit[] = [
  {
    id: "unit_1",
    title: "Unit 1: Basics & Foundations",
    description: "Master the building blocks of communication: greetings, core numbers, colors, and key family terminology.",
    lessons: [
      { id: "lesson_1", unitId: "unit_1", title: "Greetings", description: "Hello, goodbye, and common courteous greetings", xpAward: 20 },
      { id: "lesson_2", unitId: "unit_1", title: "Numbers", description: "Counting from 1 to 10 with easy sequences", xpAward: 20 },
      { id: "lesson_3", unitId: "unit_1", title: "Colors & Descriptors", description: "Identify basic shades and high-use adjectives", xpAward: 25 },
      { id: "lesson_4", unitId: "unit_1", title: "Family Terminology", description: "Introduce parents, siblings, and immediate relatives", xpAward: 25 },
    ]
  },
  {
    id: "unit_2",
    title: "Unit 2: Daily Practical Phrases",
    description: "Engage in typical day-to-day interactions: culinary dining, transit travel, and standard public dialogues.",
    lessons: [
      { id: "lesson_5", unitId: "unit_2", title: "Food & Dining", description: "Ordering at a restaurant, naming common meals", xpAward: 30 },
      { id: "lesson_6", unitId: "unit_2", title: "Transit & Travel", description: "Asking for directions, ticketing vocabulary", xpAward: 30 },
      { id: "lesson_7", unitId: "unit_2", title: "Shopping & Commerce", description: "Currency, prices, and purchasing interactions", xpAward: 35 },
      { id: "lesson_8", unitId: "unit_2", title: "Socializing", description: "Making new friends and sharing casual hobbies", xpAward: 35 },
    ]
  }
];

export const shopItems: ShopItem[] = [
  {
    id: "heart_refill",
    name: "Heart Refill",
    description: "Instantly replenish your life counter back to the maximum of 5 Hearts.",
    cost: 150,
    icon: "❤️",
    type: "heart"
  },
  {
    id: "streak_freeze",
    name: "Streak Freeze",
    description: "Keeps your daily practice streak alive even if you miss an entire day.",
    cost: 300,
    icon: "🧊",
    type: "streak-freeze"
  },
  {
    id: "golden_avatar",
    name: "Golden Armor",
    description: "A gorgeous, glittering gold visual border around your dashboard profile picture.",
    cost: 500,
    icon: "👑",
    type: "outfit"
  },
  {
    id: "offline_basics",
    name: "Offline Unit 1 Pack",
    description: "Full study guide, offline vocabulary cards, and sample exercises downloaded locally.",
    cost: 200,
    icon: "📥",
    type: "material"
  }
];

export const initialAchievements: Achievement[] = [
  {
    id: "first_steps",
    title: "First Steps",
    description: "Successfully complete your very first interactive language lesson.",
    icon: "🎯",
    xpAward: 50,
    targetValue: 1,
    currentValue: 0,
    completed: false
  },
  {
    id: "streak_master_3",
    title: "Unstoppable Force",
    description: "Reach a solid 3-day language learning practice streak.",
    icon: "🔥",
    xpAward: 100,
    targetValue: 3,
    currentValue: 0,
    completed: false
  },
  {
    id: "gem_collector_500",
    title: "Gem Hoarder",
    description: "Earn a cumulative total of 500 sparkling Gems.",
    icon: "💎",
    xpAward: 150,
    targetValue: 500,
    currentValue: 120,
    completed: false
  },
  {
    id: "perfect_score",
    title: "Flawless Execution",
    description: "Achieve a perfect 100% score on any interactive lesson challenge.",
    icon: "✨",
    xpAward: 100,
    targetValue: 1,
    currentValue: 0,
    completed: false
  }
];

export const mockLeaderboards: { [leagueName: string]: LeaderboardUser[] } = {
  "Bronze": [
    { name: "Rahul Sharma", xp: 140, avatarColor: "bg-red-400", currentLeague: "Bronze" },
    { name: "Elena Rostova", xp: 120, avatarColor: "bg-purple-400", currentLeague: "Bronze" },
    { name: "Yuki Tanaka", xp: 90, avatarColor: "bg-teal-400", currentLeague: "Bronze" },
    { name: "User (You)", xp: 0, avatarColor: "bg-blue-500", currentLeague: "Bronze", isCurrentUser: true },
    { name: "Lucas Dupont", xp: 50, avatarColor: "bg-amber-400", currentLeague: "Bronze" },
    { name: "Sophia Miller", xp: 30, avatarColor: "bg-pink-400", currentLeague: "Bronze" }
  ],
  "Silver": [
    { name: "Vikram Naidu", xp: 380, avatarColor: "bg-indigo-400", currentLeague: "Silver" },
    { name: "Anjali Gupta", xp: 310, avatarColor: "bg-yellow-400", currentLeague: "Silver" },
    { name: "John Doe", xp: 280, avatarColor: "bg-green-400", currentLeague: "Silver" },
    { name: "User (You)", xp: 0, avatarColor: "bg-blue-500", currentLeague: "Silver", isCurrentUser: true },
    { name: "Chloe Smith", xp: 210, avatarColor: "bg-rose-400", currentLeague: "Silver" },
    { name: "Suresh Kumar", xp: 150, avatarColor: "bg-orange-400", currentLeague: "Silver" }
  ],
  "Gold": [
    { name: "Amit Patel", xp: 820, avatarColor: "bg-emerald-400", currentLeague: "Gold" },
    { name: "Priya Nair", xp: 750, avatarColor: "bg-violet-400", currentLeague: "Gold" },
    { name: "User (You)", xp: 0, avatarColor: "bg-blue-500", currentLeague: "Gold", isCurrentUser: true },
    { name: "Kenji Sato", xp: 680, avatarColor: "bg-cyan-400", currentLeague: "Gold" },
    { name: "Marie Dubois", xp: 620, avatarColor: "bg-fuchsia-400", currentLeague: "Gold" },
    { name: "Carlos Perez", xp: 540, avatarColor: "bg-lime-400", currentLeague: "Gold" }
  ],
  "Diamond": [
    { name: "Veera Champion", xp: 1850, avatarColor: "bg-amber-500", currentLeague: "Diamond" },
    { name: "Rajesh Koothra", xp: 1520, avatarColor: "bg-purple-500", currentLeague: "Diamond" },
    { name: "Sita Raman", xp: 1240, avatarColor: "bg-pink-500", currentLeague: "Diamond" },
    { name: "User (You)", xp: 0, avatarColor: "bg-blue-500", currentLeague: "Diamond", isCurrentUser: true },
    { name: "Arthur Pendragon", xp: 1120, avatarColor: "bg-orange-500", currentLeague: "Diamond" },
    { name: "Haruto Suzuki", xp: 950, avatarColor: "bg-teal-500", currentLeague: "Diamond" }
  ]
};

// Beautiful high-quality fallback questions mapping
export const fallbackExercisesMap: { [lessonId: string]: { [lang: string]: Exercise[] } } = {
  "lesson_1": {
    "Tamil": [
      {
        id: "l1_q1",
        type: "multiple-choice",
        question: "Select the most respectful translation of 'Hello' in Tamil:",
        options: ["Poitu Varen (போயிட்டு வரேன்)", "Vanakkam (வணக்கம்)", "Nandri (நன்றி)", "Nalama (நலமா)"],
        answer: "1",
        context: "Greetings"
      },
      {
        id: "l1_q2",
        type: "translate",
        question: "Translate 'Thank you' to Tamil characters:",
        answer: "நன்றி",
        context: "Nandri"
      },
      {
        id: "l1_q3",
        type: "fill-blank",
        question: "How do you ask 'How are you?' in Tamil? Fill in the blank: ____ irukinga?",
        options: ["Nandri", "Epadi", "Am", "Illai"],
        answer: "Epadi",
        context: "Epadi irukinga? (எப்படி இருக்கீங்க?)"
      },
      {
        id: "l1_q4",
        type: "true-false",
        question: "Does 'Illai' mean 'Yes' in Tamil?",
        answer: "False",
        context: "Illai (இல்லை) means No"
      },
      {
        id: "l1_q5",
        type: "match-pairs",
        question: "Match the English greetings with Tamil greetings:",
        pairs: [
          { left: "Hello", right: "வணக்கம்" },
          { left: "Thanks", right: "நன்றி" },
          { left: "Yes", right: "ஆம்" },
          { left: "No", right: "இல்லை" }
        ],
        answer: "matched"
      }
    ],
    "Hindi": [
      {
        id: "l1_h_q1",
        type: "multiple-choice",
        question: "Select the correct translation of 'Hello' in Hindi:",
        options: ["Alvida (अलविदा)", "Namaste (नमस्ते)", "Dhanyavad (धन्यवाद)", "Haan (हाँ)"],
        answer: "1",
        context: "Greetings"
      },
      {
        id: "l1_h_q2",
        type: "translate",
        question: "Translate 'Thank you' to Hindi characters:",
        answer: "धन्यवाद",
        context: "Dhanyavad"
      },
      {
        id: "l1_h_q3",
        type: "fill-blank",
        question: "How do you say 'Yes' in Hindi? Fill in the blank: ____",
        options: ["Nahi", "Haan", "Alvida"],
        answer: "Haan"
      },
      {
        id: "l1_h_q4",
        type: "true-false",
        question: "Does 'Alvida' mean 'Goodbye' in Hindi?",
        answer: "True"
      },
      {
        id: "l1_h_q5",
        type: "match-pairs",
        question: "Match the English greetings with Hindi greetings:",
        pairs: [
          { left: "Hello", right: "नमस्ते" },
          { left: "Thanks", right: "धन्यवाद" },
          { left: "Yes", right: "हाँ" },
          { left: "No", right: "नहीं" }
        ],
        answer: "matched"
      }
    ],
    "Spanish": [
      {
        id: "l1_s_q1",
        type: "multiple-choice",
        question: "What is the common word for 'Hello' in Spanish?",
        options: ["Adiós", "Gracias", "Hola", "Por favor"],
        answer: "2"
      },
      {
        id: "l1_s_q2",
        type: "translate",
        question: "Translate 'Thank you' into Spanish:",
        answer: "Gracias"
      },
      {
        id: "l1_s_q3",
        type: "fill-blank",
        question: "Complete: 'Good morning' in Spanish is 'Buenos ____'",
        options: ["tardes", "días", "noches"],
        answer: "días"
      },
      {
        id: "l1_s_q4",
        type: "true-false",
        question: "'Adiós' means 'Goodbye' in Spanish.",
        answer: "True"
      },
      {
        id: "l1_s_q5",
        type: "match-pairs",
        question: "Match Spanish and English phrases:",
        pairs: [
          { left: "Hello", right: "Hola" },
          { left: "Thanks", right: "Gracias" },
          { left: "Yes", right: "Sí" },
          { left: "No", right: "No" }
        ],
        answer: "matched"
      }
    ]
  },
  "lesson_2": {
    "Tamil": [
      {
        id: "l2_q1",
        type: "multiple-choice",
        question: "What is the number 'One' in Tamil?",
        options: ["Onru (ஒன்று)", "Irandu (இரண்டு)", "Moondru (மூன்று)", "Naangu (நான்கு)"],
        answer: "0"
      },
      {
        id: "l2_q2",
        type: "translate",
        question: "Translate the number 'Two' to Tamil characters:",
        answer: "இரண்டு"
      },
      {
        id: "l2_q3",
        type: "fill-blank",
        question: "Complete: Onru, Irandu, _____, Naangu",
        options: ["Moondru", "Aindhu", "Aaru"],
        answer: "Moondru"
      },
      {
        id: "l2_q4",
        type: "true-false",
        question: "True or False: 'Aindhu' means Five in Tamil.",
        answer: "True"
      },
      {
        id: "l2_q5",
        type: "arrange-words",
        question: "Arrange the numbers in ascending order (Onru, Irandu, Moondru):",
        scrambledWords: ["Irandu", "Onru", "Moondru"],
        answer: "Onru Irandu Moondru"
      }
    ],
    "Hindi": [
      {
        id: "l2_h_q1",
        type: "multiple-choice",
        question: "What is the number 'One' in Hindi?",
        options: ["Ek (एक)", "Do (दो)", "Teen (तीन)", "Chaar (चार)"],
        answer: "0"
      },
      {
        id: "l2_h_q2",
        type: "translate",
        question: "Translate the number 'Three' to Hindi:",
        answer: "तीन"
      },
      {
        id: "l2_h_q3",
        type: "fill-blank",
        question: "Complete the sequence: Ek, Do, Teen, _____",
        options: ["Chaar", "Paanch", "Chhah"],
        answer: "Chaar"
      },
      {
        id: "l2_h_q4",
        type: "true-false",
        question: "True or False: 'Paanch' means Five.",
        answer: "True"
      },
      {
        id: "l2_h_q5",
        type: "arrange-words",
        question: "Arrange these numbers in ascending order (Ek, Do, Teen):",
        scrambledWords: ["Do", "Teen", "Ek"],
        answer: "Ek Do Teen"
      }
    ]
  }
};

// Fallback generator helper if requested lesson is missing in the language
export function getFallbackExercisesForLesson(lessonId: string, language: string): Exercise[] {
  const langKey = fallbackExercisesMap[lessonId]?.[language] ? language : "Spanish";
  const mapForLesson = fallbackExercisesMap[lessonId];
  if (mapForLesson && mapForLesson[langKey]) {
    return mapForLesson[langKey];
  }

  // Base fallback
  return [
    {
      id: "gen_l1_q1",
      type: "multiple-choice",
      question: `Translate 'Good morning' in your target language:`,
      options: ["Morning option", "Evening option", "Night option"],
      answer: "0"
    },
    {
      id: "gen_l1_q2",
      type: "translate",
      question: `Translate 'Thank you' to ${language}:`,
      answer: "Thank you"
    },
    {
      id: "gen_l1_q3",
      type: "true-false",
      question: "Is 'Hello' a great beginning of a friendship?",
      answer: "True"
    }
  ];
}
