import type { UserProfile, MealLog, DailyNutrition, FoodItem, WorkoutEntry } from '@/types';

export const mockProfile: UserProfile = {
  id: 'user-1',
  fullName: 'Sharaf Kamaal',
  age: 28,
  gender: 'male',
  weightKg: 78,
  heightCm: 175,
  activityLevel: 'active',
  goal: 'lose',
  dailyCalorieGoal: 1900,
  dailyProteinGoalG: 156,
  dailyCarbsGoalG: 190,
  dailyFatGoalG: 63,
  halalMode: true,
};

export const mockTodayLogs: MealLog[] = [
  {
    id: 'log-1',
    userId: 'user-1',
    mealType: 'breakfast',
    loggedAt: '2026-06-25T07:30:00Z',
    logDate: '2026-06-25',
    totalCalories: 420,
    totalProteinG: 32,
    totalCarbsG: 48,
    totalFatG: 10,
    logMethod: 'photo',
    items: [
      { id: 'item-1', foodName: 'Egg White Omelette', portionLabel: '3 eggs', quantityG: 180, calories: 180, proteinG: 24, carbsG: 2, fatG: 6, isHalal: true },
      { id: 'item-2', foodName: 'Oats with Banana', portionLabel: '1 bowl', quantityG: 200, calories: 240, proteinG: 8, carbsG: 46, fatG: 4, isHalal: true },
    ],
  },
  {
    id: 'log-2',
    userId: 'user-1',
    mealType: 'lunch',
    loggedAt: '2026-06-25T13:00:00Z',
    logDate: '2026-06-25',
    totalCalories: 580,
    totalProteinG: 48,
    totalCarbsG: 62,
    totalFatG: 14,
    logMethod: 'manual',
    items: [
      { id: 'item-3', foodName: 'Chicken Biryani', portionLabel: '1 plate', quantityG: 300, calories: 450, proteinG: 28, carbsG: 52, fatG: 12, isHalal: true, aiConfidence: 0.87 },
      { id: 'item-4', foodName: 'Raita', portionLabel: '1 bowl', quantityG: 100, calories: 130, proteinG: 20, carbsG: 10, fatG: 2, isHalal: true },
    ],
  },
];

export const mockDailyNutrition: DailyNutrition = {
  date: '2026-06-25',
  totalCalories: 1000,
  totalProteinG: 80,
  totalCarbsG: 110,
  totalFatG: 24,
  mealCount: 2,
  waterMl: 1500,
};

export const mockWeeklyData: DailyNutrition[] = [
  { date: '2026-06-19', totalCalories: 1820, totalProteinG: 140, totalCarbsG: 195, totalFatG: 58, mealCount: 3, waterMl: 2000 },
  { date: '2026-06-20', totalCalories: 2100, totalProteinG: 155, totalCarbsG: 220, totalFatG: 72, mealCount: 4, waterMl: 1750 },
  { date: '2026-06-21', totalCalories: 1650, totalProteinG: 130, totalCarbsG: 170, totalFatG: 52, mealCount: 3, waterMl: 2250 },
  { date: '2026-06-22', totalCalories: 1950, totalProteinG: 160, totalCarbsG: 200, totalFatG: 60, mealCount: 3, waterMl: 2000 },
  { date: '2026-06-23', totalCalories: 1780, totalProteinG: 148, totalCarbsG: 185, totalFatG: 55, mealCount: 3, waterMl: 1500 },
  { date: '2026-06-24', totalCalories: 2050, totalProteinG: 162, totalCarbsG: 210, totalFatG: 64, mealCount: 4, waterMl: 2500 },
  { date: '2026-06-25', totalCalories: 1000, totalProteinG: 80, totalCarbsG: 110, totalFatG: 24, mealCount: 2, waterMl: 1500 },
];

export const mockWorkouts: WorkoutEntry[] = [
  { id: 'w-1', name: 'Weight Training', durationMin: 60, caloriesBurned: 390, loggedAt: '2026-06-25T06:00:00Z' },
  { id: 'w-2', name: 'Running', durationMin: 30, caloriesBurned: 384, loggedAt: '2026-06-24T07:00:00Z' },
  { id: 'w-3', name: 'HIIT', durationMin: 25, caloriesBurned: 325, loggedAt: '2026-06-23T07:30:00Z' },
];

