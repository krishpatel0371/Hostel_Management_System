import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createStudentNotification } from '@/lib/notifications';

type RouteParams = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, props: RouteParams) {
  try {
    const { id } = await props.params; // complaint ID
    const body = await req.json();
    const { status, remarks, title, description } = body;

    // Check if complaint exists
    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        student: {
          include: {
            user: {
              select: { name: true },
            },
          },
        },
      },
    });

    if (!complaint) {
      return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
    }

    const isContentUpdate = title !== undefined || description !== undefined;
    if (isContentUpdate && complaint.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Only pending requests can be edited' },
        { status: 400 }
      );
    }

    const updatedComplaint = await prisma.complaint.update({
      where: { id },
      data: {
        status: status ?? complaint.status,
        remarks: remarks !== undefined ? remarks : complaint.remarks,
        title: title !== undefined ? title : complaint.title,
        description: description !== undefined ? description : complaint.description,
      },
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        action: isContentUpdate
          ? `Updated outpass request details: "${updatedComplaint.title}"`
          : `Updated service ticket status to ${updatedComplaint.status}: "${complaint.title}"`,
        entityType: 'COMPLAINT',
        entityId: id,
        actorName: isContentUpdate ? complaint.student.user.name : 'Admin Manager',
      },
    });

    if (!isContentUpdate && status && status !== complaint.status) {
      await createStudentNotification(
        complaint.studentProfileId,
        'Complaint Status Updated',
        `Your request "${complaint.title}" is now ${updatedComplaint.status.replace('_', ' ')}.${remarks ? ` Remarks: ${remarks}` : ''}`,
        'COMPLAINT'
      );
    }

    return NextResponse.json(updatedComplaint);
  } catch (error: any) {
    console.error('Error updating complaint:', error);
    return NextResponse.json({ error: 'Failed to update complaint' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: RouteParams) {
  try {
    const { id } = await props.params;

    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        student: {
          include: {
            user: {
              select: { name: true },
            },
          },
        },
      },
    });

    if (!complaint) {
      return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
    }

    if (complaint.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Only pending requests can be cancelled' },
        { status: 400 }
      );
    }

    await prisma.complaint.delete({
      where: { id },
    });

    await prisma.activityLog.create({
      data: {
        action: `Cancelled ticket request: "${complaint.title}"`,
        entityType: 'COMPLAINT',
        entityId: id,
        actorName: complaint.student.user.name,
      },
    });

    return NextResponse.json({ message: 'Request cancelled successfully' });
  } catch (error: any) {
    console.error('Error cancelling complaint:', error);
    return NextResponse.json({ error: 'Failed to cancel request' }, { status: 500 });
  }
}
