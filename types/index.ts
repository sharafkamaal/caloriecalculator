export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'other';
export type Goal = 'lose' | 'maintain' | 'gain';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type LogMethod = 'photo' | 'manual' | 'voice' | 'barcode';

export interface ServingSize {
  label: string;
  grams: number;
}

export interface FoodItem {
  id: string;
  name: string;
  nameLocal?: string;
  caloriesPer100g: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG?: number;
  isHalal: boolean | null;
  servingSizes: ServingSize[];
  aliases?: string[];
  category?: string;
  imageUrl?: string;
}

export interface MealLogItem {
  id: string;
  foodId?: string;
  foodName: string;
  portionLabel?: string;
  quantityG: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  isHalal: boolean | null;
  aiConfidence?: number;
}

export interface MealLog {
  id: string;
  userId: string;
  mealType: MealType;
  loggedAt: string;
  logDate: string;
  totalCalories: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
  photoUrl?: string;
  logMethod: LogMethod;
  notes?: string;
  items: MealLogItem[];
}

export interface DailyNutrition {
  date: string;
  totalCalories: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
  mealCount: number;
  waterMl: number;
}

export interface UserProfile {
  id: string;
  fullName: string;
  avatarUrl?: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  weightKg: number;
  heightCm: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  dailyCalorieGoal: number;
  dailyProteinGoalG: number;
  dailyCarbsGoalG: number;
  dailyFatGoalG: number;
  halalMode: boolean;
}

export interface RecognizedFood {
  name: string;
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  isHalal: boolean | null;
  confidence: number;
}

export interface RecognitionResult {
  items: RecognizedFood[];
  totalCalories: number;
}

export interface WorkoutEntry {
  id: string;
  name: string;
  durationMin: number;
  caloriesBurned: number;
  loggedAt: string;
}
