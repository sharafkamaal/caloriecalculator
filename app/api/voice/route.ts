import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthUser } from '@/lib/auth-guard';
import { parseVoiceLog } from '@/lib/groq/voice-parse';

const bodySchema = z.object({
  transcript: z.string().min(3).max(500),
});

export async function POST(request: NextRequest) {
  try {
    const { errorResponse } = await getAuthUser();
    if (errorResponse) return errorResponse;

    const body = await request.json();
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid transcript' }, { status: 400 });
    }

    const result = await parseVoiceLog(parsed.data.transcript);
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    console.error('[POST /api/voice]', err);
    return NextResponse.json({ error: 'Voice parsing failed' }, { status: 500 });
  }
}
