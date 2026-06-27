import { NextResponse } from 'next/server';
import { auth } from '@/auth';

const DB_CONFIGURED =
  !!process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('placeholder');

/**
 * Returns the authenticated user ID, or a dev fallback when the DB is not yet
 * configured. Returns null (+ a 401 response) when auth fails in production.
 */
export async function getAuthUser(): Promise<
  { userId: string; devMode: boolean; errorResponse: null } |
  { userId: null; devMode: false; errorResponse: NextResponse }
> {
  if (!DB_CONFIGURED) {
    // Dev mode: no database connected yet — skip auth so the UI is testable
    return { userId: 'dev-user', devMode: true, errorResponse: null };
  }

  const session = await auth();
  if (!session?.user?.id) {
    return {
      userId: null,
      devMode: false,
      errorResponse: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  return { userId: session.user.id, devMode: false, errorResponse: null };
}
