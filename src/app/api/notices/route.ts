import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { notifyAllActiveStudents } from '@/lib/notifications';

export async function GET(req: NextRequest) {
  try {
    const notices = await prisma.notice.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(notices);
  } catch (error) {
    console.error('Error fetching notices:', error);
    return NextResponse.json({ error: 'Failed to fetch notices' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    const { priority, postedBy, expiresAt } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Notice title and content are required.' },
        { status: 400 }
      );
    }

    let parsedExpiresAt: Date | null = null;
    if (expiresAt && String(expiresAt).trim()) {
      const date = new Date(expiresAt);
      if (Number.isNaN(date.getTime())) {
        return NextResponse.json(
          { error: 'Invalid expiry date. Use a valid date or leave it empty.' },
          { status: 400 }
        );
      }
      parsedExpiresAt = date;
    }

    const newNotice = await prisma.notice.create({
      data: {
        title,
        content,
        priority: priority || 'INFO',
        postedBy: postedBy || 'Admin Manager',
        expiresAt: parsedExpiresAt,
      },
    });

    try {
      await prisma.activityLog.create({
        data: {
          action: `Published notice: "${title}"`,
          entityType: 'NOTICE',
          entityId: newNotice.id,
          actorName: postedBy || 'Admin Manager',
        },
      });
    } catch (logError) {
      console.error('Notice activity log failed:', logError);
    }

    let notificationsSent = 0;
    try {
      notificationsSent = await notifyAllActiveStudents(
        `New Notice: ${title}`,
        content.length > 120 ? `${content.substring(0, 120)}...` : content,
        'NOTICE'
      );
    } catch (notifyError) {
      console.error('Student notifications failed (notice still published):', notifyError);
    }

    return NextResponse.json(
      { ...newNotice, notificationsSent },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating notice:', error);
    const message =
      error instanceof Error && error.message.includes('no such table')
        ? 'Database is out of date. Run: npx prisma db push'
        : 'Failed to publish notice. Check the server console for details.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
