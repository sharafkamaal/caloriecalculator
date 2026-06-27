import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthUser } from '@/lib/auth-guard';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { userId, devMode, errorResponse } = await getAuthUser();
    if (errorResponse) return errorResponse;
    if (devMode) return NextResponse.json({ success: true, data: { glasses: 0, totalMl: 0 } });

    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get('date') ?? new Date().toISOString().split('T')[0];
    const date = new Date(dateStr);

    const logs = await prisma.waterLog.findMany({
      where: { userId: userId!, logDate: { gte: date, lt: new Date(date.getTime() + 86400000) } },
    });

    const totalMl = logs.reduce((s, l) => s + l.amountMl, 0);
    return NextResponse.json({ success: true, data: { glasses: Math.floor(totalMl / 250), totalMl } });
  } catch (err) {
    console.error('[GET /api/water]', err);
    return NextResponse.json({ error: 'Failed to fetch water logs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId, devMode, errorResponse } = await getAuthUser();
    if (errorResponse) return errorResponse;

    const body = await request.json();
    const parsed = z.object({ amountMl: z.number().int().positive().default(250) }).safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });

    if (devMode) return NextResponse.json({ success: true });

    await prisma.waterLog.create({
      data: { userId: userId!, amountMl: parsed.data.amountMl },
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/water]', err);
    return NextResponse.json({ error: 'Failed to log water' }, { status: 500 });
  }
}
