import React, { useState, useEffect } from "react";
import { UserProfile, ThemeColors } from "../types";
import { 
  User, Mail, FileText, Target, Award, CheckCircle2, Flame, Heart, 
  Cat, Sparkles, Star, Smile, Cake, Palette
} from "lucide-react";
import { motion } from "motion/react";

interface ProfilePageProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  theme: ThemeColors;
  stats: {
    totalTasksCompleted: number;
    totalTasksCount: number;
    totalHabitsStreak: number;
    habitCompletionRate: number; // percentage
  };
  onLogout?: () => void;
}

const AVATAR_OPTIONS = [
  // General/Pastel
  { id: "cat", name: "Cozy Cat", icon: Cat, emoji: "", color: "bg-rose-100 text-rose-500 border-rose-200", category: "Pastel Dreams" },
  { id: "bear", name: "Happy Bear", icon: Smile, emoji: "", color: "bg-amber-100 text-amber-500 border-amber-200", category: "Pastel Dreams" },
  { id: "unicorn", name: "Magical Unicorn", icon: Sparkles, emoji: "", color: "bg-violet-100 text-violet-500 border-violet-200", category: "Pastel Dreams" },
  { id: "star", name: "Smiley Star", icon: Star, emoji: "", color: "bg-yellow-100 text-yellow-500 border-yellow-200", category: "Pastel Dreams" },
  { id: "donut", name: "Sweet Donut", icon: Cake, emoji: "", color: "bg-emerald-100 text-emerald-500 border-emerald-200", category: "Pastel Dreams" },
  { id: "palette", name: "Cute Artist", icon: Palette, emoji: "", color: "bg-sky-100 text-sky-500 border-sky-200", category: "Pastel Dreams" },

  // Garden
  { id: "lily", name: "Lily Flower 🌼", icon: Palette, emoji: "🌼", color: "bg-yellow-50 text-yellow-500 border-yellow-100", category: "Garden Flowers" },
  { id: "tulip", name: "Tulip Flower 🌷", icon: Palette, emoji: "🌷", color: "bg-pink-50 text-pink-500 border-pink-100", category: "Garden Flowers" },
  { id: "lotus", name: "Lotus Flower 🪷", icon: Palette, emoji: "🪷", color: "bg-rose-50 text-rose-400 border-rose-100", category: "Garden Flowers" },
  { id: "lavender", name: "Lavender Flower 🪻", icon: Palette, emoji: "🪻", color: "bg-violet-50 text-violet-500 border-violet-100", category: "Garden Flowers" },

  // Cozy Cafe
  { id: "cappuccino", name: "Cappuccino ☕", icon: Cake, emoji: "☕", color: "bg-amber-100 text-amber-800 border-amber-200", category: "Cozy Cafe" },
  { id: "cold_coffee", name: "Cold Coffee 🥤", icon: Cake, emoji: "🥤", color: "bg-amber-50 text-amber-700 border-amber-100", category: "Cozy Cafe" },
  { id: "boba_tea", name: "Boba Tea 🧋", icon: Cake, emoji: "🧋", color: "bg-orange-50 text-orange-800 border-orange-100", category: "Cozy Cafe" },
  { id: "croissant", name: "Warm Croissant 🥐", icon: Cake, emoji: "🥐", color: "bg-amber-50 text-amber-800 border-amber-100", category: "Cozy Cafe" },
];

