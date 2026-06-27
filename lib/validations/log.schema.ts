import { z } from 'zod';

export const mealLogItemSchema = z.object({
  foodId: z.string().uuid().optional(),
  foodName: z.string().min(1),
  portionLabel: z.string().optional(),
  quantityG: z.number().positive(),
  calories: z.number().min(0),
  proteinG: z.number().min(0),
  carbsG: z.number().min(0),
  fatG: z.number().min(0),
  isHalal: z.boolean().nullable(),
  aiConfidence: z.number().min(0).max(1).optional(),
});

export const createMealLogSchema = z.object({
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack', 'other']),
  loggedAt: z.string().datetime().optional(),
  logDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  photoUrl: z.string().url().optional(),
  logMethod: z.enum(['photo', 'manual', 'voice', 'barcode']).default('manual'),
  notes: z.string().optional(),
  items: z.array(mealLogItemSchema).min(1),
});

export const workoutLogSchema = z.object({
  name: z.string().min(1),
  durationMin: z.number().int().positive(),
  caloriesBurned: z.number().int().nonnegative(),
  logDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().min(1).optional(),
  age: z.number().int().min(10).max(120).optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  weightKg: z.number().positive().optional(),
  heightCm: z.number().positive().optional(),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']).optional(),
  goal: z.enum(['lose', 'maintain', 'gain']).optional(),
  dailyCalorieGoal: z.number().int().positive().optional(),
  dailyProteinGoalG: z.number().int().positive().optional(),
  dailyCarbsGoalG: z.number().int().positive().optional(),
  dailyFatGoalG: z.number().int().positive().optional(),
  halalMode: z.boolean().optional(),
  onboardingDone: z.boolean().optional(),
});
