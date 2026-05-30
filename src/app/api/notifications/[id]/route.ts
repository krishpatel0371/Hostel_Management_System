import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type RouteParams = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, props: RouteParams) {
  try {
    const { id } = await props.params;
    const body = await req.json();
    const { isRead } = body;

    const notification = await prisma.notification.update({
      where: { id },
      data: { isRead: isRead ?? true },
    });

    return NextResponse.json(notification);
  } catch (error) {
    console.error('Error updating notification:', error);
    return NextResponse.json({ error: 'Failed to update notification' }, { status: 500 });
  }
}
