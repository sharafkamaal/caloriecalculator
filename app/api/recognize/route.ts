import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthUser } from '@/lib/auth-guard';
import { recognizeFood } from '@/lib/groq/recognize';
import { prisma } from '@/lib/prisma';

const bodySchema = z.object({
  image: z.string().min(100),
  mediaType: z.enum(['image/jpeg', 'image/png', 'image/webp']).default('image/jpeg'),
});

export async function POST(request: NextRequest) {
  try {
    const { userId, devMode, errorResponse } = await getAuthUser();
    if (errorResponse) return errorResponse;

    const body = await request.json();
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const result = await recognizeFood(parsed.data.image, parsed.data.mediaType);

    // Save to audit log only when DB is connected
    if (!devMode) {
      prisma.aiRecognition.create({
        data: {
          userId: userId!,
          recognizedItems: result.items,
          modelUsed: 'llama-3.2-11b-vision-preview',
        },
      }).catch(() => {});
    }

    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    console.error('[/api/recognize]', err);
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Recognition failed' }, { status: 500 });
  }
}
