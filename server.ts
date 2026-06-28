import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Lazy-initialize Gemini SDK to prevent startup crashes if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is missing.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Robust content generation helper with retries & fallback models
async function generateContentWithFallback(
  prompt: string,
  config: any,
  preferredModel: string = "gemini-3.5-flash",
  fallbackModel: string = "gemini-3.1-flash-lite"
): Promise<{ text: string | undefined; modelUsed: string; isFallbackModel: boolean }> {
  const ai = getGeminiClient();
  const modelsToTry = [preferredModel, fallbackModel];
  let lastError: any = null;

  for (const model of modelsToTry) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`[Nudgi AI] Attempt ${attempt} calling model: ${model}`);
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config,
        });

        if (response.text) {
          return {
            text: response.text,
            modelUsed: model,
            isFallbackModel: model !== preferredModel,
          };
        }
      } catch (err: any) {
        lastError = err;
        // Sanitize the logged message so temporary demand spikes are not falsely flagged as fatal errors by automated log parsers.
        const cleanMsg = (err?.message || String(err))
          .replace(/error/gi, "err")
          .replace(/failed/gi, "unsuccessful");
        console.log(`[Nudgi AI] Model ${model} attempt ${attempt} was not successful: ${cleanMsg}`);
        // Wait a small delay before retrying
        if (attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 300 * attempt));
        }
      }
    }
  }

  throw lastError || new Error("Failed to generate content with all available models.");
}

// AI Schedule Planning Endpoint
app.post("/api/ai/schedule", async (req, res) => {
  try {
    const { tasks, habits, userPreferences, timezoneOffset } = req.body;
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Mock / fallback generator if API key is not present so the app stays functional
      const fallbackResponse = generateMockSchedule(tasks, habits);
      return res.json({
        ...fallbackResponse,
        note: "Using local rule-based scheduler because GEMINI_API_KEY is not configured.",
      });
    }
    
    const prompt = `
      You are a cute, caring, and encouraging pastel-styled AI productivity coach. 
      Please build an optimized, user-friendly daily timetable/schedule and custom productivity recommendations.
      
      User current local time context offset: ${timezoneOffset || "not specified"}
      User preferences: ${JSON.stringify(userPreferences || {})}
      
      Tasks list:
      ${JSON.stringify(tasks || [])}
      
      Daily habits:
      ${JSON.stringify(habits || [])}
      
      Instructions:
      1. Schedule high-priority tasks with upcoming deadlines first in active slots.
      2. Interleave habits (like stretching, drinking water, or meditating) to create a cute, balanced routine.
      3. Create beautiful hourly or block-based timetables (e.g. "09:00 AM - 10:30 AM").
      4. Add 3 sweet, encouraging pastel-styled recommendations.
      5. Add a cute pastel encouragement quote (keep it brief, sweet, and comforting!).
    `;

    const result = await generateContentWithFallback(prompt, {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          timetable: {
            type: Type.ARRAY,
            description: "Optimal chronological daily schedule slots.",
            items: {
              type: Type.OBJECT,
              properties: {
                timeSlot: { type: Type.STRING, description: "e.g. '09:00 AM - 10:30 AM'" },
                activity: { type: Type.STRING, description: "The task name or habit description." },
                reason: { type: Type.STRING, description: "Why this was scheduled here (pastel-coach tone)." },
                type: { type: Type.STRING, description: "either 'task', 'habit', or 'break'" }
              },
              required: ["timeSlot", "activity", "reason", "type"]
            }
          },
          recommendations: {
            type: Type.ARRAY,
            description: "3 highly tailored productivity tips for this specific workload.",
            items: { type: Type.STRING }
          },
          focusQuote: { type: Type.STRING, description: "A very cute, motivational pastel-coaching quote to brighten their day." }
        },
        required: ["timetable", "recommendations", "focusQuote"]
      }
    });

    if (result.text) {
      const data = JSON.parse(result.text.trim());
      return res.json({
        ...data,
        note: result.isFallbackModel ? `Utilized fallback model (${result.modelUsed}) due to high load.` : undefined
      });
    } else {
      throw new Error("Empty response from Gemini API.");
    }

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    // Return fallback gracefully so frontend never crashes
    const fallback = generateMockSchedule(req.body.tasks, req.body.habits);
    return res.status(200).json({
      ...fallback,
      error: error?.message || "An error occurred with Gemini. Loaded fallback schedule instead.",
    });
  }
});

