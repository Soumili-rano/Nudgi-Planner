export interface Task {
  id: string;
  title: string;
  deadline: string; // ISO date string or yyyy-MM-dd
  priority: "low" | "medium" | "high";
  category: "work" | "study" | "personal" | "health" | "chores";
  completed: boolean;
  estimatedDuration: number; // in minutes
}

export interface Habit {
  id: string;
  name: string;
  streak: number;
  completedDays: Record<string, boolean>; // key is yyyy-MM-dd
  frequency: "daily" | "weekly";
  icon: string; // lucide icon name representation
}

export interface TimetableSlot {
  timeSlot: string;
  activity: string;
  reason: string;
  type: "task" | "habit" | "break";
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string; // 'cat' | 'bear' | 'unicorn' | 'star' | 'donut'
  dailyGoalTasks: number;
  dailyGoalHabits: number;
  bio: string;
}

export type ThemeType = "pink" | "lavender" | "mint" | "peach" | "blue" | "harry-potter" | "shinchan" | "garden" | "cozy-cafe";

export interface ThemeColors {
  name: string;
  bg: string;
  card: string;
  primary: string;
  secondary: string;
  accent: string;
  border: string;
  text: string;
  muted: string;
  hover: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "warning" | "info" | "success";
  timestamp: string;
}

export interface PersonalizedRecommendations {
  workloadAnalysis: string;
  actionableTips: string[];
  mindfulnessAdvice: string;
  auraScore: number;
  auraScoreReason: string;
  error?: string;
  note?: string;
  isFallback?: boolean;
}

export interface OverwhelmPlan {
  triageMessage: string;
  urgentTasks: Array<{ id: string; title: string; reason: string }>;
  deferTasks: Array<{ id: string; title: string; reason: string }>;
  actionSteps: string[];
  isFallback?: boolean;
}

