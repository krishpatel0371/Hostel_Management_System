import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const studentProfileId = searchParams.get('studentProfileId');

    const visitorLogs = await prisma.visitorLog.findMany({
      where: studentProfileId ? { studentProfileId } : undefined,
      include: {
        student: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
            room: true,
          },
        },
      },
      orderBy: { checkInTime: 'desc' },
    });
    return NextResponse.json(visitorLogs);
  } catch (error) {
    console.error('Error fetching visitor logs:', error);
    return NextResponse.json({ error: 'Failed to fetch visitor logs' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { visitorName, visitorPhone, purpose, studentProfileId } = body;

    if (!visitorName || !visitorPhone || !purpose || !studentProfileId) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const newLog = await prisma.visitorLog.create({
      data: {
        visitorName,
        visitorPhone,
        purpose,
        studentProfileId,
        status: 'CHECKED_IN',
      },
      include: {
        student: {
          include: {
            user: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        action: `Checked in visitor: "${visitorName}" (Visiting ${newLog.student.user.name})`,
        entityType: 'VISITOR',
        entityId: newLog.id,
        actorName: 'Admin Manager',
      },
    });

    return NextResponse.json(newLog, { status: 201 });
  } catch (error) {
    console.error('Error creating visitor log:', error);
    return NextResponse.json({ error: 'Failed to check in visitor' }, { status: 500 });
  }
}
