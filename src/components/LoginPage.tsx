import React, { useState } from "react";
import { motion } from "motion/react";
import { UserProfile, ThemeType, ThemeColors } from "../types";
import { pastelThemes } from "../themes";
import { User, Mail, FileText, Target, Sparkles, Heart } from "lucide-react";

interface LoginPageProps {
  onComplete: (profile: UserProfile, theme: ThemeType) => void;
}

const AVATARS = [
  { id: "cat", emoji: "🐱", label: "Cat" },
  { id: "bear", emoji: "🐻", label: "Bear" },
  { id: "unicorn", emoji: "🦄", label: "Unicorn" },
  { id: "star", emoji: "⭐", label: "Star" },
  { id: "donut", emoji: "🍩", label: "Donut" },
  { id: "palette", emoji: "🎨", label: "Palette" },
  { id: "cappuccino", emoji: "☕", label: "Cappuccino" },
  { id: "boba_tea", emoji: "🧋", label: "Boba" },
  { id: "lily", emoji: "🌼", label: "Lily" },
  { id: "lotus", emoji: "🪷", label: "Lotus" },
];

export default function LoginPage({ onComplete }: LoginPageProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("cat");
  const [dailyGoalTasks, setDailyGoalTasks] = useState<number>(3);
  const [dailyGoalHabits, setDailyGoalHabits] = useState<number>(2);
  const [selectedTheme, setSelectedTheme] = useState<ThemeType>("lavender");

  const currentTheme = pastelThemes[selectedTheme] || pastelThemes.lavender;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    const profile: UserProfile = {
      name: name.trim(),
      email: email.trim(),
      avatar: selectedAvatar,
      dailyGoalTasks,
      dailyGoalHabits,
      bio: bio.trim(),
    };

    onComplete(profile, selectedTheme);
  };

  return (
    <div className={`min-h-screen ${currentTheme.bg} flex flex-col items-center justify-center p-4 sm:p-8 font-sans transition-all duration-500`}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-2xl bg-white/90 backdrop-blur-md shadow-xl border border-violet-100 rounded-[32px] p-6 sm:p-10"
      >
        {/* Header section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-tr from-rose-200 to-violet-200 rounded-3xl shadow-inner mb-4 animate-bounce">
            <span className="text-2xl">✨</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-rose-400 via-pink-400 to-violet-400 bg-clip-text text-transparent">
            Meet Nudgi
          </h1>
          <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto leading-relaxed">
            Welcome, friend! Let's customize your gentle, cozy, pastel productivity companion. Tell Nudgi about yourself to start blooming! 🌸
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Theme Selector */}
          <div>
            <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider font-mono mb-2 flex items-center gap-1.5">
              <span>🎨</span> Choose Your Initial Vibe
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {(Object.keys(pastelThemes) as ThemeType[]).map((tKey) => {
                const theme = pastelThemes[tKey];
                const isSelected = selectedTheme === tKey;
                return (
                  <button
                    key={tKey}
                    type="button"
                    onClick={() => setSelectedTheme(tKey)}
                    className={`px-3 py-2 rounded-2xl text-[11px] font-bold transition-all duration-200 border-2 text-center truncate ${
                      isSelected 
                        ? "border-slate-800 scale-105 shadow-sm" 
                        : "border-slate-100 bg-slate-50/50 hover:bg-slate-100 text-slate-600"
                    }`}
                  >
                    {theme.name.split(" ")[0]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Name Input */}
            <div>
              <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider font-mono mb-2 flex items-center gap-1.5">
                <User size={13} className="text-indigo-400" /> What shall we call you?
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="E.g., Allie"
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-transparent transition-all duration-200 text-sm shadow-sm"
              />
            </div>

            {/* Email Input */}
            <div>
              <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider font-mono mb-2 flex items-center gap-1.5">
                <Mail size={13} className="text-rose-400" /> Your Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="E.g., name@example.com"
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-transparent transition-all duration-200 text-sm shadow-sm"
              />
            </div>
          </div>

          {/* Story / Profession Input */}
          <div>
            <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider font-mono mb-2 flex items-center gap-1.5">
              <FileText size={13} className="text-amber-400" /> Tell us your story or profession
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="E.g., Software engineer designing beautiful things and sipping green tea. 🍵"
              rows={3}
              required
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-transparent transition-all duration-200 text-sm shadow-sm resize-none"
            />
          </div>

          {/* Daily Goal Targets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider font-mono mb-2 flex items-center gap-1.5">
                <Target size={13} className="text-rose-400" /> Daily Focus Tasks Target
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={dailyGoalTasks}
                onChange={(e) => setDailyGoalTasks(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-transparent transition-all duration-200 text-sm shadow-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider font-mono mb-2 flex items-center gap-1.5">
                <Target size={13} className="text-violet-400" /> Daily Habits Target
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={dailyGoalHabits}
                onChange={(e) => setDailyGoalHabits(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-transparent transition-all duration-200 text-sm shadow-sm"
              />
            </div>
          </div>

          {/* Avatar Selector */}
          <div>
            <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider font-mono mb-2 flex items-center gap-1.5">
              <Heart size={13} className="text-pink-400" /> Select Your Friendly Avatar
            </label>
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {AVATARS.map((avatar) => {
                const isSelected = selectedAvatar === avatar.id;
                return (
                  <button
                    key={avatar.id}
                    type="button"
                    onClick={() => setSelectedAvatar(avatar.id)}
                    className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-1 border-2 transition-all duration-200 ${
                      isSelected 
                        ? "bg-violet-50/50 border-violet-400 scale-105 shadow-sm" 
                        : "bg-slate-50/30 border-slate-100 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xl sm:text-2xl">{avatar.emoji}</span>
                    <span className="text-[9px] font-mono font-bold text-slate-500">{avatar.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className={`w-full py-4 px-6 rounded-3xl font-extrabold text-sm shadow-md transition-all duration-300 flex items-center justify-center gap-2 ${currentTheme.primary} hover:scale-[1.02] active:scale-[0.98] cursor-pointer`}
            >
              <Sparkles size={16} />
              Step Into Your Nudgi Coach ✨
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