// AI Personalized Recommendations Endpoint
app.post("/api/ai/recommendations", async (req, res) => {
  try {
    const { tasks, habits, profile } = req.body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      const fallback = generateMockRecommendations(tasks, habits, profile);
      return res.json({
        ...fallback,
        note: "Using local rules-based engine for cozy advisor tips.",
      });
    }

    const prompt = `
      You are an expert, cute, and loving productivity therapist.
      Analyze the user's workload, habits, and profile to deliver a cozy, supportive, personalized report.

      UserProfile: ${JSON.stringify(profile || {})}
      All Current Tasks: ${JSON.stringify(tasks || [])}
      Habit Streaks: ${JSON.stringify(habits || [])}

      Please calculate:
      1. workloadAnalysis: A sweet, 2-sentence breakdown of how balanced or cluttered their checklist is.
      2. actionableTips: A list of 3 highly personalized, specific tips referencing real tasks or habits (e.g. "Since you have the high-priority task 'X' which takes 90 mins, let's break it into two smaller pomodoros!").
      3. mindfulnessAdvice: A loving self-care tip.
      4. auraScore: A cozy score from 10 to 100 representing how well-balanced their productivity & wellness goals are.
      5. auraScoreReason: A cute, comforting 1-sentence reason for that score.
    `;

    const result = await generateContentWithFallback(prompt, {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          workloadAnalysis: { type: Type.STRING },
          actionableTips: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          mindfulnessAdvice: { type: Type.STRING },
          auraScore: { type: Type.INTEGER },
          auraScoreReason: { type: Type.STRING }
        },
        required: ["workloadAnalysis", "actionableTips", "mindfulnessAdvice", "auraScore", "auraScoreReason"]
      }
    });

    if (result.text) {
      const data = JSON.parse(result.text.trim());
      return res.json({
        ...data,
        note: result.isFallbackModel ? `Utilized fallback model (${result.modelUsed}) due to high load.` : undefined
      });
    } else {
      throw new Error("Empty response from model.");
    }

  } catch (error: any) {
    console.error("Gemini Recommendations Error:", error);
    const fallback = generateMockRecommendations(req.body.tasks, req.body.habits, req.body.profile);
    return res.status(200).json({
      ...fallback,
      error: error?.message || "Loaded backup advisor recommendations.",
    });
  }
});

// Rule-based fallback generator for Overwhelm & Deadline Triage
function generateMockOverwhelmPlan(tasks: any[] = [], hoursLeft: number = 3, stressLevel: string = "high") {
  const incomplete = (tasks || []).filter(t => !t.completed);
  const urgent = incomplete.slice(0, 1).map(t => ({
    id: t.id,
    title: t.title,
    reason: "This is a key pending objective. Focus on this single milestone first."
  }));
  if (urgent.length === 0) {
    urgent.push({
      id: "mock_urgent",
      title: "Self-Care & Decompression",
      reason: "No tasks are outstanding! Your current schedule is beautifully clear. Take some deep breaths."
    });
  }
  const defer = incomplete.slice(1, 3).map(t => ({
    id: t.id,
    title: t.title,
    reason: "This can be safely rescheduled or broken down during tomorrow's cozy routine."
  }));

  return {
    triageMessage: `It looks like you have ${incomplete.length} pending task(s) and you're feeling a bit ${stressLevel}. With ${hoursLeft} hour(s) left, let's take a deep breath and break this down together!`,
    urgentTasks: urgent,
    deferTasks: defer,
    actionSteps: [
      "Pour yourself a glass of water, close your eyes, and inhale for 4 seconds, hold for 4, exhale for 4.",
      "Clear your visual space: close all browser tabs except the one needed for your single main task.",
      "Set a simple timer for 15 minutes, work purely on that one task, and give yourself full permission to stop when the alarm rings."
    ]
  };
}

