import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth-guard';
import { prisma } from '@/lib/prisma';
import { generateWeeklyReport } from '@/lib/groq/report';
import { mockWeeklyData } from '@/lib/mock/data';
import { useAppStore } from '@/store/useAppStore';

export async function GET(request: NextRequest) {
  try {
    const { userId, devMode, errorResponse } = await getAuthUser();
    if (errorResponse) return errorResponse;

    // Dev mode: generate report from mock data
    if (devMode) {
      const avgCalories = Math.round(mockWeeklyData.reduce((s, d) => s + d.totalCalories, 0) / 7);
      const avgProtein  = Math.round(mockWeeklyData.reduce((s, d) => s + d.totalProteinG, 0) / 7);
      const avgCarbs    = Math.round(mockWeeklyData.reduce((s, d) => s + d.totalCarbsG, 0) / 7);
      const avgFat      = Math.round(mockWeeklyData.reduce((s, d) => s + d.totalFatG, 0) / 7);

      const summary = await generateWeeklyReport({
        avgCalories, avgProtein, avgCarbs, avgFat,
        calorieGoal: 1900, proteinGoal: 156,
        daysLogged: 7, totalWorkouts: 3, avgCaloriesBurned: 390,
        goal: 'lose',
      });

      return NextResponse.json({
        success: true, summary,
        stats: { avgCalories, avgProtein, avgCarbs, avgFat, daysLogged: 7, totalWorkouts: 3 },
      });
    }

    const { searchParams } = new URL(request.url);
    const weekStart = searchParams.get('weekStart') ?? getWeekStart();
    const weekStartDate = new Date(weekStart);
    const weekEndDate = new Date(weekStart);
    weekEndDate.setDate(weekEndDate.getDate() + 6);

    const [profile, logs, workouts] = await Promise.all([
      prisma.profile.findUnique({ where: { id: userId! } }),
      prisma.mealLog.findMany({
        where: { userId: userId!, logDate: { gte: weekStartDate, lte: weekEndDate } },
        select: { totalCalories: true, totalProteinG: true, totalCarbsG: true, totalFatG: true, logDate: true },
      }),
      prisma.workoutLog.findMany({
        where: { userId: userId!, logDate: { gte: weekStartDate, lte: weekEndDate } },
        select: { caloriesBurned: true },
      }),
    ]);

    const loggedDays = new Set(logs.map((l) => (l.logDate as Date).toISOString().split('T')[0]));
    const days = Math.max(loggedDays.size, 1);
    const totals = (logs as Array<{ totalCalories: unknown; totalProteinG: unknown; totalCarbsG: unknown; totalFatG: unknown }>)
      .reduce((acc, l) => ({
        cal: acc.cal + Number(l.totalCalories),
        pro: acc.pro + Number(l.totalProteinG),
        carbs: acc.carbs + Number(l.totalCarbsG),
        fat: acc.fat + Number(l.totalFatG),
      }), { cal: 0, pro: 0, carbs: 0, fat: 0 });

    const summary = await generateWeeklyReport({
      avgCalories: Math.round(totals.cal / days),
      avgProtein:  Math.round(totals.pro / days),
      avgCarbs:    Math.round(totals.carbs / days),
      avgFat:      Math.round(totals.fat / days),
      calorieGoal: profile?.dailyCalorieGoal ?? 2000,
      proteinGoal: profile?.dailyProteinGoalG ?? 150,
      daysLogged: loggedDays.size,
      totalWorkouts: workouts.length,
      avgCaloriesBurned: workouts.length
        ? Math.round((workouts as Array<{ caloriesBurned: number }>).reduce((s, w) => s + w.caloriesBurned, 0) / 7)
        : 0,
      goal: profile?.goal ?? 'maintain',
    });

    return NextResponse.json({
      success: true, summary,
      stats: {
        avgCalories: Math.round(totals.cal / days),
        avgProtein:  Math.round(totals.pro / days),
        avgCarbs:    Math.round(totals.carbs / days),
        avgFat:      Math.round(totals.fat / days),
        daysLogged:  loggedDays.size,
        totalWorkouts: workouts.length,
      },
    });
  } catch (err) {
    console.error('[GET /api/report]', err);
    return NextResponse.json({ error: 'Report generation failed' }, { status: 500 });
  }
}

function getWeekStart(): string {
  const d = new Date();
  d.setDate(d.getDate() - d.getDay());
  return d.toISOString().split('T')[0];
}
