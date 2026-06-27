import { groq, TEXT_MODEL } from './client';

interface WeeklyStats {
  avgCalories: number;
  avgProtein: number;
  avgCarbs: number;
  avgFat: number;
  calorieGoal: number;
  proteinGoal: number;
  daysLogged: number;
  totalWorkouts: number;
  avgCaloriesBurned: number;
  goal: string;
}

export async function generateWeeklyReport(stats: WeeklyStats): Promise<string> {
  const response = await groq.chat.completions.create({
    model: TEXT_MODEL,
    max_tokens: 300,
    temperature: 0.7,
    messages: [
      {
        role: 'system',
        content: `You are an encouraging fitness and nutrition coach. Write concise, motivating weekly summaries in 2-3 sentences.
Be specific with numbers. Use a friendly tone. No bullet points — just natural prose.`,
      },
      {
        role: 'user',
        content: `Write a weekly nutrition summary for this user:
- Goal: ${stats.goal} weight
- Average calories: ${stats.avgCalories} kcal/day (goal: ${stats.calorieGoal})
- Average protein: ${stats.avgProtein}g/day (goal: ${stats.proteinGoal}g)
- Average carbs: ${stats.avgCarbs}g/day
- Average fat: ${stats.avgFat}g/day
- Days logged: ${stats.daysLogged}/7
- Workouts completed: ${stats.totalWorkouts}
- Average calories burned from exercise: ${stats.avgCaloriesBurned}/day

Give specific, actionable feedback on what's working and one thing to improve.`,
      },
    ],
  });

  return response.choices[0]?.message?.content ?? 'Keep logging your meals for personalized insights!';
}