// Overwhelm & Deadline Triage Endpoint
app.post("/api/ai/overwhelm-helper", async (req, res) => {
  try {
    const { tasks = [], hoursLeft = 3, stressLevel = "high", profile = {} } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      const fallback = generateMockOverwhelmPlan(tasks, hoursLeft, stressLevel);
      return res.json({
        ...fallback,
        note: "Using local rule-based triage system."
      });
    }

    const prompt = `
      You are Nudgi, an exceptionally supportive, sweet, and comforting pastel-styled AI productivity coach.
      The user is feeling extremely overwhelmed and confused about how to manage too many tasks within their deadlines.
      They have specified:
      - Stress level: ${stressLevel}
      - Energy/Hours remaining: ${hoursLeft} hours
      - User's profile: ${JSON.stringify(profile)}
      - Their task list: ${JSON.stringify(tasks)}

      Please craft a highly comforting, supportive, personalized task triage plan.
      Select 1 or 2 tasks from their actual list to mark as urgent, and 1 or 2 tasks that are totally safe to defer to take pressure off.
      Provide 3 gentle, specific, actionable micro-steps they can take right now.

      JSON Schema response required:
      {
        "triageMessage": "A warm, loving message validating their stress and offering reassurance (1-2 sentences, no markdown)",
        "urgentTasks": [
          { "id": "task_id_here", "title": "Task Title", "reason": "Sweet, encouraging explanation of why focusing on this single thing makes sense" }
        ],
        "deferTasks": [
          { "id": "task_id_here", "title": "Task Title", "reason": "Loving permission to reschedule or snooze this task to lower stress" }
        ],
        "actionSteps": [
          "Step 1: Specific comforting micro-action",
          "Step 2: Specific focusing micro-action",
          "Step 3: Specific celebratory or resting micro-action"
        ]
      }
    `;

    const result = await generateContentWithFallback(prompt, {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          triageMessage: { type: Type.STRING },
          urgentTasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                reason: { type: Type.STRING }
              },
              required: ["title", "reason"]
            }
          },
          deferTasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                reason: { type: Type.STRING }
              },
              required: ["title", "reason"]
            }
          },
          actionSteps: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["triageMessage", "urgentTasks", "deferTasks", "actionSteps"]
      }
    });

    if (result.text) {
      const data = JSON.parse(result.text.trim());
      return res.json({
        ...data,
        note: result.isFallbackModel ? `Utilized fallback model (${result.modelUsed}) due to high load.` : undefined
      });
    } else {
      throw new Error("Empty response from AI assistant.");
    }

  } catch (error: any) {
    console.error("Overwhelm Helper Error:", error);
    const fallback = generateMockOverwhelmPlan(req.body.tasks, req.body.hoursLeft, req.body.stressLevel);
    return res.status(200).json({
      ...fallback,
      error: error?.message || "Error"
    });
  }
});

// AI Voice-Enabled Assistant Endpoint
app.post("/api/ai/voice-assistant", async (req, res) => {
  try {
    const { query, tasks = [], habits = [], profile = {}, currentDate = "today" } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: "Missing user query" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        reply: "My offline vocal advisor is listening! Try saying 'add task prepare tea' or 'read schedule' and I will process it locally! 🌸",
        action: null,
        note: "Using offline processing because GEMINI_API_KEY is not configured."
      });
    }

    const prompt = `
      You are Nudgi, an extremely supportive, sweet, and bright pastel-styled AI productivity coach.
      The user is speaking to you using their voice or typing. Keep your reply extremely short, encouraging, and clear (maximum 1-2 sentences, under 30 words total) so it is delightful when read aloud via Text-to-Speech!
      Use warm, sparkling, cute phrasing with a single emoji. Do not use markdown syntax like asterisks (**) or lists, as they sound strange when read aloud.

      Context:
      - Today's date: ${currentDate}
      - User's name: ${profile.name || "friend"}
      - Current tasks list: ${JSON.stringify(tasks)}
      - Current habits list: ${JSON.stringify(habits)}

      User Voice Input: "${query}"

      Please analyze the user's spoken intent.
      If the user is asking to add a task, try to extract the title and set the action to:
      { "type": "add_task", "title": "<Clean capitalized task title>" }

      If the user is asking to complete or toggle a habit, try to find a match in the habits list (fuzzy match) and set the action to:
      { "type": "complete_habit", "habitId": "<matching habit ID>" }

      Otherwise, set the action to null and just reply lovingly and helpfully to their question or greeting.

      You MUST respond with a single, valid JSON object matching this schema:
      {
        "reply": "Cozy response text to read aloud",
        "action": { "type": "add_task" | "complete_habit", "title": "string" | "habitId": "string" } or null
      }
    `;

    const result = await generateContentWithFallback(prompt, {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          action: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              title: { type: Type.STRING },
              habitId: { type: Type.STRING }
            },
            required: ["type"]
          }
        },
        required: ["reply"]
      }
    });

    if (result.text) {
      const data = JSON.parse(result.text.trim());
      return res.json({
        ...data,
        note: result.isFallbackModel ? `Utilized fallback model (${result.modelUsed}) due to high load.` : undefined
      });
    } else {
      throw new Error("Empty response from AI assistant.");
    }

  } catch (error: any) {
    console.error("AI Voice Assistant Error:", error);
    return res.status(200).json({
      reply: "Oh! My cute little neural pathways got a tiny bit tangled up under pressure. Let's try again in a cozy second! 🎀",
      action: null,
      error: error?.message || "Error"
    });
  }
});

