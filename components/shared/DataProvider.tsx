'use client';
import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import type { UserProfile, MealLog, MealLogItem, WorkoutEntry } from '@/types';

function toMealLogs(raw: unknown[]): MealLog[] {
  return raw.map((l: unknown) => {
    const log = l as Record<string, unknown>;
    return {
      id: log.id as string,
      userId: log.userId as string,
      mealType: log.mealType as MealLog['mealType'],
      loggedAt: log.loggedAt as string,
      logDate: (log.logDate as string).split('T')[0],
      totalCalories: Number(log.totalCalories),
      totalProteinG: Number(log.totalProteinG),
      totalCarbsG:   Number(log.totalCarbsG),
      totalFatG:     Number(log.totalFatG),
      photoUrl:      log.photoUrl as string | undefined,
      logMethod:     (log.logMethod ?? 'manual') as MealLog['logMethod'],
      notes:         log.notes as string | undefined,
      items: ((log.items ?? []) as unknown[]).map((i: unknown) => {
        const item = i as Record<string, unknown>;
        return {
          id:           item.id as string,
          foodId:       item.foodId as string | undefined,
          foodName:     item.foodName as string,
          portionLabel: item.portionLabel as string | undefined,
          quantityG:    Number(item.quantityG),
          calories:     Number(item.calories),
          proteinG:     Number(item.proteinG),
          carbsG:       Number(item.carbsG),
          fatG:         Number(item.fatG),
          isHalal:      item.isHalal as boolean | null,
          aiConfidence: item.aiConfidence ? Number(item.aiConfidence) : undefined,
        } as MealLogItem;
      }),
    };
  });
}

function toWorkouts(raw: unknown[]): WorkoutEntry[] {
  return raw.map((w: unknown) => {
    const workout = w as Record<string, unknown>;
    return {
      id:             workout.id as string,
      name:           workout.name as string,
      durationMin:    Number(workout.durationMin),
      caloriesBurned: Number(workout.caloriesBurned),
      loggedAt:       workout.loggedAt as string,
    };
  });
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { setProfile, setTodayLogs, setWorkouts, setCaloriesBurned, setWaterGlasses } = useAppStore();

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];

    async function loadAll() {
      await Promise.allSettled([
        // Profile
        fetch('/api/profile').then(async (r) => {
          if (!r.ok) return;
          const { data } = await r.json();
          if (!data) return;
          const p = data as Record<string, unknown>;
          setProfile({
            id:                p.id as string,
            fullName:          (p.full_name ?? p.fullName ?? 'User') as string,
            age:               Number(p.age ?? 25),
            gender:            (p.gender ?? 'male') as UserProfile['gender'],
            weightKg:          Number(p.weight_kg ?? p.weightKg ?? 75),
            heightCm:          Number(p.height_cm ?? p.heightCm ?? 175),
            activityLevel:     (p.activity_level ?? p.activityLevel ?? 'moderate') as UserProfile['activityLevel'],
            goal:              (p.goal ?? 'maintain') as UserProfile['goal'],
            dailyCalorieGoal:  Number(p.daily_calorie_goal ?? p.dailyCalorieGoal ?? 2000),
            dailyProteinGoalG: Number(p.daily_protein_goal_g ?? p.dailyProteinGoalG ?? 150),
            dailyCarbsGoalG:   Number(p.daily_carbs_goal_g ?? p.dailyCarbsGoalG ?? 250),
            dailyFatGoalG:     Number(p.daily_fat_goal_g ?? p.dailyFatGoalG ?? 65),
            halalMode:         Boolean(p.halal_mode ?? p.halalMode ?? true),
          });
        }),

        // Today's meal logs
        fetch(`/api/log?date=${today}`).then(async (r) => {
          if (!r.ok) return;
          const { data } = await r.json();
          if (Array.isArray(data)) setTodayLogs(toMealLogs(data));
        }),

        // Today's workouts
        fetch(`/api/workout?date=${today}`).then(async (r) => {
          if (!r.ok) return;
          const { data } = await r.json();
          if (Array.isArray(data)) {
            const workouts = toWorkouts(data);
            setWorkouts(workouts);
            setCaloriesBurned(workouts.reduce((s, w) => s + w.caloriesBurned, 0));
          }
        }),

        // Water logs
        fetch(`/api/water?date=${today}`).then(async (r) => {
          if (!r.ok) return;
          const { data } = await r.json();
          if (data?.glasses !== undefined) setWaterGlasses(Number(data.glasses));
        }),
      ]);
    }

    loadAll();
  }, [setProfile, setTodayLogs, setWorkouts, setCaloriesBurned, setWaterGlasses]);

  return <>{children}</>;
}
