import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const hostelBlock = searchParams.get('hostelBlock');
    const recordDate = searchParams.get('recordDate');

    if (!hostelBlock || !recordDate) {
      return NextResponse.json(
        { error: 'hostelBlock and recordDate query parameters are required' },
        { status: 400 }
      );
    }

    const records = await prisma.attendanceRecord.findMany({
      where: { hostelBlock, recordDate },
      include: {
        student: {
          include: {
            user: { select: { name: true, email: true } },
            room: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json(records);
  } catch (error) {
    console.error('Error fetching attendance:', error);
    return NextResponse.json({ error: 'Failed to fetch attendance records' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { recordDate, hostelBlock, records, recordedBy } = body;

    if (!recordDate || !hostelBlock || !Array.isArray(records) || records.length === 0) {
      return NextResponse.json(
        { error: 'recordDate, hostelBlock, and records array are required' },
        { status: 400 }
      );
    }

    const actor = recordedBy || 'Warden';

    const saved = await prisma.$transaction(
      records.map((entry: { studentProfileId: string; status: string }) =>
        prisma.attendanceRecord.upsert({
          where: {
            studentProfileId_recordDate: {
              studentProfileId: entry.studentProfileId,
              recordDate,
            },
          },
          create: {
            studentProfileId: entry.studentProfileId,
            recordDate,
            status: entry.status,
            hostelBlock,
            recordedBy: actor,
          },
          update: {
            status: entry.status,
            hostelBlock,
            recordedBy: actor,
          },
        })
      )
    );

    await prisma.activityLog.create({
      data: {
        action: `Attendance saved for ${hostelBlock} on ${recordDate} (${saved.length} students)`,
        entityType: 'STUDENT',
        actorName: actor,
      },
    });

    return NextResponse.json({
      message: 'Attendance recorded successfully',
      count: saved.length,
    });
  } catch (error) {
    console.error('Error saving attendance:', error);
    return NextResponse.json({ error: 'Failed to save attendance records' }, { status: 500 });
  }
}