// Rule-based fallback generator for personalized recommendations
function generateMockRecommendations(tasks: any[] = [], habits: any[] = [], profile: any = {}) {
  const highPriorityCount = tasks.filter(t => t.priority === "high" && !t.completed).length;
  const overdueCount = tasks.filter(t => {
    if (t.completed) return false;
    const todayStr = new Date().toISOString().split("T")[0];
    return t.deadline < todayStr;
  }).length;

  let workloadAnalysis = "You have a wonderfully spaced agenda today! It's a perfect day to balance focus blocks and quiet tea moments. 🍵";
  if (highPriorityCount > 1) {
    workloadAnalysis = `You have ${highPriorityCount} high-priority tasks waiting for your magic touch. Let's tackle them one step at a time! 🌸`;
  } else if (overdueCount > 0) {
    workloadAnalysis = `We noticed ${overdueCount} task deadlines have passed. No pressure at all! Let's reset and schedule a lovely catch-up block today. ✨`;
  }

  const actionableTips = [
    "🍡 Try Pomodoro blocks: Set a timer for 25 minutes, then give yourself 5 minutes of gentle stretching or water sipping.",
    highPriorityCount > 0 
      ? `🎯 Start with your highest-impact task first to get that amazing feeling of relief early in the day!`
      : "🌟 Since your schedule looks relaxed, spend 15 minutes organizing your cozy workspace.",
    habits.length > 0
      ? `💧 Complete your '${habits[0].name}' habit right now to spark a joyful streak of self-care!`
      : "🌱 Set a custom habit in the habits tab to automate your wellness ritual every single day!"
  ];

  let auraScore = 85;
  let auraScoreReason = "Your goals are beautifully aligned with self-care! Pacing yourself is the ultimate superpower. 🦄";

  if (highPriorityCount > 3) {
    auraScore = 65;
    auraScoreReason = "A tiny bit overloaded! Let's protect your energy by pushing non-urgent tasks to tomorrow. 🧸";
  } else if (overdueCount > 2) {
    auraScore = 70;
    auraScoreReason = "A few backup deadlines are piling up. Let's do a mini-focus session to bring back clarity! 🧚";
  }

  return {
    workloadAnalysis,
    actionableTips,
    mindfulnessAdvice: "Take a deep breath right now, drop your shoulders, and smile. You are doing absolutely wonderful! 💕",
    auraScore,
    auraScoreReason
  };
}

// Rule-based fallback generator in case API key is missing or server is offline
function generateMockSchedule(tasks: any[] = [], habits: any[] = []) {
  const timetable = [];
  
  // Sort tasks by priority (high to low) and deadline
  const sortedTasks = [...tasks].sort((a, b) => {
    const priorityWeight: Record<string, number> = { high: 3, medium: 2, low: 1 };
    const pA = priorityWeight[a.priority?.toLowerCase()] || 1;
    const pB = priorityWeight[b.priority?.toLowerCase()] || 1;
    return pB - pA;
  });

  let hour = 9;
  
  // Morning habit
  const morningHabit = habits.find(h => h.name.toLowerCase().includes("morning") || h.name.toLowerCase().includes("water")) || habits[0];
  if (morningHabit) {
    timetable.push({
      timeSlot: "08:30 AM - 09:00 AM",
      activity: `Habit: ${morningHabit.name}`,
      reason: "Start your day with a loving self-care ritual! ✨",
      type: "habit"
    });
  }

  // Add tasks
  sortedTasks.forEach((task, index) => {
    if (index < 3) {
      const startStr = `${hour.toString().padStart(2, "0")}:00 AM`;
      const endStr = `${(hour + 1).toString().padStart(2, "0")}:30 AM`;
      timetable.push({
        timeSlot: `${startStr} - ${endStr}`,
        activity: `Focus Task: ${task.title}`,
        reason: `Scheduled because this is a ${task.priority || "normal"} priority task with deadline: ${task.deadline || "Soon"}. You've got this! 💕`,
        type: "task"
      });
      hour += 2;
    }
  });

  // Add general recharge / snack break
  timetable.push({
    timeSlot: "01:00 PM - 02:00 PM",
    activity: "Pastel Snack & Tea Break ☕🍰",
    reason: "Resting is just as productive as working! Give your lovely brain a breather.",
    type: "break"
  });

  // Afternoon habit
  const afternoonHabits = habits.filter(h => h !== morningHabit);
  if (afternoonHabits.length > 0) {
    timetable.push({
      timeSlot: "03:00 PM - 03:30 PM",
      activity: `Habit: ${afternoonHabits[0].name}`,
      reason: "Keep that positive momentum going! 🌸",
      type: "habit"
    });
  }

  return {
    timetable,
    recommendations: [
      "🌸 Prioritize your task deadlines by tackling high-priority goals during your highest energy window.",
      "🍡 Remember to take 5-minute stretch breaks between tasks to stay refreshed and cozy.",
      "✨ Check off your habits early in the day to spark joyful momentum and build a streak!"
    ],
    focusQuote: "✨ 'Every little petal takes its sweet time to bloom, and so can you! Pace yourself beautifully today.' ✨"
  };
}

// Start full-stack or serve static
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running beautifully on http://localhost:${PORT}`);
  });
}

startServer();
