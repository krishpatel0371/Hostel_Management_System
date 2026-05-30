import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const studentProfileId = url.searchParams.get('studentProfileId');

    // Filter by student if studentProfileId is specified
    const filter = studentProfileId ? { studentProfileId } : {};

    const complaints = await prisma.complaint.findMany({
      where: filter,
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
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(complaints);
  } catch (error: any) {
    console.error('Error fetching complaints:', error);
    return NextResponse.json({ error: 'Failed to fetch complaints' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { studentProfileId, title, description, category, severity } = body;

    if (!studentProfileId || !title || !description || !category || !severity) {
      return NextResponse.json({ error: 'All complaint fields are required' }, { status: 400 });
    }

    // Verify student exists
    const student = await prisma.studentProfile.findUnique({
      where: { id: studentProfileId },
    });

    if (!student) {
      return NextResponse.json({ error: 'Student profile not found' }, { status: 404 });
    }

    const complaint = await prisma.complaint.create({
      data: {
        studentProfileId,
        title,
        description,
        category,
        severity,
        status: 'PENDING',
      },
      include: {
        student: {
          include: {
            user: {
              select: { name: true }
            }
          }
        }
      }
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        action: `Lodged service ticket: "${title}"`,
        entityType: 'COMPLAINT',
        entityId: complaint.id,
        actorName: complaint.student.user.name,
      },
    });

    return NextResponse.json(complaint, { status: 201 });
  } catch (error: any) {
    console.error('Error creating complaint:', error);
    return NextResponse.json({ error: 'Failed to file complaint' }, { status: 500 });
  }
}
