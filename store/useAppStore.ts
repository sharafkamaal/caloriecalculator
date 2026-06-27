'use client';
import { create } from 'zustand';
import type { MealLog, UserProfile, WorkoutEntry } from '@/types';

interface AppStore {
  profile: UserProfile;
  todayLogs: MealLog[];
  workouts: WorkoutEntry[];
  waterGlasses: number;
  caloriesBurned: number;
  isLoading: boolean;

  setProfile: (p: UserProfile) => void;
  setTodayLogs: (logs: MealLog[]) => void;
  setWorkouts: (workouts: WorkoutEntry[]) => void;
  setWaterGlasses: (count: number) => void;
  setCaloriesBurned: (n: number) => void;
  setLoading: (b: boolean) => void;
  addMealLog: (log: MealLog) => void;
  removeMealLog: (id: string) => void;
  addWorkout: (workout: WorkoutEntry) => void;
}

const DEFAULT_PROFILE: UserProfile = {
  id: '',
  fullName: 'Guest',
  age: 25,
  gender: 'male',
  weightKg: 75,
  heightCm: 175,
  activityLevel: 'moderate',
  goal: 'maintain',
  dailyCalorieGoal: 2000,
  dailyProteinGoalG: 150,
  dailyCarbsGoalG: 250,
  dailyFatGoalG: 65,
  halalMode: true,
};

export const useAppStore = create<AppStore>((set, get) => ({
  profile: DEFAULT_PROFILE,
  todayLogs: [],
  workouts: [],
  waterGlasses: 0,
  caloriesBurned: 0,
  isLoading: false,

  setProfile: (profile) => set({ profile }),
  setTodayLogs: (todayLogs) => set({ todayLogs }),
  setWorkouts: (workouts) => set({ workouts }),
  setWaterGlasses: (waterGlasses) => set({ waterGlasses }),
  setCaloriesBurned: (caloriesBurned) => set({ caloriesBurned }),
  setLoading: (isLoading) => set({ isLoading }),

  addMealLog: (log) => set((state) => ({ todayLogs: [...state.todayLogs, log] })),

  removeMealLog: (id) =>
    set((state) => ({ todayLogs: state.todayLogs.filter((l) => l.id !== id) })),

  addWorkout: (workout) =>
    set((state) => ({
      workouts: [workout, ...state.workouts],
      caloriesBurned: state.caloriesBurned + workout.caloriesBurned,
    })),
}));

// Computed: derive daily nutrition totals from todayLogs
export function useDailyNutrition() {
  const todayLogs = useAppStore((s) => s.todayLogs);
  return {
    totalCalories: todayLogs.reduce((s, l) => s + l.totalCalories, 0),
    totalProteinG: todayLogs.reduce((s, l) => s + l.totalProteinG, 0),
    totalCarbsG:   todayLogs.reduce((s, l) => s + l.totalCarbsG, 0),
    totalFatG:     todayLogs.reduce((s, l) => s + l.totalFatG, 0),
    mealCount:     todayLogs.length,
  };
}
