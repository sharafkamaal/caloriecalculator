import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth-guard';
import { prisma } from '@/lib/prisma';
import { profileUpdateSchema } from '@/lib/validations/log.schema';
import { calculateBMR, calculateTDEE, calculateDailyGoal, calculateMacroTargets } from '@/lib/utils/calories';

export async function GET() {
  try {
    const { userId, devMode, errorResponse } = await getAuthUser();
    if (errorResponse) return errorResponse;

    if (devMode) {
      return NextResponse.json({ success: true, data: null, devMode: true });
    }

    const profile = await prisma.profile.findUnique({ where: { id: userId! } });
    if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    return NextResponse.json({ success: true, data: profile });
  } catch (err) {
    console.error('[GET /api/profile]', err);
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { userId, devMode, errorResponse } = await getAuthUser();
    if (errorResponse) return errorResponse;

    const body = await request.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 });
    }

    if (devMode) {
      return NextResponse.json({ success: true, data: parsed.data, devMode: true });
    }

    const d = parsed.data;
    const existing = await prisma.profile.findUnique({ where: { id: userId! } });

    const weight = d.weightKg ?? Number(existing?.weightKg);
    const height = d.heightCm ?? Number(existing?.heightCm);
    const age    = d.age ?? existing?.age;
    const gender = (d.gender ?? existing?.gender) as 'male' | 'female' | 'other' | undefined;
    const activity = (d.activityLevel ?? existing?.activityLevel ?? 'moderate') as Parameters<typeof calculateTDEE>[1];
    const goal     = (d.goal ?? existing?.goal ?? 'maintain') as Parameters<typeof calculateDailyGoal>[1];

    let calculatedGoals = {};
    if (weight && height && age && gender) {
      const bmr = calculateBMR(weight, height, age, gender);
      const tdee = calculateTDEE(bmr, activity);
      const dailyGoal = calculateDailyGoal(tdee, goal);
      const macros = calculateMacroTargets(dailyGoal, weight);
      calculatedGoals = {
        dailyCalorieGoal:  dailyGoal,
        dailyProteinGoalG: macros.proteinG,
        dailyCarbsGoalG:   macros.carbsG,
        dailyFatGoalG:     macros.fatG,
      };
    }

    const profile = await prisma.profile.upsert({
      where: { id: userId! },
      update: {
        ...(d.age !== undefined && { age: d.age }),
        ...(d.gender !== undefined && { gender: d.gender }),
        ...(d.weightKg !== undefined && { weightKg: d.weightKg }),
        ...(d.heightCm !== undefined && { heightCm: d.heightCm }),
        ...(d.activityLevel !== undefined && { activityLevel: d.activityLevel }),
        ...(d.goal !== undefined && { goal: d.goal }),
        ...(d.halalMode !== undefined && { halalMode: d.halalMode }),
        ...(d.onboardingDone !== undefined && { onboardingDone: d.onboardingDone }),
        ...calculatedGoals,
      },
      create: { id: userId!, ...calculatedGoals },
    });

    return NextResponse.json({ success: true, data: profile });
  } catch (err) {
    console.error('[PATCH /api/profile]', err);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
