'use client';
import { useState } from 'react';
import { Dumbbell, Plus, Flame, Clock } from 'lucide-react';

import { useAppStore } from '@/store/useAppStore';
import { WORKOUT_TYPES } from '@/lib/mock/data';
import { caloriesFromActivity } from '@/lib/utils/calories';
import type { WorkoutEntry } from '@/types';

export default function WorkoutPage() {
  const { profile, workouts, addWorkout } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [selectedType, setSelectedType] = useState(WORKOUT_TYPES[0]);
  const [duration, setDuration] = useState(30);

  const preview = caloriesFromActivity(selectedType.name, duration, profile.weightKg);

  const handleLog = () => {
    const entry: WorkoutEntry = {
      id: `w-${Date.now()}`,
      name: selectedType.name,
      durationMin: duration,
      caloriesBurned: preview,
      loggedAt: new Date().toISOString(),
    };
    addWorkout(entry);
    setShowForm(false);
  };

  const todayWorkouts = workouts.filter((w) => {
    const today = new Date().toISOString().split('T')[0];
    return w.loggedAt.startsWith(today);
  });

  const totalBurned = todayWorkouts.reduce((s, w) => s + w.caloriesBurned, 0);
  const totalMin = todayWorkouts.reduce((s, w) => s + w.durationMin, 0);

  return (
    <div className="min-h-screen bg-[#0F0F0F] px-4 py-4 lg:px-8 lg:py-8">
      <div className="max-w-3xl space-y-6 lg:space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-white">Workout Log</h1>
            <p className="text-slate-500 text-sm mt-1">Track gym sessions and monitor calories burned</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-black text-sm font-semibold hover:bg-primary-dark transition-colors shadow-lg shadow-primary/20"
          >
            <Plus size={16} />
            Log Workout
          </button>
        </div>

        {/* Today summary */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-[#141414] border border-white/[0.06] text-center">
            <Flame size={20} className="text-orange-400 mx-auto mb-1" />
            <p className="font-mono font-bold text-white text-2xl">{totalBurned}</p>
            <p className="text-xs text-slate-400">Calories Burned</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#141414] border border-white/[0.06] text-center">
            <Clock size={20} className="text-blue-400 mx-auto mb-1" />
            <p className="font-mono font-bold text-white text-2xl">{totalMin}</p>
            <p className="text-xs text-slate-400">Minutes Active</p>
          </div>
        </div>

        {/* Log form */}
        {showForm && (
          <div className="p-4 rounded-card bg-surface border border-primary/40 space-y-4">
            <h3 className="font-semibold text-white text-sm">New Workout</h3>

            {/* Workout type grid */}
            <div>
              <p className="text-xs text-slate-400 mb-2">Type</p>
              <div className="grid grid-cols-5 gap-2">
                {WORKOUT_TYPES.map((type) => (
                  <button
                    key={type.name}
                    onClick={() => setSelectedType(type)}
                    className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-xs transition-colors ${
                      selectedType.name === type.name
                        ? 'bg-primary/20 border-primary/60 text-primary'
                        : 'bg-surface-2 border-border text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    <span className="text-xl">{type.icon}</span>
                    <span className="leading-tight text-center" style={{ fontSize: '10px' }}>{type.name.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Duration slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-slate-400">Duration</p>
                <span className="font-mono text-white text-sm font-bold">{duration} min</span>
              </div>
              <input
                type="range"
                min={5}
                max={120}
                step={5}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>5 min</span>
                <span>120 min</span>
              </div>
            </div>

            {/* Preview */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-surface-2 border border-border">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <span className="text-lg">{selectedType.icon}</span>
                <span>{selectedType.name} · {duration} min</span>
              </div>
              <div className="flex items-center gap-1 text-orange-400 font-mono font-bold">
                <Flame size={14} />
                {preview} kcal
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleLog}
                className="flex-1 py-3 rounded-xl bg-primary text-black font-semibold text-sm hover:bg-primary-dark transition-colors"
              >
                Log Workout
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="px-5 py-3 rounded-xl bg-[#1e1e1e] text-white text-sm hover:bg-border transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Workout history */}
        <div>
          <h2 className="text-sm font-semibold text-white mb-3">Recent Workouts</h2>
          {workouts.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Dumbbell size={32} className="mx-auto mb-3 opacity-40" />
              <p className="font-medium text-white">No workouts logged yet</p>
              <p className="text-sm mt-1">Start tracking your gym sessions</p>
            </div>
          ) : (
            <div className="space-y-2">
              {workouts.map((w) => {
                const workoutType = WORKOUT_TYPES.find((t) => t.name === w.name);
                const date = new Date(w.loggedAt);
                const isToday = date.toISOString().split('T')[0] === new Date().toISOString().split('T')[0];
                return (
                  <div key={w.id} className="flex items-center gap-3 p-4 rounded-2xl bg-[#141414] border border-white/[0.06]">
                    <div className="w-10 h-10 rounded-xl bg-surface-2 flex items-center justify-center text-xl">
                      {workoutType?.icon ?? '💪'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white text-sm">{w.name}</p>
                      <div className="flex gap-3 text-xs text-slate-400 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Clock size={11} />{w.durationMin} min
                        </span>
                        <span className="flex items-center gap-1 text-orange-400">
                          <Flame size={11} />{w.caloriesBurned} kcal
                        </span>
                        <span>{isToday ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Exercise calorie guide */}
        <div className="p-4 rounded-2xl bg-[#141414] border border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white mb-3">Calorie Burn Guide</h3>
          <p className="text-xs text-slate-400 mb-3">Estimates for your weight ({profile.weightKg}kg), 30 min session</p>
          <div className="grid grid-cols-2 gap-2">
            {WORKOUT_TYPES.slice(0, 6).map((type) => (
              <div key={type.name} className="flex items-center gap-2 p-2 rounded-xl bg-surface-2">
                <span>{type.icon}</span>
                <div>
                  <p className="text-xs text-white">{type.name}</p>
                  <p className="text-xs text-orange-400 font-mono">
                    ~{caloriesFromActivity(type.name, 30, profile.weightKg)} kcal
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
