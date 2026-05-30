import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const log = await prisma.visitorLog.findUnique({
      where: { id },
    });

    if (!log) {
      return NextResponse.json({ error: 'Visitor log not found' }, { status: 404 });
    }

    const updatedLog = await prisma.visitorLog.update({
      where: { id },
      data: {
        status: 'CHECKED_OUT',
        checkOutTime: new Date(),
      },
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        action: `Checked out visitor: "${log.visitorName}"`,
        entityType: 'VISITOR',
        entityId: id,
        actorName: 'Admin Manager',
      },
    });

    return NextResponse.json(updatedLog);
  } catch (error) {
    console.error('Error updating visitor log:', error);
    return NextResponse.json({ error: 'Failed to check out visitor' }, { status: 500 });
  }
}