export const mockFoods: FoodItem[] = [
  { id: 'f-1', name: 'Chicken Biryani', nameLocal: 'چکن بریانی', caloriesPer100g: 150, proteinG: 9, carbsG: 17, fatG: 4, isHalal: true, servingSizes: [{ label: '1 plate', grams: 300 }, { label: 'half plate', grams: 150 }], category: 'Indian' },
  { id: 'f-2', name: 'Dal Tadka', nameLocal: 'دال تڑکا', caloriesPer100g: 85, proteinG: 5, carbsG: 13, fatG: 2, isHalal: true, servingSizes: [{ label: '1 bowl', grams: 200 }], category: 'Indian' },
  { id: 'f-3', name: 'Roti', nameLocal: 'روٹی', caloriesPer100g: 175, proteinG: 7.5, carbsG: 37.5, fatG: 1.25, isHalal: true, servingSizes: [{ label: '1 roti', grams: 40 }, { label: '2 rotis', grams: 80 }], category: 'Indian' },
  { id: 'f-4', name: 'Egg White Omelette', caloriesPer100g: 100, proteinG: 13, carbsG: 1, fatG: 3.5, isHalal: true, servingSizes: [{ label: '3 eggs', grams: 180 }, { label: '2 eggs', grams: 120 }], category: 'Protein' },
  { id: 'f-5', name: 'Grilled Chicken Breast', caloriesPer100g: 165, proteinG: 31, carbsG: 0, fatG: 3.6, isHalal: true, servingSizes: [{ label: '1 piece (150g)', grams: 150 }, { label: '100g', grams: 100 }], category: 'Protein' },
  { id: 'f-6', name: 'Brown Rice (cooked)', caloriesPer100g: 123, proteinG: 2.7, carbsG: 25.6, fatG: 1, isHalal: true, servingSizes: [{ label: '1 cup', grams: 195 }, { label: 'half cup', grams: 97 }], category: 'Grains' },
  { id: 'f-7', name: 'Greek Yogurt', caloriesPer100g: 97, proteinG: 10, carbsG: 3.8, fatG: 5, isHalal: true, servingSizes: [{ label: '1 cup', grams: 245 }], category: 'Dairy' },
  { id: 'f-8', name: 'Banana', caloriesPer100g: 89, proteinG: 1.1, carbsG: 23, fatG: 0.3, isHalal: true, servingSizes: [{ label: '1 medium', grams: 118 }, { label: '1 large', grams: 136 }], category: 'Fruits' },
  { id: 'f-9', name: 'Oats (dry)', caloriesPer100g: 389, proteinG: 17, carbsG: 66, fatG: 7, isHalal: true, servingSizes: [{ label: '½ cup dry', grams: 40 }], category: 'Grains' },
  { id: 'f-10', name: 'Shawarma', nameLocal: 'شاورما', caloriesPer100g: 220, proteinG: 15, carbsG: 20, fatG: 8, isHalal: null, servingSizes: [{ label: '1 wrap', grams: 200 }], category: 'Middle Eastern' },
  { id: 'f-11', name: 'Whey Protein Shake', caloriesPer100g: 370, proteinG: 80, carbsG: 8, fatG: 3, isHalal: true, servingSizes: [{ label: '1 scoop (30g)', grams: 30 }], category: 'Supplements' },
  { id: 'f-12', name: 'Paneer Butter Masala', caloriesPer100g: 165, proteinG: 8, carbsG: 12, fatG: 10, isHalal: true, servingSizes: [{ label: '1 bowl', grams: 200 }], category: 'Indian' },
  { id: 'f-13', name: 'Sweet Potato', caloriesPer100g: 86, proteinG: 1.6, carbsG: 20, fatG: 0.1, isHalal: true, servingSizes: [{ label: '1 medium', grams: 130 }, { label: '100g', grams: 100 }], category: 'Vegetables' },
  { id: 'f-14', name: 'Almonds', caloriesPer100g: 579, proteinG: 21, carbsG: 22, fatG: 50, isHalal: true, servingSizes: [{ label: 'handful (30g)', grams: 30 }], category: 'Snacks' },
  { id: 'f-15', name: 'Masala Chai', nameLocal: 'مصالحی چائے', caloriesPer100g: 35, proteinG: 2, carbsG: 5, fatG: 1, isHalal: true, servingSizes: [{ label: '1 cup', grams: 150 }], category: 'Beverages' },
];

// Workout type definitions with MET values and icons
export const WORKOUT_TYPES = [
  { name: 'Weight Training', icon: '🏋️', met: 5.0 },
  { name: 'Running', icon: '🏃', met: 9.8 },
  { name: 'Cycling', icon: '🚴', met: 7.5 },
  { name: 'HIIT', icon: '⚡', met: 10.0 },
  { name: 'Swimming', icon: '🏊', met: 8.0 },
  { name: 'Yoga', icon: '🧘', met: 3.0 },
  { name: 'Walking', icon: '🚶', met: 3.5 },
  { name: 'Jump Rope', icon: '⭕', met: 11.0 },
  { name: 'Rowing', icon: '🚣', met: 7.0 },
  { name: 'Elliptical', icon: '🔄', met: 6.0 },
];
