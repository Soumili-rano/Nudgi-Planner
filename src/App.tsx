import React, { useState, useEffect } from "react";
import { 
  Task, Habit, TimetableSlot, UserProfile, ThemeType, 
  NotificationItem, ThemeColors, PersonalizedRecommendations, OverwhelmPlan
} from "./types";
import { pastelThemes } from "./themes";
import ProfilePage from "./components/ProfilePage";
import HabitTracker from "./components/HabitTracker";
import LoginPage from "./components/LoginPage";
import { 
  Sparkles, Calendar, CheckSquare, User, Clock, CheckCircle2, 
  Plus, AlertCircle, Trash2, ChevronLeft, ChevronRight, Bell, 
  Lightbulb, Flame, CalendarDays, Brain, Moon, Sun, Filter, Heart, Play,
  Volume2, Mic, MicOff, HelpCircle, Send
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Helper to format Date to yyyy-MM-dd in local timezone
const getLocalDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// Initial/default mock data for a clean launch
const DEFAULT_PROFILE: UserProfile = {
  name: "",
  email: "",
  avatar: "cat",
  dailyGoalTasks: 0,
  dailyGoalHabits: 0,
  bio: "",
};

const INITIAL_HABITS: Habit[] = [];

export default function App() {
  // Current date states
  const [selectedDate, setSelectedDate] = useState<string>(getLocalDateString(new Date()));
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(new Date());
  
  // Navigation tabs: "workspace" | "habits" | "profile"
  const [activeTab, setActiveTab] = useState<"workspace" | "habits" | "profile">("workspace");

  // State loaded from localStorage
  const [themeKey, setThemeKey] = useState<ThemeType>("lavender");
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>(INITIAL_HABITS);
  
  // Dynamic AI schedule stored by date string
  const [aiSchedules, setAiSchedules] = useState<Record<string, {
    timetable: TimetableSlot[];
    recommendations: string[];
    focusQuote: string;
    isFallback?: boolean;
    errorMessage?: string;
  }>>({});
  
  // Voice & Personalized Recommendations states
  const [personalizedRecs, setPersonalizedRecs] = useState<PersonalizedRecommendations | null>(null);
  const [isRecsLoading, setIsRecsLoading] = useState(false);
  
  const [overwhelmPlan, setOverwhelmPlan] = useState<OverwhelmPlan | null>(null);
  const [isOverwhelmLoading, setIsOverwhelmLoading] = useState(false);
  const [stressLevel, setStressLevel] = useState<"low" | "medium" | "high">("medium");
  const [energyHours, setEnergyHours] = useState(3);
  
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [voiceResponse, setVoiceResponse] = useState("Hi there! I am Nudgi, your vocal advisor. Tap the mic & say 'add task write code' or 'read schedule'! 🌸");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [manualVoiceInput, setManualVoiceInput] = useState("");
  
  // UI states
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Task creator state
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<"low" | "medium" | "high">("medium");
  const [newTaskCategory, setNewTaskCategory] = useState<"work" | "study" | "personal" | "health" | "chores">("work");
  const [newTaskDuration, setNewTaskDuration] = useState(30);

  // Filter tasks
  const [taskFilter, setTaskFilter] = useState<"all" | "active" | "completed">("all");

  // Synchronize state with Local Storage on mount
  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem("pastel_theme") as ThemeType;
      if (storedTheme) setThemeKey(storedTheme);

      const storedProfile = localStorage.getItem("pastel_profile");
      if (storedProfile) setProfile(JSON.parse(storedProfile));

      const storedTasks = localStorage.getItem("pastel_tasks");
      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      } else {
        // Start as empty array for new users
        setTasks([]);
        localStorage.setItem("pastel_tasks", JSON.stringify([]));
      }

      const storedHabits = localStorage.getItem("pastel_habits");
      if (storedHabits) {
        setHabits(JSON.parse(storedHabits));
      } else {
        // Start as empty array for new users
        setHabits([]);
        localStorage.setItem("pastel_habits", JSON.stringify([]));
      }

      const storedSchedules = localStorage.getItem("pastel_ai_schedules");
      if (storedSchedules) setAiSchedules(JSON.parse(storedSchedules));
    } catch (e) {
      console.error("Error reading from localStorage:", e);
    }
  }, []);

  // Save to Local Storage helpers
  const saveTheme = (newTheme: ThemeType) => {
    setThemeKey(newTheme);
    localStorage.setItem("pastel_theme", newTheme);
  };

  const handleUpdateProfile = (updated: UserProfile) => {
    setProfile(updated);
    localStorage.setItem("pastel_profile", JSON.stringify(updated));
  };

  const handleLogout = () => {
    localStorage.removeItem("pastel_profile");
    localStorage.removeItem("pastel_tasks");
    localStorage.removeItem("pastel_habits");
    localStorage.removeItem("pastel_ai_schedules");
    localStorage.removeItem("pastel_theme");
    
    setProfile(DEFAULT_PROFILE);
    setTasks([]);
    setHabits([]);
    setAiSchedules({});
    setThemeKey("lavender");
    setActiveTab("workspace");
    setPersonalizedRecs(null);
    setOverwhelmPlan(null);
  };

  const handleOnboardingComplete = (newProfile: UserProfile, newTheme: ThemeType) => {
    setProfile(newProfile);
    localStorage.setItem("pastel_profile", JSON.stringify(newProfile));
    setThemeKey(newTheme);
    localStorage.setItem("pastel_theme", newTheme);
  };

  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem("pastel_tasks", JSON.stringify(newTasks));
  };

  const saveHabits = (newHabits: Habit[]) => {
    setHabits(newHabits);
    localStorage.setItem("pastel_habits", JSON.stringify(newHabits));
  };

  const saveSchedules = (newSchedules: Record<string, any>) => {
    setAiSchedules(newSchedules);
    localStorage.setItem("pastel_ai_schedules", JSON.stringify(newSchedules));
  };

  const currentTheme: ThemeColors = pastelThemes[themeKey] || pastelThemes.lavender;

  // Helper to resolve avatar emojis
  const getAvatarEmoji = (avatarId: string) => {
    const emojiMap: Record<string, string> = {
      cat: "🐱",
      bear: "🐻",
      unicorn: "🦄",
      star: "⭐",
      donut: "🍩",
      palette: "🎨",
      harry: "🧙‍♂️",
      hermione: "🪄",
      ron: "🧑‍🦰",
      draco: "👱‍♂️",
      shinchan: "👦",
      shiro: "🐶",
      nene: "👧",
      mitsy: "👩",
      lily: "🌼",
      tulip: "🌷",
      lotus: "🪷",
      lavender: "🪻",
      cappuccino: "☕",
      cold_coffee: "🥤",
      boba_tea: "🧋",
      croissant: "🥐"
    };
    return emojiMap[avatarId] || "🐱";
  };

  // Dynamic custom background patterns based on the active theme
  const getThemeBackgroundStyle = () => {
    if (themeKey === "shinchan") {
      return {
        backgroundImage: `url("data:image/svg+xml;utf8,<svg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'><polygon points='12,15 22,15 17,5' fill='%2322c55e' opacity='0.35'/><circle cx='45' cy='18' r='6' fill='%23ef4444' opacity='0.35'/><rect x='25' y='38' width='10' height='10' fill='%23facc15' opacity='0.35'/></svg>")`,
        backgroundRepeat: "repeat",
      };
    }
    if (themeKey === "garden") {
      return {
        backgroundImage: `url("data:image/svg+xml;utf8,<svg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'><circle cx='20' cy='20' r='4' fill='%23fb7185' opacity='0.2'/><circle cx='16' cy='24' r='4' fill='%23fb7185' opacity='0.2'/><circle cx='24' cy='24' r='4' fill='%23fb7185' opacity='0.2'/><circle cx='20' cy='28' r='4' fill='%23fb7185' opacity='0.2'/><circle cx='20' cy='24' r='3' fill='%23fef08a' opacity='0.2'/><path d='M50 45 a8 8 0 0 1 12 0 a6 6 0 0 1 8 6 a5 5 0 0 1 -5 5 h-16 a5 5 0 0 1 -5 -5 a6 6 0 0 1 6 -6' fill='%23bae6fd' opacity='0.25'/></svg>")`,
        backgroundRepeat: "repeat",
      };
    }
    if (themeKey === "harry-potter") {
      return {
        backgroundImage: `url("data:image/svg+xml;utf8,<svg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'><path d='M15 10 L17 14 L21 15 L17 16 L15 20 L13 16 L9 15 L13 14 Z' fill='%23eed8a1' opacity='0.25'/><path d='M55 45 L56 48 L59 49 L56 50 L55 53 L54 50 L51 49 L54 48 Z' fill='%23eed8a1' opacity='0.2'/><circle cx='35' cy='25' r='2' fill='%23740001' opacity='0.15'/></svg>")`,
        backgroundRepeat: "repeat",
      };
    }
    if (themeKey === "cozy-cafe") {
      return {
        backgroundImage: `url("data:image/svg+xml;utf8,<svg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'><path d='M20 25 h12 a4 4 0 0 1 4 4 v4 a8 8 0 0 1 -16 0 v-4 a4 4 0 0 1 4 -4' fill='%238c6239' opacity='0.12'/><path d='M32 27 h2 a2 2 0 0 1 2 2 v1 a2 2 0 0 1 -2 2 h-2' fill='none' stroke='%238c6239' stroke-width='1.5' opacity='0.12'/><path d='M18 38 h18' stroke='%238c6239' stroke-width='1.5' stroke-linecap='round' opacity='0.12'/><path d='M24 20 Q26 16 24 12' fill='none' stroke='%238c6239' stroke-width='1' opacity='0.12'/><path d='M28 20 Q30 16 28 12' fill='none' stroke='%238c6239' stroke-width='1' opacity='0.12'/></svg>")`,
        backgroundRepeat: "repeat",
      };
    }
    return {};
  };

  // Task Actions
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: Task = {
      id: "task_" + Date.now(),
      title: newTaskTitle.trim(),
      deadline: selectedDate,
      priority: newTaskPriority,
      category: newTaskCategory,
      completed: false,
      estimatedDuration: newTaskDuration,
    };

    const updated = [...tasks, newTask];
    saveTasks(updated);
    setNewTaskTitle("");
  };

  const handleToggleTask = (id: string) => {
    const updated = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveTasks(updated);
  };

  const handleDeleteTask = (id: string) => {
    const updated = tasks.filter(t => t.id !== id);
    saveTasks(updated);
  };

  // Habit Actions
  const handleAddHabit = (name: string, frequency: "daily" | "weekly", icon: string) => {
    const newHabit: Habit = {
      id: "habit_" + Date.now(),
      name,
      streak: 1,
      completedDays: {},
      frequency,
      icon,
    };
    const updated = [...habits, newHabit];
    saveHabits(updated);
  };

  const handleToggleHabit = (id: string, dateStr: string) => {
    const updated = habits.map(h => {
      if (h.id === id) {
        const completedDays = { ...h.completedDays };
        const isDone = !!completedDays[dateStr];
        if (isDone) {
          delete completedDays[dateStr];
        } else {
          completedDays[dateStr] = true;
        }

        // Calculate a cozy streak simply by checking sequential day completions
        let streak = h.streak;
        if (!isDone) {
          streak = Object.keys(completedDays).length;
        } else {
          streak = Math.max(0, Object.keys(completedDays).length - 1);
        }

        return { ...h, completedDays, streak: streak || 1 };
      }
      return h;
    });
    saveHabits(updated);
  };

  const handleDeleteHabit = (id: string) => {
    const updated = habits.filter(h => h.id !== id);
    saveHabits(updated);
  };

  // AI Timetable scheduling helper using server endpoint
  const handleRequestAiSchedule = async () => {
    setIsAiLoading(true);
    try {
      const response = await fetch("/api/ai/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: tasks.filter(t => t.deadline === selectedDate),
          habits: habits,
          userPreferences: {
            theme: themeKey,
            dailyGoalTasks: profile.dailyGoalTasks,
            dailyGoalHabits: profile.dailyGoalHabits,
          },
          timezoneOffset: new Date().getTimezoneOffset(),
        }),
      });

      if (!response.ok) throw new Error("Server error while planning schedule.");
      const data = await response.json();

      const newSchedules = {
        ...aiSchedules,
        [selectedDate]: {
          timetable: data.timetable,
          recommendations: data.recommendations,
          focusQuote: data.focusQuote,
          isFallback: !!data.error || !!data.note,
          errorMessage: data.error || data.note,
        },
      };
      saveSchedules(newSchedules);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Generate notifications for impending deadlines
  const getDeadlineNotifications = (): NotificationItem[] => {
    const list: NotificationItem[] = [];
    const todayStr = getLocalDateString(new Date());
    
    tasks.forEach(task => {
      if (!task.completed) {
        if (task.deadline === todayStr) {
          list.push({
            id: `notif_${task.id}`,
            title: "⏳ Deadline Today!",
            message: `"${task.title}" is scheduled for today. Complete it soon to maintain your clean record!`,
            type: "warning",
            timestamp: "Today",
          });
        } else {
          // Check if it's past due
          const due = new Date(task.deadline);
          const now = new Date(todayStr);
          if (due < now) {
            list.push({
              id: `notif_${task.id}`,
              title: "⚠️ Past Due!",
              message: `"${task.title}" has passed its scheduled date. Let's schedule an AI focus block to catch up!`,
              type: "warning",
              timestamp: "Overdue",
            });
          }
        }
      }
    });

    // General encouragement if no overdue tasks
    if (list.length === 0) {
      list.push({
        id: "notif_peace",
        title: "✨ Peace & Flow",
        message: "Amazing! You have no overdue tasks. Keep pacing yourself beautifully.",
        type: "success",
        timestamp: "Now",
      });
    }

    return list;
  };

  // AI Personalized Recommendations handler
  const handleGetPersonalizedRecs = async () => {
    setIsRecsLoading(true);
    try {
      const response = await fetch("/api/ai/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: tasks,
          habits: habits,
          profile: profile
        })
      });
      if (!response.ok) throw new Error("Could not fetch recommendations");
      const data = await response.json();
      setPersonalizedRecs({
        ...data,
        isFallback: !!data.error || !!data.note,
      });
    } catch (err) {
      console.error("Error getting personalized recommendations:", err);
    } finally {
      setIsRecsLoading(false);
    }
  };

  // Overwhelm & Deadline Triage Plan handler
  const handleGetOverwhelmPlan = async () => {
    setIsOverwhelmLoading(true);
    try {
      const response = await fetch("/api/ai/overwhelm-helper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: tasks,
          hoursLeft: energyHours,
          stressLevel: stressLevel,
          profile: profile
        })
      });
      if (!response.ok) throw new Error("Could not fetch overwhelm triage plan");
      const data = await response.json();
      setOverwhelmPlan({
        ...data,
        isFallback: !!data.error || !!data.note,
      });
    } catch (err) {
      console.error("Error getting overwhelm plan:", err);
    } finally {
      setIsOverwhelmLoading(false);
    }
  };

  // Speak text out loud helper
  const handleSpeak = (text: string) => {
    if (!("speechSynthesis" in window)) {
      console.warn("Speech synthesis is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.12; // warm and bright pitch
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.name.includes("Google US English") || v.name.includes("Female") || v.lang.startsWith("en-US"));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }
    window.speechSynthesis.speak(utterance);
  };

  // Process voice command helper (supports local quick execution & Gemini-powered conversational smarts)
  const processVoiceCommand = async (cmdText: string) => {
    if (!cmdText.trim()) return;
    
    setVoiceResponse("Nudgi is listening and thinking... ✨");
    
    try {
      const response = await fetch("/api/ai/voice-assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: cmdText,
          tasks,
          habits,
          profile,
          currentDate: selectedDate,
        }),
      });

      if (!response.ok) {
        throw new Error("Voice assistant service returned non-OK status");
      }

      const data = await response.json();
      
      // Update response text and speak aloud!
      setVoiceResponse(data.reply);
      handleSpeak(data.reply);

      // Handle structured actions if returned by Gemini
      if (data.action) {
        if (data.action.type === "add_task" && data.action.title) {
          const title = data.action.title.trim();
          const newTask: Task = {
            id: "task_" + Date.now(),
            title: title.charAt(0).toUpperCase() + title.slice(1),
            deadline: selectedDate,
            priority: "medium",
            category: "personal",
            completed: false,
            estimatedDuration: 30,
          };
          const updated = [...tasks, newTask];
          saveTasks(updated);
        } else if (data.action.type === "complete_habit" && data.action.habitId) {
          handleToggleHabit(data.action.habitId, selectedDate);
        }
      }
    } catch (err) {
      console.error("Online voice assistant failed, utilizing offline rules:", err);
      // OFFLINE / RULE-BASED FALLBACK:
      const cleanCmd = cmdText.toLowerCase().trim();
  
      // 1. ADD TASK
      if (cleanCmd.startsWith("add task ") || cleanCmd.startsWith("add a task ") || cleanCmd.startsWith("add ")) {
        let title = "";
        if (cleanCmd.startsWith("add task ")) {
          title = cmdText.slice(9);
        } else if (cleanCmd.startsWith("add a task ")) {
          title = cmdText.slice(11);
        } else {
          title = cmdText.slice(4);
        }
  
        title = title.trim();
        if (title) {
          title = title.charAt(0).toUpperCase() + title.slice(1);
          const newTask: Task = {
            id: "task_" + Date.now(),
            title: title,
            deadline: selectedDate,
            priority: "medium",
            category: "personal",
            completed: false,
            estimatedDuration: 30
          };
          const updated = [...tasks, newTask];
          saveTasks(updated);
  
          const resp = `Offline mode: I added "${title}" to your tasks list! 🌸`;
          setVoiceResponse(resp);
          handleSpeak(resp);
          return;
        }
      }
  
      // 2. READ SCHEDULE
      if (cleanCmd.includes("read schedule") || cleanCmd.includes("my schedule") || cleanCmd.includes("what is my schedule") || cleanCmd.includes("tell me my schedule")) {
        const daySchedule = aiSchedules[selectedDate];
        if (daySchedule && daySchedule.timetable && daySchedule.timetable.length > 0) {
          const slotsText = daySchedule.timetable.map(slot => `${slot.timeSlot}: ${slot.activity}`).join(". ");
          const resp = `Offline mode: Here is your schedule today. ${slotsText}.`;
          setVoiceResponse(resp);
          handleSpeak(resp);
          return;
        } else {
          const todayTasks = tasks.filter(t => t.deadline === selectedDate);
          if (todayTasks.length > 0) {
            const tasksText = todayTasks.map(t => t.title).join(", ");
            const resp = `Offline mode: You have these tasks scheduled: ${tasksText}. Tap 'Generate AI Schedule' to organize them!`;
            setVoiceResponse(resp);
            handleSpeak(resp);
            return;
          } else {
            const resp = "Offline mode: You don't have any tasks scheduled today yet. Say 'add task write code' to get started! 🌸";
            setVoiceResponse(resp);
            handleSpeak(resp);
            return;
          }
        }
      }
  
      // 3. MOTIVATIONAL QUOTE
      if (cleanCmd.includes("quote") || cleanCmd.includes("motivation") || cleanCmd.includes("encourage") || cleanCmd.includes("wisdom")) {
        const activeSchedule = aiSchedules[selectedDate];
        const quote = activeSchedule?.focusQuote || "You are doing a wonderful job today! Remember, taking small steps leads to beautiful destinations. 🌈";
        const resp = `Nudgi offline quote of the day: ${quote}`;
        setVoiceResponse(resp);
        handleSpeak(quote);
        return;
      }
  
      // 4. TOGGLE HABIT
      if (cleanCmd.includes("habit") || cleanCmd.includes("complete habit") || cleanCmd.includes("toggle habit")) {
        const incompleteHabit = habits.find(h => !h.completedDays[selectedDate]);
        if (incompleteHabit) {
          handleToggleHabit(incompleteHabit.id, selectedDate);
          const resp = `Offline mode: I marked "${incompleteHabit.name}" as completed for today. Great job! ✨`;
          setVoiceResponse(resp);
          handleSpeak(resp);
          return;
        } else if (habits.length > 0) {
          const resp = "Offline mode: All your habits for today are completed! You are absolutely glowing! 🌟";
          setVoiceResponse(resp);
          handleSpeak(resp);
          return;
        } else {
          const resp = "Offline mode: You haven't added any habits yet. Create some in the habits tracker so we can track your streaks!";
          setVoiceResponse(resp);
          handleSpeak(resp);
          return;
        }
      }
  
      // 5. GENERIC FRIENDLY REPLY
      const friendlyFallback = `I heard "${cmdText}". Try saying 'add task prepare presentation', 'read schedule', 'complete habit', or 'tell me a quote'! 💖`;
      setVoiceResponse(friendlyFallback);
      handleSpeak(`I heard: ${cmdText}. You can say 'add task', 'read schedule', 'complete habit', or ask for a quote.`);
    }
  };

  // Toggle voice speech recognition
  const handleListen = () => {
    if (isListening) {
      setIsListening(false);
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        try {
          if ((window as any)._recognitionInstance) {
            (window as any)._recognitionInstance.stop();
          }
        } catch (err) {
          console.error(err);
        }
      }
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceResponse("Aww, voice recognition is not supported in this browser. But you can type commands below! 👇🌸");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    (window as any)._recognitionInstance = recognition;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceTranscript("Listening... Speak now! 🎧");
    };

    recognition.onerror = (event: any) => {
      console.error(event);
      setIsListening(false);
      setVoiceResponse(`Oops, I couldn't hear that. Try again or type below! 💖`);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setVoiceTranscript(`You said: "${transcript}"`);
      processVoiceCommand(transcript);
    };

    try {
      recognition.start();
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  // Manual query submission
  const handleVoiceCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualVoiceInput.trim()) return;
    const query = manualVoiceInput.trim();
    setVoiceTranscript(`Query: "${query}"`);
    processVoiceCommand(query);
    setManualVoiceInput("");
  };

  // Trigger initial recommendations once tasks are populated
  useEffect(() => {
    if (tasks.length > 0 && !personalizedRecs) {
      handleGetPersonalizedRecs();
    }
  }, [tasks]);

  const notificationsList = getDeadlineNotifications();

  // Selected date statistics & calculations
  const dateTasks = tasks.filter(t => t.deadline === selectedDate);
  const completedDateTasksCount = dateTasks.filter(t => t.completed).length;
  
  const completedHabitsCountForSelectedDate = habits.filter(h => !!h.completedDays[selectedDate]).length;

  const totalTasksCompletedGlobal = tasks.filter(t => t.completed).length;
  const bestHabitStreakGlobal = habits.length > 0 ? Math.max(...habits.map(h => h.streak)) : 0;

  // Calendar render functions
  const handlePrevMonth = () => {
    const prev = new Date(currentMonthDate);
    prev.setMonth(prev.getMonth() - 1);
    setCurrentMonthDate(prev);
  };

  const handleNextMonth = () => {
    const next = new Date(currentMonthDate);
    next.setMonth(next.getMonth() + 1);
    setCurrentMonthDate(next);
  };

  const getDaysInMonth = () => {
    const year = currentMonthDate.getFullYear();
    const month = currentMonthDate.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay(); // Sunday=0, Monday=1 etc.
    const totalDays = new Date(year, month + 1, 0).getDate();
    
    // Adjust first day index so Monday is first
    const startOffset = firstDayIndex === 0 ? 6 : firstDayIndex - 1;

    const days = [];
    
    // Padding from previous month
    const prevMonthEnd = new Date(year, month, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i--) {
      days.push({
        dayNum: prevMonthEnd - i,
        isCurrentMonth: false,
        dateStr: "",
      });
    }

    // Days in current month
    for (let i = 1; i <= totalDays; i++) {
      const monthStr = String(month + 1).padStart(2, "0");
      const dayStr = String(i).padStart(2, "0");
      days.push({
        dayNum: i,
        isCurrentMonth: true,
        dateStr: `${year}-${monthStr}-${dayStr}`,
      });
    }

    return days;
  };

  const calendarDays = getDaysInMonth();
  const currentMonthLabel = currentMonthDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const activeSchedule = aiSchedules[selectedDate];

  if (!profile.name || !profile.email) {
    return <LoginPage onComplete={handleOnboardingComplete} />;
  }

  return (
    <div 
      className={`min-h-screen ${currentTheme.bg} text-slate-800 flex flex-col font-sans transition-all duration-500 pb-12`}
      style={getThemeBackgroundStyle()}
    >
      
      {/* Top Cute Navbar */}
      <nav className="h-18 px-6 sm:px-10 flex items-center justify-between border-b border-rose-100 bg-white/70 backdrop-blur-md sticky top-0 z-40 shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-rose-200 to-violet-200 rounded-2xl flex items-center justify-center shadow-inner animate-spin-slow">
            <span className="text-xl">✨</span>
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight bg-gradient-to-r from-rose-400 via-pink-400 to-violet-400 bg-clip-text text-transparent">Nudgi</h1>
            <p className="text-[10px] font-mono font-bold text-violet-400 uppercase tracking-widest">Pastel Coach</p>
          </div>
        </div>

        {/* Tab & Theme selector container */}
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Main Navigation Tabs */}
          <div className="flex bg-slate-100/80 p-1.5 rounded-2xl border border-gray-100 shadow-inner">
            <button
              onClick={() => setActiveTab("workspace")}
              className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1 ${
                activeTab === "workspace" 
                  ? `${currentTheme.primary} shadow-md scale-105` 
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <Brain size={14} />
              <span className="hidden sm:inline">Bento Work</span>
            </button>
            <button
              onClick={() => setActiveTab("habits")}
              className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1 ${
                activeTab === "habits" 
                  ? `${currentTheme.primary} shadow-md scale-105` 
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <Flame size={14} />
              <span className="hidden sm:inline">Daily Habits</span>
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1 ${
                activeTab === "profile" 
                  ? `${currentTheme.primary} shadow-md scale-105` 
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <User size={14} />
              <span className="hidden sm:inline">My Profile</span>
            </button>
          </div>

          {/* Theme Palette Circle dropdown / clicker */}
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-full shadow-inner border border-gray-100 max-w-[200px] sm:max-w-none overflow-x-auto scrollbar-none">
            {(Object.keys(pastelThemes) as ThemeType[]).map((tKey) => {
              const th = pastelThemes[tKey];
              const isSelected = themeKey === tKey;
              return (
                <button
                  key={tKey}
                  title={th.name}
                  onClick={() => saveTheme(tKey)}
                  className={`w-6 h-6 rounded-full transition-all duration-300 border-2 shrink-0 ${
                    isSelected ? "border-slate-800 scale-110 shadow-sm" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                  style={{
                    backgroundColor: 
                      tKey === "pink" ? "#fb7185" : 
                      tKey === "lavender" ? "#a78bfa" : 
                      tKey === "mint" ? "#34d399" : 
                      tKey === "peach" ? "#fbbf24" : 
                      tKey === "blue" ? "#38bdf8" : 
                      tKey === "harry-potter" ? "#740001" : 
                      tKey === "shinchan" ? "#E11D48" : 
                      tKey === "garden" ? "#10B981" : 
                      "#8C6239" // cozy-cafe
                  }}
                />
              );
            })}
          </div>

          {/* Dynamic Deadlines bell notification icon */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-gray-100 text-slate-600 relative transition-all duration-200"
            >
              <Bell size={18} className={notificationsList.some(n => n.type === "warning") ? "animate-bounce text-amber-500" : ""} />
              {notificationsList.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </button>

            {/* Notification Modal / dropdown */}
            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="absolute right-0 mt-3 w-80 bg-white rounded-3xl p-5 shadow-xl border border-gray-100 z-50 flex flex-col gap-3"
                >
                  <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                    <h4 className="font-extrabold text-sm text-gray-800">Deadlines & Alerts</h4>
                    <span className="text-[10px] bg-rose-50 text-rose-600 font-bold px-2 py-0.5 rounded-full font-mono">Proactive</span>
                  </div>
                  <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                    {notificationsList.map((notif) => (
                      <div key={notif.id} className="p-2.5 rounded-2xl bg-slate-50/70 border border-gray-100 flex gap-3 text-left">
                        <span className="text-lg">📢</span>
                        <div>
                          <p className="text-xs font-bold text-gray-800">{notif.title}</p>
                          <p className="text-[11px] text-gray-500 mt-0.5">{notif.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-8 py-6">
        
        {activeTab === "profile" && (
          <ProfilePage
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            theme={currentTheme}
            stats={{
              totalTasksCompleted: totalTasksCompletedGlobal,
              totalTasksCount: tasks.length,
              totalHabitsStreak: bestHabitStreakGlobal,
              habitCompletionRate: habits.length > 0 ? Math.round((habits.filter(h => Object.keys(h.completedDays).length > 0).length / habits.length) * 100) : 0,
            }}
            onLogout={handleLogout}
          />
        )}

        {activeTab === "habits" && (
          <HabitTracker
            habits={habits}
            onAddHabit={handleAddHabit}
            onToggleHabit={handleToggleHabit}
            onDeleteHabit={handleDeleteHabit}
            theme={currentTheme}
            selectedDate={selectedDate}
          />
        )}

        {activeTab === "workspace" && (
          <div className="grid grid-cols-12 gap-5 auto-rows-[minmax(140px,auto)]">
            
            {/* Cell 1: Quick Profile & Goal Progress Card (col-span-3, row-span-2) */}
            <div className="col-span-12 md:col-span-4 lg:col-span-3 bg-white rounded-[32px] p-6 border border-pink-50 shadow-sm flex flex-col justify-between relative overflow-hidden min-h-[250px]">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-rose-100/40 to-transparent rounded-full pointer-events-none" />
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-14 h-14 bg-gradient-to-tr from-pink-200 to-indigo-200 rounded-full flex items-center justify-center text-2xl border-2 border-white shadow-sm">
                    {getAvatarEmoji(profile.avatar)}
                  </div>
                  <div>
                    <h2 className="font-extrabold text-gray-800 tracking-tight leading-tight">{profile.name || "Lovely User"}</h2>
                    <p className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">Level 12 Master</p>
                  </div>
                </div>
                <p className="text-xs text-slate-500 italic line-clamp-2">"{profile.bio || "Blooming beautifully into my dreams! 🌸"}"</p>
              </div>

              <div className="space-y-2 mt-4">
                {/* Daily tasks target completion bar */}
                <div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mb-1">
                    <span>TASKS DUE TODAY</span>
                    <span className="font-bold text-slate-700">
                      {completedDateTasksCount} / {Math.max(dateTasks.length, profile.dailyGoalTasks || (dateTasks.length > 0 ? 0 : 3))}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-pink-400 transition-all duration-500" 
                      style={{ 
                        width: `${Math.min(
                          100, 
                          Math.max(dateTasks.length, profile.dailyGoalTasks) > 0 
                            ? (completedDateTasksCount / Math.max(dateTasks.length, profile.dailyGoalTasks)) * 100 
                            : 0
                        )}%` 
                      }} 
                    />
                  </div>
                </div>

                {/* Daily habits target completion bar */}
                <div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mb-1">
                    <span>DAILY HABITS COMPLETED</span>
                    <span className="font-bold text-slate-700">
                      {completedHabitsCountForSelectedDate} / {Math.max(habits.length, profile.dailyGoalHabits || (habits.length > 0 ? 0 : 2))}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-violet-400 transition-all duration-500" 
                      style={{ 
                        width: `${Math.min(
                          100, 
                          Math.max(habits.length, profile.dailyGoalHabits) > 0 
                            ? (completedHabitsCountForSelectedDate / Math.max(habits.length, profile.dailyGoalHabits)) * 100 
                            : 0
                        )}%` 
                      }} 
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Cell 2: Upcoming Deadlines Notification Widget (col-span-3, row-span-1) */}
            <div className="col-span-12 sm:col-span-6 md:col-span-4 lg:col-span-3 bg-white rounded-[32px] p-5 border border-pink-50 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono font-extrabold text-amber-500 uppercase tracking-widest">Impending Due</span>
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              </div>

              <div className="my-3 flex items-start gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-600 shrink-0">
                  <Clock size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-gray-700 mb-1">Next Priority Deadline</p>
                  {(() => {
                    const todayTasks = tasks.filter(t => !t.completed && t.deadline === selectedDate);
                    if (todayTasks.length > 0) {
                      const firstTask = todayTasks[0];
                      return (
                        <div className="flex flex-col gap-1.5 mt-1">
                          <p className="text-xs font-bold text-slate-700 break-words leading-relaxed">
                            "{firstTask.title}"
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className={`text-[8px] uppercase font-mono font-bold px-1.5 py-0.5 rounded-full ${
                              firstTask.priority === "high" 
                                ? "bg-rose-100 text-rose-600 border border-rose-200/50" 
                                : firstTask.priority === "medium" 
                                ? "bg-amber-100 text-amber-600 border border-amber-200/50" 
                                : "bg-sky-100 text-sky-600 border border-sky-200/50"
                            }`}>
                              {firstTask.priority}
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono">⏱️ {firstTask.estimatedDuration}m</span>
                          </div>
                        </div>
                      );
                    }
                    return (
                      <p className="text-xs text-slate-400 mt-1 font-medium">
                        No immediate task deadlines left today!
                      </p>
                    );
                  })()}
                </div>
              </div>

              <div className="text-[10px] font-semibold text-amber-700 bg-amber-50 rounded-xl px-3 py-1.5 flex items-center gap-1.5">
                <AlertCircle size={12} />
                <span>AI TIP: Keep task durations below 60m to optimize!</span>
              </div>
            </div>

            {/* Cell 3: Interactive Calendar Card (col-span-3, row-span-2) */}
            <div className="col-span-12 sm:col-span-6 md:col-span-4 lg:col-span-3 bg-violet-50/40 rounded-[32px] p-5 border border-violet-100 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-extrabold text-sm text-gray-800">{currentMonthLabel}</h3>
                  <div className="flex gap-1 bg-white/80 p-0.5 rounded-lg border border-violet-100">
                    <button onClick={handlePrevMonth} className="w-5 h-5 flex items-center justify-center text-xs hover:bg-violet-100 rounded transition-all">
                      <ChevronLeft size={12} />
                    </button>
                    <button onClick={handleNextMonth} className="w-5 h-5 flex items-center justify-center text-xs hover:bg-violet-100 rounded transition-all">
                      <ChevronRight size={12} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-0.5 text-center mb-1">
                  {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                    <span key={i} className="text-[9px] font-mono font-bold text-violet-400 uppercase">{d}</span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {calendarDays.map((day, idx) => {
                    const isSelected = selectedDate === day.dateStr;
                    const isToday = getLocalDateString(new Date()) === day.dateStr;
                    const hasTasksOnDay = tasks.some(t => t.deadline === day.dateStr && !t.completed);
                    
                    return (
                      <button
                        key={idx}
                        onClick={() => day.dateStr && setSelectedDate(day.dateStr)}
                        disabled={!day.isCurrentMonth}
                        className={`text-xs py-1.5 rounded-xl font-bold transition-all relative flex flex-col items-center justify-center ${
                          !day.isCurrentMonth
                            ? "text-slate-300 opacity-25 cursor-default"
                            : isSelected
                            ? "bg-violet-400 text-white scale-105 shadow-sm"
                            : isToday
                            ? "bg-rose-100 text-rose-700 border border-rose-200"
                            : "hover:bg-violet-50 text-slate-700"
                        }`}
                      >
                        <span>{day.dayNum}</span>
                        {hasTasksOnDay && day.isCurrentMonth && (
                          <span className={`absolute bottom-0.5 w-1.5 h-1.5 rounded-full ${isSelected ? "bg-white" : "bg-rose-400"}`} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 pt-2 border-t border-violet-100/50 flex items-center justify-between text-[11px] text-violet-600 font-semibold font-mono">
                <span>Selected Date:</span>
                <span>{selectedDate}</span>
              </div>
            </div>

            {/* Cell 4: Tasks List & Task Creator (col-span-6, row-span-3) */}
            <div className="col-span-12 lg:col-span-6 bg-white rounded-[32px] p-6 border border-pink-50 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="text-lg font-black text-gray-800 tracking-tight">Focus Tasks</h3>
                    <p className="text-xs text-slate-400">Deadlines and to-dos registered for {selectedDate}</p>
                  </div>

                  {/* Task Filters */}
                  <div className="flex gap-1 bg-slate-50 border border-gray-100 p-0.5 rounded-xl">
                    {(["all", "active", "completed"] as const).map(f => (
                      <button
                        key={f}
                        onClick={() => setTaskFilter(f)}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all capitalize ${
                          taskFilter === f
                            ? `${currentTheme.primary} shadow-sm`
                            : "text-gray-400 hover:text-gray-600"
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tasks List rendering */}
                <div className="space-y-2.5 max-h-[190px] overflow-y-auto pr-1">
                  {dateTasks.filter(t => {
                    if (taskFilter === "active") return !t.completed;
                    if (taskFilter === "completed") return t.completed;
                    return true;
                  }).length === 0 ? (
                    <div className="text-center py-6">
                      <span className="text-2xl">💮</span>
                      <p className="text-xs font-semibold text-slate-400 mt-1">No tasks for this beautiful day yet.</p>
                    </div>
                  ) : (
                    dateTasks.filter(t => {
                      if (taskFilter === "active") return !t.completed;
                      if (taskFilter === "completed") return t.completed;
                      return true;
                    }).map(task => (
                      <div 
                        key={task.id} 
                        className={`p-3 rounded-2xl border transition-all duration-300 flex items-center justify-between ${
                          task.completed 
                            ? "bg-slate-50/50 border-slate-100 opacity-60" 
                            : "bg-white border-rose-50 hover:border-violet-100 hover:shadow-sm"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleToggleTask(task.id)}
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                              task.completed 
                                ? "bg-emerald-400 border-transparent text-white" 
                                : "border-slate-300 hover:border-rose-400 bg-white text-transparent"
                            }`}
                          >
                            <CheckCircle2 size={12} className="text-white" />
                          </button>
                          <div>
                            <p className={`text-xs font-bold text-gray-700 ${task.completed ? "line-through text-slate-400" : ""}`}>{task.title}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className={`text-[9px] uppercase font-mono font-bold px-1.5 py-0.5 rounded-full ${
                                task.priority === "high" 
                                  ? "bg-rose-50 text-rose-500" 
                                  : task.priority === "medium" 
                                  ? "bg-amber-50 text-amber-500" 
                                  : "bg-sky-50 text-sky-500"
                              }`}>
                                {task.priority}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">⏱️ {task.estimatedDuration}m</span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="p-1.5 hover:bg-rose-50 rounded-lg text-slate-300 hover:text-rose-500 transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Add New Task Form inline */}
              <form onSubmit={handleAddTask} className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-2.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="Enter focus task name... ✨"
                    className="flex-1 px-4 py-2 rounded-xl border border-gray-100 bg-slate-50/50 text-xs focus:outline-none focus:ring-1 focus:ring-violet-300"
                    required
                  />
                  <button
                    type="submit"
                    className={`px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all ${currentTheme.primary}`}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 text-slate-500">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold font-mono">Priority:</span>
                    {(["low", "medium", "high"] as const).map(p => (
                      <button
                        type="button"
                        key={p}
                        onClick={() => setNewTaskPriority(p)}
                        className={`px-2 py-0.5 rounded-md text-[9px] font-bold capitalize transition-all border ${
                          newTaskPriority === p
                            ? "bg-slate-700 text-white border-transparent"
                            : "border-gray-200 bg-white hover:bg-gray-50 text-gray-500"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-bold font-mono">Est:</span>
                    <input
                      type="number"
                      min={5}
                      max={480}
                      value={newTaskDuration}
                      onChange={(e) => setNewTaskDuration(Number(e.target.value))}
                      className="w-12 px-1 py-0.5 rounded border border-gray-200 bg-white text-[10px] font-bold text-center text-slate-700 focus:outline-none"
                    />
                    <span className="text-[10px] font-mono">min</span>
                  </div>
                </div>
              </form>
            </div>

            {/* Cell 5: AI Companion Smart Timetable Card (col-span-6, row-span-4) */}
            <div className="col-span-12 md:col-span-8 lg:col-span-6 bg-white rounded-[32px] p-6 border border-pink-50 shadow-sm flex flex-col justify-between min-h-[350px]">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-black text-gray-800 flex items-center gap-1.5">
                      AI Smart Timeline <Sparkles size={16} className="text-violet-400" />
                    </h3>
                    <p className="text-xs text-slate-400">Optimized hourly planner to complete deadlines without panic</p>
                  </div>
                  <span className="bg-emerald-100 text-emerald-600 text-[9px] font-mono font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                    AI Scheduled
                  </span>
                </div>

                {isAiLoading ? (
                  <div className="py-16 text-center flex flex-col items-center justify-center gap-2">
                    <div className="w-8 h-8 rounded-full border-4 border-violet-100 border-t-violet-400 animate-spin" />
                    <p className="text-xs font-semibold text-violet-500 font-mono animate-pulse">Syncing task deadlines with orbital stars... ✨</p>
                  </div>
                ) : activeSchedule ? (
                  <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                    {activeSchedule.timetable.map((slot, index) => (
                      <div key={index} className="flex gap-4 items-start">
                        <p className="w-24 text-[10px] font-bold font-mono text-violet-400 pt-1 text-right">{slot.timeSlot}</p>
                        <div className={`flex-1 p-3 rounded-2xl border-l-4 text-xs ${
                          slot.type === "task" 
                            ? "bg-rose-50/50 border-rose-300" 
                            : slot.type === "habit" 
                            ? "bg-violet-50/50 border-violet-300" 
                            : "bg-emerald-50/50 border-emerald-300"
                        }`}>
                          <p className="font-extrabold text-slate-800">{slot.activity}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5 italic">💡 {slot.reason}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-100 flex flex-col items-center justify-center">
                    <span className="text-3xl mb-1.5">🤖</span>
                    <p className="text-xs font-bold text-slate-700">Timeline not configured for this date.</p>
                    <p className="text-[10px] text-slate-400 max-w-xs mt-1">Let the coach optimalize task blocks and habits chronologically so you meet deadlines comfortably!</p>
                  </div>
                )}

                {activeSchedule && activeSchedule.isFallback && (
                  <div className="mt-3 p-3 bg-amber-50/80 rounded-2xl border border-amber-200/50 text-[10px] text-amber-900 font-medium flex items-start gap-2">
                    <span className="text-sm">🌸</span>
                    <div>
                      <p className="font-extrabold text-amber-950">Cozy Backup Mode Activated</p>
                      <p className="text-amber-700 font-medium mt-0.5 leading-relaxed">
                        The AI cosmic stars are busy right now (experiencing high demand or quota limits). No worries! Nudgi's local rule-based engine has calculated a perfect cozy schedule for you to smash your deadlines on time!
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Quote banner and CTA block */}
              <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-3">
                {activeSchedule && activeSchedule.focusQuote && (
                  <p className="text-[11px] italic text-center text-indigo-700 font-medium bg-indigo-50/50 rounded-2xl px-4 py-2 border border-indigo-100/30">
                    {activeSchedule.focusQuote}
                  </p>
                )}
                
                <div className="flex justify-between items-center bg-slate-950 rounded-2xl p-3.5 shadow-sm text-white">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">🧁</span>
                    <div>
                      <p className="text-xs font-bold">Pastel Smart Planner</p>
                      <p className="text-[10px] text-slate-400">Restructure tasks logically</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleRequestAiSchedule}
                    className="px-4 py-2 bg-white text-slate-900 text-[10px] font-black rounded-xl hover:bg-slate-100 transition-all flex items-center gap-1.5"
                  >
                    <span>Generate AI Schedule</span>
                    <Sparkles size={11} className="text-violet-500 animate-spin-slow" />
                  </button>
                </div>
              </div>
            </div>

            {/* Cell 6: Quick Habits Checklist Widget (col-span-3, row-span-2) */}
            <div className="col-span-12 sm:col-span-6 md:col-span-4 lg:col-span-3 bg-white rounded-[32px] p-5 border border-pink-50 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-extrabold text-sm text-gray-800 mb-2 flex items-center gap-1">
                  <span>💧</span> Mini Habit Box
                </h3>
                <p className="text-[10px] text-slate-400 mb-3">Instant toggle habit checklist for today</p>
                
                <div className="space-y-2">
                  {habits.map(habit => {
                    const isCompleted = !!habit.completedDays[selectedDate];
                    return (
                      <button
                        key={habit.id}
                        onClick={() => handleToggleHabit(habit.id, selectedDate)}
                        className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between text-xs transition-all ${
                          isCompleted 
                            ? "bg-emerald-50/40 border-emerald-100 text-slate-400 font-bold line-through" 
                            : "bg-slate-50/50 hover:bg-slate-100/50 border-slate-100 text-slate-700 font-semibold"
                        }`}
                      >
                        <span className="truncate">{habit.name}</span>
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                          isCompleted ? "bg-emerald-400 border-transparent text-white" : "border-slate-300"
                        }`}>
                          {isCompleted && <CheckSquare size={10} />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 pt-2 border-t border-slate-100 flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase font-mono">
                <span>Active Streak:</span>
                <span className="text-amber-500 font-black">{bestHabitStreakGlobal} days</span>
              </div>
            </div>

            {/* Cell 7: AI Advisor Daily Insight Box (col-span-3, row-span-2) */}
            <div className="col-span-12 sm:col-span-6 md:col-span-4 lg:col-span-3 bg-gradient-to-br from-amber-50/70 to-rose-50/40 rounded-[32px] p-5 border border-amber-100 flex flex-col justify-between shadow-sm">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-extrabold text-sm text-amber-900 flex items-center gap-1">
                    <span>💡</span> Coach Insights
                  </h3>
                  <button 
                    onClick={handleGetPersonalizedRecs}
                    disabled={isRecsLoading}
                    className="p-1.5 bg-white/80 hover:bg-white rounded-lg border border-amber-200/40 text-[9px] font-black text-amber-800 transition-all flex items-center gap-1 shadow-xs"
                  >
                    <Sparkles size={9} className={`${isRecsLoading ? "animate-spin text-amber-500" : "text-amber-600"}`} />
                    <span>{isRecsLoading ? "Analyzing..." : "Refresh"}</span>
                  </button>
                </div>
                
                {isRecsLoading ? (
                  <div className="py-12 text-center flex flex-col items-center justify-center">
                    <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[10px] text-amber-700/80 font-bold mt-2">Nudgi is reading your vibes...</p>
                  </div>
                ) : personalizedRecs ? (
                  <div className="space-y-3 my-2">
                    {/* Fallback Badge */}
                    {personalizedRecs.isFallback && (
                      <div className="p-2.5 bg-amber-50/80 rounded-2xl border border-amber-200/50 text-[9px] text-amber-950 font-bold leading-normal flex items-start gap-1.5 shadow-2xs">
                        <span className="text-xs">🌸</span>
                        <div>
                          <p className="font-extrabold text-amber-900">Cozy Backup Advisor Active</p>
                          <p className="text-amber-700/90 font-medium text-[8.5px] mt-0.5">
                            AI is currently busy, so Nudgi's offline helper has drafted beautiful tailored tips for you!
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Nudgi Score */}
                    <div className="p-3 bg-white/90 rounded-2xl border border-amber-100 shadow-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-extrabold text-amber-950/80 uppercase tracking-wider font-mono">Cozy Nudgi Balance</span>
                        <span className="text-sm font-black text-rose-500 bg-rose-50 px-2 py-0.5 rounded-full">{personalizedRecs.auraScore}%</span>
                      </div>
                      
                      {/* Bar indicator */}
                      <div className="w-full h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-amber-400 to-rose-400 transition-all duration-1000"
                          style={{ width: `${personalizedRecs.auraScore}%` }}
                        />
                      </div>
                      <p className="text-[9px] text-slate-500 font-medium leading-relaxed mt-1.5 italic">
                        "{personalizedRecs.auraScoreReason}"
                      </p>
                    </div>

                    {/* Workload Analysis */}
                    <div className="p-2.5 bg-amber-100/30 rounded-xl border border-amber-200/20">
                      <p className="text-[10px] font-bold text-amber-900 uppercase tracking-wide font-mono">Workload Analysis</p>
                      <p className="text-[10px] leading-relaxed text-slate-600 mt-0.5">{personalizedRecs.workloadAnalysis}</p>
                    </div>

                    {/* Actionable tips */}
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Tailored Recommendations</p>
                      {personalizedRecs.actionableTips.map((tip, idx) => (
                        <div key={idx} className="p-2.5 bg-white/70 rounded-xl shadow-xs border border-rose-100/50 flex items-start gap-1.5">
                          <span className="text-xs">🍬</span>
                          <p className="text-[10px] leading-relaxed text-slate-600 font-medium">{tip}</p>
                        </div>
                      ))}
                    </div>

                    {/* Mindfulness Advice */}
                    <div className="p-2.5 bg-rose-50/50 rounded-xl border border-rose-100/30">
                      <p className="text-[10px] font-bold text-rose-700 uppercase tracking-wide font-mono flex items-center gap-1">
                        <span>🌸</span> Self-care Prescription
                      </p>
                      <p className="text-[10px] leading-relaxed text-rose-900 mt-0.5 font-medium italic">{personalizedRecs.mindfulnessAdvice}</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5 my-3">
                    <div className="p-2.5 bg-white rounded-xl shadow-sm border border-amber-100/50">
                      <p className="text-[10px] font-bold text-amber-500 uppercase">Optimization</p>
                      <p className="text-[10px] leading-relaxed text-slate-500 mt-0.5">Move high-priority tasks with upcoming deadlines to 09:00 AM to double focus!</p>
                    </div>
                    <div className="p-2.5 bg-white rounded-xl shadow-sm border border-amber-100/50">
                      <p className="text-[10px] font-bold text-violet-500 uppercase">Pattern Warning</p>
                      <p className="text-[10px] leading-relaxed text-slate-500 mt-0.5">Hydration levels usually dip in the afternoon. Set water habits accordingly!</p>
                    </div>
                    <button
                      onClick={handleGetPersonalizedRecs}
                      className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-[10px] font-bold shadow-xs transition-all"
                    >
                      Analyze My Workload Balance 🌸
                    </button>
                  </div>
                )}
              </div>

              <p className="text-[9px] font-mono text-center text-slate-400">Nudgi AI Productivity Companion v2.5</p>
            </div>

            {/* Cell 8: Habit Analytics Board - Weekly and Monthly Completion Blocks (col-span-12 md:col-span-8 lg:col-span-6) */}
            <div className="col-span-12 md:col-span-8 lg:col-span-6 bg-white rounded-[32px] p-6 border border-pink-50 shadow-sm flex flex-col justify-between min-h-[460px]">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="text-lg font-black text-gray-800 flex items-center gap-1.5">
                      <span>📊</span> Ritual Analytics Board
                    </h3>
                    <p className="text-xs text-slate-400">Weekly and monthly habit completion in block form</p>
                  </div>
                  <span className="text-[10px] bg-violet-100 text-violet-700 font-bold px-2.5 py-1 rounded-full font-mono uppercase">
                    Interactive Grid
                  </span>
                </div>

                {habits.length === 0 ? (
                  <div className="py-12 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-100 flex flex-col items-center justify-center">
                    <span className="text-3xl mb-1.5">🌱</span>
                    <p className="text-xs font-bold text-slate-700">No habits registered yet.</p>
                    <p className="text-[10px] text-slate-400 max-w-xs mt-1">Add habits inside the "Daily Habits" tab to start visualizing your beautiful consistency streaks!</p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* 1. Weekly Progress Grid (Past 7 Days Blocks) */}
                    <div>
                      <h4 className="text-[10.5px] font-bold text-slate-400 uppercase tracking-widest font-mono mb-2.5">
                        Weekly Streak Overview (7-Day Completion Blocks)
                      </h4>
                      <div className="grid grid-cols-7 gap-2">
                        {(() => {
                          // Get past 7 days starting from selectedDate
                          const days = [];
                          const baseDate = new Date(selectedDate);
                          for (let i = 6; i >= 0; i--) {
                            const d = new Date(baseDate);
                            d.setDate(baseDate.getDate() - i);
                            const year = d.getFullYear();
                            const month = String(d.getMonth() + 1).padStart(2, "0");
                            const date = String(d.getDate()).padStart(2, "0");
                            const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
                            days.push({
                              dateStr: `${year}-${month}-${date}`,
                              dayLabel: dayName,
                              dateNum: d.getDate(),
                            });
                          }

                          return days.map(day => {
                            const doneCount = habits.filter(h => h.completedDays[day.dateStr]).length;
                            const totalCount = habits.length;
                            const ratio = totalCount > 0 ? doneCount / totalCount : 0;
                            const isToday = day.dateStr === selectedDate;

                            // Determine color based on completion percentage
                            let blockColor = "bg-slate-50 border-slate-100 text-slate-400";
                            if (doneCount > 0) {
                              if (ratio < 0.4) {
                                blockColor = "bg-violet-50 text-violet-500 border-violet-100/50";
                              } else if (ratio < 0.8) {
                                blockColor = "bg-violet-100 text-violet-700 border-violet-200/50";
                              } else {
                                blockColor = "bg-violet-400 text-white border-transparent shadow-sm";
                              }
                            }

                            return (
                              <div
                                key={day.dateStr}
                                className={`flex flex-col items-center justify-center p-2 rounded-2xl border text-center transition-all ${blockColor} ${
                                  isToday ? "ring-2 ring-pink-300 ring-offset-2 scale-102" : ""
                                }`}
                                title={`${day.dayLabel} ${day.dateNum}: ${doneCount}/${totalCount} Completed`}
                              >
                                <span className="text-[10px] font-mono font-black uppercase leading-none">{day.dayLabel}</span>
                                <span className="text-sm font-bold tracking-tight mt-1 leading-none">{day.dateNum}</span>
                                <span className="text-[8px] font-bold font-mono mt-1 opacity-80">{doneCount}/{totalCount}</span>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>

                    {/* 2. Monthly Contribution Grid (30-Day Heatmap row for each habit) */}
                    <div>
                      <div className="flex justify-between items-center mb-2.5">
                        <h4 className="text-[10.5px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                          Monthly Ritual Boards (Past 30-Day Heatmaps)
                        </h4>
                        <span className="text-[9px] text-slate-400 font-bold font-mono">Auto-synced tracker 🔄</span>
                      </div>

                      <div className="space-y-3.5 max-h-[340px] overflow-y-auto pr-1">
                        {habits.map(habit => {
                          const days30 = [];
                          const baseDate = new Date(selectedDate);
                          for (let i = 29; i >= 0; i--) {
                            const d = new Date(baseDate);
                            d.setDate(baseDate.getDate() - i);
                            const year = d.getFullYear();
                            const month = String(d.getMonth() + 1).padStart(2, "0");
                            const date = String(d.getDate()).padStart(2, "0");
                            days30.push({
                              dateStr: `${year}-${month}-${date}`,
                              dayLabel: d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" }),
                              dateNum: d.getDate(),
                            });
                          }

                          const completedCount = days30.filter(d => habit.completedDays[d.dateStr]).length;
                          const monthlyPercentage = Math.round((completedCount / 30) * 100);

                          return (
                            <div key={habit.id} className="p-3 bg-slate-50/50 rounded-2xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs">✨</span>
                                  <p className="text-xs font-black text-gray-700 truncate">{habit.name}</p>
                                </div>
                                <div className="flex items-center gap-2 mt-0.5 text-[9px] font-mono text-slate-400 font-bold">
                                  <span>Monthly: {completedCount}/30 days</span>
                                  <span className="text-violet-500">({monthlyPercentage}%)</span>
                                </div>
                              </div>

                              {/* 30 blocks container */}
                              <div className="flex flex-wrap gap-1 items-center max-w-[240px]">
                                {days30.map(day => {
                                  const isCompleted = !!habit.completedDays[day.dateStr];
                                  const isToday = day.dateStr === selectedDate;

                                  return (
                                    <div
                                      key={day.dateStr}
                                      className={`w-3.5 h-3.5 rounded-[4px] border transition-all ${
                                        isCompleted
                                          ? "bg-violet-400 border-violet-500 shadow-2xs"
                                          : "bg-white border-slate-200/60"
                                      } ${isToday ? "ring-1 ring-pink-400 ring-offset-0.5" : ""}`}
                                      title={`${day.dayLabel}: ${isCompleted ? "Completed" : "Incomplete"}`}
                                    />
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Summary Metrics Footer */}
              {habits.length > 0 && (
                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-xs">🏆</span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase font-mono">Consistency Status:</span>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-right">
                      <p className="text-[9px] text-slate-400 font-mono font-bold leading-none uppercase">Weekly Average</p>
                      <p className="text-xs font-extrabold text-slate-700 mt-1">
                        {(() => {
                          const baseDate = new Date(selectedDate);
                          let totalWeeklySlots = 0;
                          let completedWeeklySlots = 0;
                          for (let i = 6; i >= 0; i--) {
                            const d = new Date(baseDate);
                            d.setDate(baseDate.getDate() - i);
                            const year = d.getFullYear();
                            const month = String(d.getMonth() + 1).padStart(2, "0");
                            const date = String(d.getDate()).padStart(2, "0");
                            const dStr = `${year}-${month}-${date}`;
                            
                            totalWeeklySlots += habits.length;
                            completedWeeklySlots += habits.filter(h => h.completedDays[dStr]).length;
                          }
                          return totalWeeklySlots > 0 ? `${Math.round((completedWeeklySlots / totalWeeklySlots) * 100)}%` : "0%";
                        })()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-slate-400 font-mono font-bold leading-none uppercase">Monthly Average</p>
                      <p className="text-xs font-extrabold text-violet-600 mt-1">
                        {(() => {
                          const baseDate = new Date(selectedDate);
                          let totalMonthlySlots = 0;
                          let completedMonthlySlots = 0;
                          for (let i = 29; i >= 0; i--) {
                            const d = new Date(baseDate);
                            d.setDate(baseDate.getDate() - i);
                            const dStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
                            
                            totalMonthlySlots += habits.length;
                            completedMonthlySlots += habits.filter(h => h.completedDays[dStr]).length;
                          }
                          return totalMonthlySlots > 0 ? `${Math.round((completedMonthlySlots / totalMonthlySlots) * 100)}%` : "0%";
                        })()}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Cell 7.5: Overwhelm & Deadline Helper Widget (col-span-12) */}
            <div className="col-span-12 bg-gradient-to-br from-indigo-50/70 to-pink-50/40 rounded-[32px] p-6 border border-indigo-100 flex flex-col justify-between shadow-sm min-h-[300px]">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="font-extrabold text-base text-indigo-950 flex items-center gap-1.5">
                      <span>🩹</span> Personalized Overwhelm & Deadline Helper
                    </h3>
                    <p className="text-xs text-slate-400">Let Nudgi prioritize your task load to rescue your peace of mind</p>
                  </div>
                  <span className="text-[10px] bg-indigo-100 text-indigo-700 font-bold px-2.5 py-1 rounded-full font-mono uppercase">
                    Anti-Stress Triage
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-2">
                  {/* Left Column: Triage Input Form */}
                  <div className="md:col-span-4 space-y-4">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Feeling overwhelmed with too many objectives? Pick your current energy and stress state, and we will formulate a soft, prioritized path forward.
                    </p>

                    <div className="bg-white/90 rounded-2xl p-4 border border-indigo-100/60 space-y-4 shadow-xs">
                      <div>
                        <label className="text-xs font-bold text-indigo-950 block mb-1">
                          ⚡ Energy / hours of focus left: <span className="text-indigo-600 font-mono font-black">{energyHours}h</span>
                        </label>
                        <input 
                          type="range" 
                          min="1" 
                          max="8" 
                          value={energyHours}
                          onChange={(e) => setEnergyHours(Number(e.target.value))}
                          className="w-full h-1 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                        />
                        <div className="flex justify-between text-[9px] font-bold text-slate-400 font-mono mt-1">
                          <span>1h (Quick)</span>
                          <span>4h</span>
                          <span>8h (Deep Focus)</span>
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-indigo-950 block mb-1.5">
                          🫨 Current stress / confusion level:
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {(["low", "medium", "high"] as const).map((level) => {
                            const labelMap = { low: "😊 Low", medium: "🫨 Mid", high: "🤯 High" };
                            const isActive = stressLevel === level;
                            return (
                              <button
                                key={level}
                                type="button"
                                onClick={() => setStressLevel(level)}
                                className={`py-1.5 text-xs font-black rounded-xl border transition-all ${
                                  isActive 
                                    ? "bg-indigo-600 text-white border-transparent shadow-xs" 
                                    : "bg-white hover:bg-slate-50 text-slate-600 border-slate-200"
                                }`}
                              >
                                {labelMap[level]}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleGetOverwhelmPlan}
                        disabled={isOverwhelmLoading}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-xs transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        <Sparkles size={12} className={isOverwhelmLoading ? "animate-spin text-pink-300" : ""} />
                        <span>{isOverwhelmLoading ? "Formulating plan..." : "Formulate Triage Plan ⚡"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Right Column: Output / Action Plan */}
                  <div className="md:col-span-8">
                    {isOverwhelmLoading ? (
                      <div className="h-full py-12 text-center flex flex-col items-center justify-center bg-white/40 rounded-3xl border border-dashed border-indigo-100 min-h-[220px]">
                        <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-xs text-indigo-700 font-bold mt-3">Sorting out your clutter & priorities...</p>
                        <p className="text-[10px] text-slate-400 mt-1">Nudgi is balancing your deadline load.</p>
                      </div>
                    ) : overwhelmPlan ? (
                      <div className="space-y-4">
                        {/* Triage Message */}
                        <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 shadow-3xs">
                          <p className="text-xs leading-relaxed text-indigo-950 font-medium">
                            "{overwhelmPlan.triageMessage}"
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Urgent Tasks */}
                          <div>
                            <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest font-mono mb-2">
                              🚨 DO FIRST (High-Priority Focus)
                            </p>
                            {overwhelmPlan.urgentTasks.map((t, idx) => (
                              <div key={idx} className="p-3 bg-rose-50/70 border border-rose-100 rounded-2xl flex gap-2 items-start mb-2 shadow-2xs">
                                <span className="text-base">🔥</span>
                                <div>
                                  <p className="text-xs font-black text-rose-950">{t.title}</p>
                                  <p className="text-[10px] text-rose-800 leading-normal mt-0.5">{t.reason}</p>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Deferrable Tasks */}
                          <div>
                            <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest font-mono mb-2">
                              💤 DEFER (Reschedule or drop)
                            </p>
                            {overwhelmPlan.deferTasks.length === 0 ? (
                              <p className="text-xs text-slate-400 italic">No tasks to defer. Great job!</p>
                            ) : (
                              overwhelmPlan.deferTasks.map((t, idx) => (
                                <div key={idx} className="p-3 bg-teal-50/70 border border-teal-100 rounded-2xl flex gap-2 items-start mb-2 shadow-2xs">
                                  <span className="text-base">☁️</span>
                                  <div>
                                    <p className="text-xs font-black text-teal-950 truncate max-w-[180px]">{t.title}</p>
                                    <p className="text-[10px] text-teal-800 leading-normal mt-0.5">{t.reason}</p>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>

                        {/* Action Steps */}
                        <div className="pt-2">
                          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest font-mono mb-2">
                            🌱 THREE CALM STEPS TO RESCUE PROGRESS
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {overwhelmPlan.actionSteps.map((step, idx) => (
                              <div key={idx} className="p-3 bg-white/80 border border-indigo-100/40 rounded-2xl flex gap-2 items-start shadow-3xs">
                                <span className="w-5 h-5 bg-indigo-100 text-indigo-700 text-xs font-black rounded-full flex items-center justify-center shrink-0 mt-0.5">
                                  {idx + 1}
                                </span>
                                <p className="text-[10px] text-slate-600 leading-relaxed font-medium">{step}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="h-full py-12 text-center bg-indigo-50/10 rounded-3xl border border-dashed border-indigo-100/40 flex flex-col items-center justify-center min-h-[220px]">
                        <span className="text-2xl">🧘‍♀️</span>
                        <p className="text-xs text-indigo-700 font-bold mt-2">Ready to clear your mind?</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Adjust settings on the left and click formulate to run!</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <p className="text-[9px] font-mono text-center text-slate-400 mt-4">Personalized Triage System synchronized</p>
            </div>

          </div>
        )}

      </div>

      {/* Nudgi Voice Coach Assistant Floating Bubble & Widget */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 font-sans">
        <AnimatePresence>
          {voiceOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-80 bg-white/95 backdrop-blur-md rounded-[32px] border border-indigo-100 shadow-2xl p-5 flex flex-col gap-3 text-slate-800"
            >
              {/* Header */}
              <div className="flex justify-between items-center pb-2 border-b border-indigo-50/50">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping" />
                  <div>
                    <h4 className="font-extrabold text-xs text-indigo-950 uppercase tracking-wider font-mono">Nudgi Voice Coach</h4>
                    <p className="text-[9px] text-slate-400 font-medium">Cozy, smart vocal assistant</p>
                  </div>
                </div>
                <button 
                  onClick={() => setVoiceOpen(false)}
                  className="w-5 h-5 rounded-full hover:bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-400"
                >
                  ✕
                </button>
              </div>

              {/* Speech bubble */}
              <div className="p-3.5 bg-indigo-50/60 rounded-2xl border border-indigo-100/30 flex flex-col gap-1.5 min-h-[70px] justify-center relative overflow-hidden">
                <span className="absolute right-2.5 top-2 text-xs opacity-30 select-none">🧸</span>
                <p className="text-[10px] text-indigo-950/70 font-semibold uppercase tracking-wider font-mono flex items-center gap-1">
                  <span>🎙️</span> Transcript
                </p>
                <p className="text-[10px] italic text-slate-500 font-medium">
                  {voiceTranscript || "Tap mic and speak..."}
                </p>
                <div className="mt-1.5 pt-1.5 border-t border-indigo-100/20">
                  <p className="text-[10px] text-indigo-600 font-extrabold">Nudgi Response</p>
                  <p className="text-[10px] leading-relaxed text-slate-600 font-bold mt-0.5">
                    {voiceResponse}
                  </p>
                </div>
              </div>

              {/* Big Interactive Mic Button */}
              <div className="flex flex-col items-center justify-center py-2 gap-2">
                <button
                  onClick={handleListen}
                  className={`w-14 h-14 rounded-full flex items-center justify-center text-white transition-all shadow-md ${
                    isListening 
                      ? "bg-red-400 hover:bg-red-500 animate-pulse scale-105" 
                      : "bg-indigo-500 hover:bg-indigo-600 hover:scale-105"
                  }`}
                >
                  {isListening ? <MicOff size={22} className="animate-bounce" /> : <Mic size={22} />}
                </button>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                  {isListening ? "Listening... Speak now" : "Tap to Speak"}
                </span>
              </div>

              {/* Speech suggestion pills */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 uppercase font-mono">
                  <HelpCircle size={10} />
                  <span>Try saying these out loud</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button 
                    onClick={() => {
                      setVoiceTranscript('Clicking "add task prepare tea"');
                      processVoiceCommand("add task prepare tea");
                    }}
                    className="p-2 bg-slate-50 hover:bg-indigo-50 border border-slate-100 text-left rounded-xl transition-all"
                  >
                    <p className="text-[9px] font-black text-indigo-950">Add Task</p>
                    <p className="text-[8px] text-slate-400 font-medium truncate">"add task prepare tea"</p>
                  </button>
                  <button 
                    onClick={() => {
                      setVoiceTranscript('Clicking "read schedule"');
                      processVoiceCommand("read schedule");
                    }}
                    className="p-2 bg-slate-50 hover:bg-indigo-50 border border-slate-100 text-left rounded-xl transition-all"
                  >
                    <p className="text-[9px] font-black text-indigo-950">Read Schedule</p>
                    <p className="text-[8px] text-slate-400 font-medium truncate">"read schedule"</p>
                  </button>
                  <button 
                    onClick={() => {
                      setVoiceTranscript('Clicking "complete habit"');
                      processVoiceCommand("complete habit");
                    }}
                    className="p-2 bg-slate-50 hover:bg-indigo-50 border border-slate-100 text-left rounded-xl transition-all"
                  >
                    <p className="text-[9px] font-black text-indigo-950">Habit Check</p>
                    <p className="text-[8px] text-slate-400 font-medium truncate">"complete habit"</p>
                  </button>
                  <button 
                    onClick={() => {
                      setVoiceTranscript('Clicking "tell me a quote"');
                      processVoiceCommand("tell me a quote");
                    }}
                    className="p-2 bg-slate-50 hover:bg-indigo-50 border border-slate-100 text-left rounded-xl transition-all"
                  >
                    <p className="text-[9px] font-black text-indigo-950">Cozy Quote</p>
                    <p className="text-[8px] text-slate-400 font-medium truncate">"tell me a quote"</p>
                  </button>
                </div>
              </div>

              {/* Manual keyboard input line */}
              <form onSubmit={handleVoiceCommandSubmit} className="mt-1 flex gap-1.5">
                <input
                  type="text"
                  placeholder="Type voice command..."
                  value={manualVoiceInput}
                  onChange={(e) => setManualVoiceInput(e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px] focus:outline-hidden focus:border-indigo-400 font-medium"
                />
                <button
                  type="submit"
                  className="p-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl flex items-center justify-center transition-all"
                >
                  <Send size={10} />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Outer Floating Action Button */}
        <button
          onClick={() => setVoiceOpen(!voiceOpen)}
          className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all ${
            voiceOpen 
              ? "bg-slate-900 text-white" 
              : "bg-indigo-600 hover:bg-indigo-700 text-white hover:scale-105 active:scale-95"
          }`}
          style={{
            boxShadow: "0 8px 30px rgba(99, 102, 241, 0.25)"
          }}
        >
          <div className="relative">
            {isSpeaking && (
              <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-rose-400 rounded-full animate-ping" />
            )}
            <Volume2 size={24} className={`${isSpeaking ? "animate-pulse" : ""}`} />
          </div>
        </button>
      </div>

    </div>
  );
}
