import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { mockFoods } from '@/lib/mock/data';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') ?? '').trim();
  const halalOnly = searchParams.get('halal') === 'true';
  const category = searchParams.get('category');
  const limit = Math.min(Number(searchParams.get('limit') ?? '20'), 50);

  // Fall back to mock data when DB not connected
  if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('user:password')) {
    const filtered = mockFoods.filter((f) => {
      const matchQ = !q ||
        f.name.toLowerCase().includes(q.toLowerCase()) ||
        f.nameLocal?.includes(q) ||
        f.aliases?.some((a) => a.toLowerCase().includes(q.toLowerCase()));
      const matchHalal = !halalOnly || f.isHalal === true;
      const matchCat = !category || f.category === category;
      return matchQ && matchHalal && matchCat;
    });
    return NextResponse.json({ success: true, data: filtered.slice(0, limit), source: 'mock' });
  }

  try {
    const where: Record<string, unknown> = {};

    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { nameLocal: { contains: q, mode: 'insensitive' } },
        { aliases: { has: q.toLowerCase() } },
      ];
    }

    if (halalOnly) where.isHalal = true;
    if (category) where.category = { is: { name: category } };

    const foods = await prisma.food.findMany({
      where,
      include: { category: { select: { name: true, slug: true, emoji: true } } },
      take: limit,
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ success: true, data: foods, source: 'db' });
  } catch (err) {
    console.error('[GET /api/search]', err);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
