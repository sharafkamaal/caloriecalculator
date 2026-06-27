import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth-guard';
import { prisma } from '@/lib/prisma';
import { createMealLogSchema } from '@/lib/validations/log.schema';

export async function GET(request: NextRequest) {
  try {
    const { userId, devMode, errorResponse } = await getAuthUser();
    if (errorResponse) return errorResponse;

    // Dev mode: no DB, return empty
    if (devMode) return NextResponse.json({ success: true, data: [] });

    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get('date') ?? new Date().toISOString().split('T')[0];
    const date = new Date(dateStr);

    const logs = await prisma.mealLog.findMany({
      where: {
        userId: userId!,
        logDate: { gte: date, lt: new Date(date.getTime() + 86400000) },
      },
      include: {
        items: {
          select: {
            id: true, foodId: true, foodName: true, portionLabel: true,
            quantityG: true, calories: true, proteinG: true, carbsG: true,
            fatG: true, isHalal: true, aiConfidence: true,
          },
        },
      },
      orderBy: { loggedAt: 'asc' },
    });

    return NextResponse.json({ success: true, data: logs });
  } catch (err) {
    console.error('[GET /api/log]', err);
    return NextResponse.json({ error: 'Failed to fetch logs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId, devMode, errorResponse } = await getAuthUser();
    if (errorResponse) return errorResponse;

    const body = await request.json();
    const parsed = createMealLogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 });
    }

    // Dev mode: acknowledge without DB write
    if (devMode) {
      return NextResponse.json({ success: true, data: { id: `dev-${Date.now()}` } }, { status: 201 });
    }

    const { items, mealType, loggedAt, logDate, photoUrl, logMethod, notes } = parsed.data;
    const now = new Date();

    const log = await prisma.mealLog.create({
      data: {
        userId: userId!,
        mealType,
        loggedAt: loggedAt ? new Date(loggedAt) : now,
        logDate: logDate ? new Date(logDate) : now,
        totalCalories: items.reduce((s, i) => s + i.calories, 0),
        totalProteinG: items.reduce((s, i) => s + i.proteinG, 0),
        totalCarbsG:   items.reduce((s, i) => s + i.carbsG, 0),
        totalFatG:     items.reduce((s, i) => s + i.fatG, 0),
        photoUrl, logMethod, notes,
        items: {
          create: items.map((item) => ({
            foodId: item.foodId ?? null,
            foodName: item.foodName,
            portionLabel: item.portionLabel,
            quantityG: item.quantityG,
            calories: item.calories,
            proteinG: item.proteinG,
            carbsG: item.carbsG,
            fatG: item.fatG,
            isHalal: item.isHalal,
            aiConfidence: item.aiConfidence,
          })),
        },
      },
      select: { id: true },
    });

    return NextResponse.json({ success: true, data: { id: log.id } }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/log]', err);
    return NextResponse.json({ error: 'Failed to create log' }, { status: 500 });
  }
}
