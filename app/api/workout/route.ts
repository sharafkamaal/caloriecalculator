import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth-guard';
import { prisma } from '@/lib/prisma';
import { workoutLogSchema } from '@/lib/validations/log.schema';

export async function GET(request: NextRequest) {
  try {
    const { userId, devMode, errorResponse } = await getAuthUser();
    if (errorResponse) return errorResponse;

    if (devMode) return NextResponse.json({ success: true, data: [] });

    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get('date') ?? new Date().toISOString().split('T')[0];
    const date = new Date(dateStr);

    const workouts = await prisma.workoutLog.findMany({
      where: { userId: userId!, logDate: { gte: date, lt: new Date(date.getTime() + 86400000) } },
      orderBy: { loggedAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: workouts });
  } catch (err) {
    console.error('[GET /api/workout]', err);
    return NextResponse.json({ error: 'Failed to fetch workouts' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId, devMode, errorResponse } = await getAuthUser();
    if (errorResponse) return errorResponse;

    const body = await request.json();
    const parsed = workoutLogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 });
    }

    if (devMode) {
      return NextResponse.json({ success: true, data: { id: `dev-${Date.now()}` } }, { status: 201 });
    }

    const logDate = parsed.data.logDate ? new Date(parsed.data.logDate) : new Date();
    const workout = await prisma.workoutLog.create({
      data: {
        userId: userId!,
        name: parsed.data.name,
        durationMin: parsed.data.durationMin,
        caloriesBurned: parsed.data.caloriesBurned,
        logDate,
      },
    });

    return NextResponse.json({ success: true, data: workout }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/workout]', err);
    return NextResponse.json({ error: 'Failed to log workout' }, { status: 500 });
  }
}
