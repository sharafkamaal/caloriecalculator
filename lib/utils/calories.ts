import type { ActivityLevel, Goal } from '@/types';

export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: 'male' | 'female' | 'other'
): number {
  if (gender === 'female') {
    return 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  }
  return 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
}

export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  const multipliers: Record<ActivityLevel, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  };
  return Math.round(bmr * multipliers[activityLevel]);
}

export function calculateDailyGoal(tdee: number, goal: Goal): number {
  if (goal === 'lose') return tdee - 500;
  if (goal === 'gain') return tdee + 300;
  return tdee;
}

export function calculateMacroTargets(dailyCalories: number, weightKg: number) {
  const proteinG = Math.round(weightKg * 2.0);
  const proteinCals = proteinG * 4;
  const fatG = Math.round((dailyCalories * 0.25) / 9);
  const fatCals = fatG * 9;
  const carbsG = Math.round((dailyCalories - proteinCals - fatCals) / 4);
  return { proteinG, carbsG, fatG };
}

export function caloriesFromActivity(activityName: string, durationMin: number, weightKg: number): number {
  const mets: Record<string, number> = {
    'Running': 9.8,
    'Cycling': 7.5,
    'Swimming': 8.0,
    'Weight Training': 5.0,
    'HIIT': 10.0,
    'Yoga': 3.0,
    'Walking': 3.5,
    'Jump Rope': 11.0,
    'Rowing': 7.0,
    'Elliptical': 6.0,
  };
  const met = mets[activityName] ?? 5.0;
  return Math.round((met * weightKg * durationMin) / 60);
}
