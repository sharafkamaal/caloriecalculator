import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth-guard';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { userId, devMode, errorResponse } = await getAuthUser();
    if (errorResponse) return errorResponse;

    if (devMode) return NextResponse.json({ success: true });

    const log = await prisma.mealLog.findFirst({ where: { id, userId: userId! } });
    if (!log) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    await prisma.mealLog.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[DELETE /api/log/[id]]', err);
    return NextResponse.json({ error: 'Failed to delete log' }, { status: 500 });
  }
}