export default function ProfilePage({ profile, onUpdateProfile, theme, stats, onLogout }: ProfilePageProps) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [bio, setBio] = useState(profile.bio);
  const [dailyGoalTasks, setDailyGoalTasks] = useState<number | "">(profile.dailyGoalTasks || "");
  const [dailyGoalHabits, setDailyGoalHabits] = useState<number | "">(profile.dailyGoalHabits || "");
  const [selectedAvatar, setSelectedAvatar] = useState(profile.avatar);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
    setBio(profile.bio);
    setDailyGoalTasks(profile.dailyGoalTasks || "");
    setDailyGoalHabits(profile.dailyGoalHabits || "");
    setSelectedAvatar(profile.avatar);
  }, [profile]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name,
      email,
      bio,
      dailyGoalTasks: dailyGoalTasks === "" ? 0 : Number(dailyGoalTasks),
      dailyGoalHabits: dailyGoalHabits === "" ? 0 : Number(dailyGoalHabits),
      avatar: selectedAvatar,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const currentAvatar = AVATAR_OPTIONS.find(a => a.id === selectedAvatar) || AVATAR_OPTIONS[0];
  const AvatarIcon = currentAvatar.icon;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto px-1 py-4">
      {/* Profile Header & Stats */}
      <div className="lg:col-span-1 flex flex-col gap-6">
        <div className={`${theme.card} rounded-3xl p-6 text-center flex flex-col items-center relative overflow-hidden`}>
          {/* Accent blob */}
          <div className={`absolute -top-10 -right-10 w-28 h-28 rounded-full ${theme.bg} opacity-50 blur-xl`} />
          <div className={`absolute -bottom-10 -left-10 w-28 h-28 rounded-full ${theme.bg} opacity-50 blur-xl`} />

          <div className={`w-24 h-24 rounded-full flex items-center justify-center border-4 ${currentAvatar.color} text-4xl shadow-md mb-4 relative`}>
            {currentAvatar.emoji ? (
              <span className="text-4xl select-none animate-bounce">{currentAvatar.emoji}</span>
            ) : (
              <AvatarIcon size={44} className="animate-pulse" />
            )}
            <span className="absolute bottom-0 right-0 text-xl">✨</span>
          </div>

          <h2 className="text-2xl font-bold font-sans tracking-tight text-gray-800">{profile.name || "Lovely Dreamer"}</h2>
          <p className="text-xs text-gray-400 font-mono mb-2">{profile.email}</p>
          <p className="text-sm text-gray-600 italic bg-gray-50/50 rounded-xl px-4 py-2 border border-gray-100 max-w-xs mt-1">
            "{profile.bio || "Blooming into my potential, one pastel task at a time! 🌸"}"
          </p>

          <div className="w-full h-[1px] bg-gray-100 my-4" />

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-4 w-full">
            <div className="p-3 bg-rose-50/50 rounded-2xl border border-rose-100/50 text-center">
              <span className="text-rose-500 flex justify-center mb-1"><CheckCircle2 size={18} /></span>
              <p className="text-2xl font-black text-rose-700">{stats.totalTasksCompleted}</p>
              <p className="text-[10px] uppercase font-mono text-rose-500 font-semibold tracking-wider">Completed Tasks</p>
            </div>
            <div className="p-3 bg-violet-50/50 rounded-2xl border border-violet-100/50 text-center">
              <span className="text-violet-500 flex justify-center mb-1"><Flame size={18} /></span>
              <p className="text-2xl font-black text-violet-700">{stats.totalHabitsStreak}d</p>
              <p className="text-[10px] uppercase font-mono text-violet-500 font-semibold tracking-wider">Best Streak</p>
            </div>
          </div>
        </div>

        {/* Achievement / Milestones */}
        <div className={`${theme.card} rounded-3xl p-6`}>
          <div className="flex items-center gap-2 mb-4">
            <Award className={theme.accent} size={20} />
            <h3 className="font-bold text-gray-800 font-sans">Nudgi Milestones</h3>
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl transition-all duration-200">
              <div className="w-9 h-9 rounded-full bg-rose-100 flex items-center justify-center text-rose-500">
                <Heart size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-gray-700 truncate">Self-Care Pioneer</p>
                <p className="text-[10px] text-gray-400">Created your first habit tracker entry</p>
              </div>
              <span className="text-xs text-emerald-500 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">Unlocked</span>
            </div>

            <div className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl transition-all duration-200">
              <div className="w-9 h-9 rounded-full bg-violet-100 flex items-center justify-center text-violet-500">
                <Sparkles size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-gray-700 truncate">AI Synchronized</p>
                <p className="text-[10px] text-gray-400">Scheduled 1 dynamic daily timetable</p>
              </div>
              <span className="text-xs text-emerald-500 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">Unlocked</span>
            </div>

            <div className="flex items-center gap-3 p-2 opacity-50 rounded-xl">
              <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center text-amber-500">
                <Flame size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-gray-700 truncate">7-Day Streak Guru</p>
                <p className="text-[10px] text-gray-400">Complete habits 7 days in a row</p>
              </div>
              <span className="text-xs text-gray-400 font-mono">Locked</span>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Editing Form */}
      <div className="lg:col-span-2">
        <form onSubmit={handleSave} className={`${theme.card} rounded-3xl p-6 flex flex-col gap-6`}>
          <div>
            <h3 className="text-xl font-bold text-gray-800 font-sans mb-1">Customize Your Profile</h3>
            <p className="text-xs text-gray-500">Give your digital assistant a warm sense of who you are!</p>
          </div>

          {/* Avatar selector */}
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-3">Select Your Persona Avatar</label>
            <div className="space-y-4">
              {["Pastel Dreams", "Garden Flowers", "Cozy Cafe"].map((category) => {
                const categoryAvatars = AVATAR_OPTIONS.filter(a => a.category === category);
                return (
                  <div key={category} className="space-y-1.5 p-3 rounded-2xl bg-slate-50/50 border border-slate-100/50">
                    <h4 className="text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wider font-mono">
                      {category}
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                      {categoryAvatars.map((avatar) => {
                        const Icon = avatar.icon;
                        const isSelected = selectedAvatar === avatar.id;
                        return (
                          <button
                            key={avatar.id}
                            type="button"
                            onClick={() => setSelectedAvatar(avatar.id)}
                            className={`p-2 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all duration-300 ${
                              isSelected 
                                ? `${theme.border} bg-white shadow-sm scale-105 ring-1 ring-slate-300/50` 
                                : "border-transparent bg-white hover:bg-slate-100/60 opacity-80"
                            }`}
                          >
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center ${avatar.color} text-lg`}>
                              {avatar.emoji ? (
                                <span className="text-xl select-none">{avatar.emoji}</span>
                              ) : (
                                <Icon size={18} />
                              )}
                            </div>
                            <span className="text-[10px] font-medium text-gray-600 truncate max-w-full text-center">{avatar.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                <User size={14} /> Name
              </label>
              <input
                id="profile-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="E.g., Allie"
                className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-transparent transition-all duration-200 text-sm shadow-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                <Mail size={14} /> Email
              </label>
              <input
                id="profile-email-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="E.g., name@example.com"
                className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-transparent transition-all duration-200 text-sm shadow-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
              <FileText size={14} /> Your Story / Bio
            </label>
            <textarea
              id="profile-bio-textarea"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              placeholder="Write a sweet bio or list your primary productivity inspirations..."
              className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-transparent transition-all duration-200 text-sm shadow-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                <Target size={14} className="text-rose-500" /> Daily Target: Tasks
              </label>
              <input
                id="profile-daily-tasks-input"
                type="number"
                min={1}
                max={20}
                value={dailyGoalTasks}
                onChange={(e) => setDailyGoalTasks(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="E.g., 3"
                className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-transparent transition-all duration-200 text-sm shadow-sm"
              />
              <p className="text-[10px] text-gray-400 mt-1">Suggested count: 3 - 5 focus tasks per day.</p>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                <Target size={14} className="text-violet-500" /> Daily Target: Habits
              </label>
              <input
                id="profile-daily-habits-input"
                type="number"
                min={1}
                max={20}
                value={dailyGoalHabits}
                onChange={(e) => setDailyGoalHabits(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="E.g., 2"
                className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-transparent transition-all duration-200 text-sm shadow-sm"
              />
              <p className="text-[10px] text-gray-400 mt-1">Suggested count: 2 - 4 simple habits.</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between items-center gap-3 pt-2">
            {onLogout ? (
              <button
                type="button"
                onClick={onLogout}
                className="w-full sm:w-auto px-5 py-3 rounded-2xl font-bold bg-rose-50 text-rose-600 border border-rose-100 hover:bg-rose-100/70 transition-all duration-300 transform active:scale-95 text-xs flex items-center justify-center gap-1.5"
              >
                <span>Reset Session (Test Onboarding)</span>
              </button>
            ) : <div />}
            <button
              type="submit"
              className={`w-full sm:w-auto px-8 py-3 rounded-2xl font-bold transition-all duration-300 transform active:scale-95 shadow-md flex items-center justify-center gap-2 ${theme.primary}`}
            >
              <span>Save Profile Config</span>
              <Sparkles size={16} />
            </button>
          </div>

          {isSaved && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-2xl border border-emerald-100 text-center"
            >
              🎉 Hurrah! Your cute custom profile has been updated beautifully.
            </motion.div>
          )}
        </form>
      </div>
    </div>
  );
}
