import React, { useState } from "react";
import { Habit, ThemeColors } from "../types";
import { Plus, Trash2, Check, Flame, Trophy, CalendarDays, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface HabitTrackerProps {
  habits: Habit[];
  onAddHabit: (name: string, frequency: "daily" | "weekly", icon: string) => void;
  onToggleHabit: (id: string, dateStr: string) => void;
  onDeleteHabit: (id: string) => void;
  theme: ThemeColors;
  selectedDate: string; // yyyy-MM-dd
}

const PRESET_HABITS = [
  { name: "Drink 8 Glasses Water 💧", icon: "droplet" },
  { name: "Morning Stretch / Yoga 🧘‍♀️", icon: "activity" },
  { name: "Read Book for 15 Mins 📚", icon: "book-open" },
  { name: "Express Gratitude 💖", icon: "heart" },
  { name: "10-Min Silent Meditation 🧘‍♂️", icon: "wind" },
  { name: "Cozy Walk in Fresh Air 🍃", icon: "trees" },
  { name: "Tidy Up Workspace ✨", icon: "sparkles" },
];

export default function HabitTracker({ habits, onAddHabit, onToggleHabit, onDeleteHabit, theme, selectedDate }: HabitTrackerProps) {
  const [newHabitName, setNewHabitName] = useState("");
  const [frequency, setFrequency] = useState<"daily" | "weekly">("daily");
  const [selectedIcon, setSelectedIcon] = useState("sparkles");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    onAddHabit(newHabitName.trim(), frequency, selectedIcon);
    setNewHabitName("");
  };

  const selectPreset = (preset: { name: string; icon: string }) => {
    setNewHabitName(preset.name);
    setSelectedIcon(preset.icon);
  };

  // Helper to get past 7 days starting from selected date to show history
  const getPastSevenDays = () => {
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
    return days;
  };

  const pastSevenDays = getPastSevenDays();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto px-1 py-4">
      {/* Habits Action List */}
      <div className="lg:col-span-2 flex flex-col gap-4">
        <div className={`${theme.card} rounded-3xl p-6`}>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-800 font-sans flex items-center gap-2">
                Daily Habit Rituals <Sparkles className={theme.accent} size={18} />
              </h3>
              <p className="text-xs text-gray-500">Every small positive routine creates a lovely ripple effect.</p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-100 rounded-full">
              <Trophy size={14} className="text-amber-500 animate-bounce" />
              <span className="text-xs font-bold text-amber-700 font-mono">
                Streak: {Math.max(0, ...habits.map(h => h.streak))} days
              </span>
            </div>
          </div>

          {habits.length === 0 ? (
            <div className="text-center py-12 flex flex-col items-center justify-center">
              <span className="text-4xl mb-3">🌱</span>
              <p className="text-sm font-semibold text-gray-700">No habits registered yet.</p>
              <p className="text-xs text-gray-400 mt-1 max-w-xs">
                Choose a preset recommendation below or enter a custom habit to begin blooming!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <AnimatePresence mode="popLayout">
                {habits.map((habit) => {
                  const isCompletedToday = !!habit.completedDays[selectedDate];
                  
                  return (
                    <motion.div
                      key={habit.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      className={`p-4 rounded-2xl border transition-all duration-300 flex items-center justify-between ${
                        isCompletedToday 
                          ? `${theme.border} bg-white shadow-sm` 
                          : "border-gray-100 bg-gray-50/50 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        {/* Toggle Checkbox Button */}
                        <button
                          type="button"
                          onClick={() => onToggleHabit(habit.id, selectedDate)}
                          className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                            isCompletedToday 
                              ? `${theme.primary} border-transparent scale-105` 
                              : "border-gray-200 hover:border-violet-300 bg-white text-transparent"
                          }`}
                        >
                          <Check size={20} className={isCompletedToday ? "text-white" : "text-transparent"} />
                        </button>

                        <div>
                          <p className={`text-sm font-semibold transition-all duration-300 ${
                            isCompletedToday ? "line-through text-gray-400" : "text-gray-700"
                          }`}>
                            {habit.name}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] bg-violet-50 text-violet-600 font-bold px-2 py-0.5 rounded-full font-mono uppercase">
                              {habit.frequency}
                            </span>
                            <span className="text-[11px] text-gray-400 flex items-center gap-0.5">
                              <Flame size={12} className="text-amber-500 fill-amber-400" />
                              <strong className="font-mono text-gray-600 font-bold">{habit.streak}d</strong> streak
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 7-Day Completion Bubbles (Mini Calendar) */}
                      <div className="flex items-center gap-3">
                        <div className="hidden sm:flex items-center gap-1 bg-white border border-gray-100 p-1.5 rounded-xl">
                          {pastSevenDays.map((day) => {
                            const isDoneOnDay = !!habit.completedDays[day.dateStr];
                            const isToday = day.dateStr === selectedDate;
                            return (
                              <div
                                key={day.dateStr}
                                title={`${day.dayLabel} ${day.dateNum}: ${isDoneOnDay ? "Completed" : "Incomplete"}`}
                                className={`w-6 h-6 rounded-lg flex flex-col items-center justify-center text-[9px] font-bold font-mono transition-all ${
                                  isDoneOnDay
                                    ? "bg-emerald-100 text-emerald-800"
                                    : isToday
                                    ? "bg-violet-50 border border-violet-200 text-violet-700"
                                    : "bg-gray-50 text-gray-400"
                                }`}
                              >
                                <span>{day.dayLabel[0]}</span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Delete Habit */}
                        <button
                          type="button"
                          onClick={() => onDeleteHabit(habit.id)}
                          className="p-2 hover:bg-rose-50 text-gray-400 hover:text-rose-500 rounded-xl transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Preset Habits Panel */}
        <div className={`${theme.card} rounded-3xl p-6`}>
          <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-1 text-sm font-sans">
            <CalendarDays size={16} className="text-rose-400" /> Sweet Preset Ideas
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PRESET_HABITS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => selectPreset(preset)}
                className="p-3 text-left bg-gray-50/50 hover:bg-violet-50/40 rounded-xl border border-gray-100 hover:border-violet-100 text-xs text-gray-700 font-semibold transition-all duration-200"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Habit Builder Form */}
      <div className="lg:col-span-1">
        <form onSubmit={handleSubmit} className={`${theme.card} rounded-3xl p-6 flex flex-col gap-4 sticky top-6`}>
          <div>
            <h3 className="font-bold text-lg text-gray-800 font-sans mb-1">Create A Habit</h3>
            <p className="text-xs text-gray-400">Add a lovely ritual to design your dreamy day.</p>
          </div>

          <div className="flex flex-col gap-3">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Ritual Name</label>
              <input
                type="text"
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                required
                placeholder="E.g., 20m sketching time 🎨"
                className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-violet-200 text-xs shadow-sm"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Frequency</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFrequency("daily")}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    frequency === "daily"
                      ? `${theme.primary} border-transparent`
                      : "border-gray-200 bg-white text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  Daily
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency("weekly")}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    frequency === "weekly"
                      ? `${theme.primary} border-transparent`
                      : "border-gray-200 bg-white text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  Weekly
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className={`w-full py-3 rounded-2xl font-bold transition-all duration-300 transform active:scale-95 flex items-center justify-center gap-1.5 shadow-md ${theme.primary}`}
          >
            <Plus size={16} />
            <span>Add Ritual</span>
          </button>
        </form>
      </div>
    </div>
  );
}
