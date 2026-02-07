import { NextRequest, NextResponse } from 'next/server';
import { users, User } from '../model';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const user = users.find((u) => u.id === params.id);
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
  return NextResponse.json(user);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = users.find((u) => u.id === params.id);
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
  const { name, email } = await req.json();
  if (name) user.name = name;
  if (email) user.email = email;
  return NextResponse.json(user);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const idx = users.findIndex((u) => u.id === params.id);
  if (idx === -1) return NextResponse.json({ error: 'User not found' }, { status: 404 });
  users.splice(idx, 1);
  return NextResponse.json({ success: true });
}
