import { NextRequest, NextResponse } from "next/server";
import { users, User } from "../model";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = users.find((u) => u.id === id);
  if (!user)
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  return NextResponse.json(user);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = users.find((u) => u.id === id);
  if (!user)
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  const { name, email } = await req.json();
  if (name) user.name = name;
  if (email) user.email = email;
  return NextResponse.json(user);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1)
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  users.splice(idx, 1);
  return NextResponse.json({ success: true });
}
