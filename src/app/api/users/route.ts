import { NextRequest, NextResponse } from 'next/server';
import { users, User } from './model';
import { v4 as uuidv4 } from 'uuid';

// POST /api/users - Create new user
// GET /api/users - List all users
export async function POST(req: NextRequest) {
  const { name, email } = await req.json();
  if (!name || !email) {
    return NextResponse.json({ error: 'Name and email are required' }, { status: 400 });
  }
  // In real apps, validate uniqueness of email and hash passwords
  const user: User = { id: uuidv4(), name, email };
  users.push(user);
  return NextResponse.json(user, { status: 201 });
}

export async function GET() {
  return NextResponse.json(users);
}
