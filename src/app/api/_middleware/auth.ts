import { NextRequest, NextResponse } from 'next/server';

export async function middleware(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  // Normally, verify the token here
  // Example: const token = authHeader.replace('Bearer ', '');
  // TODO: Implement real token verification

  return NextResponse.next();
}
