import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type RouteParams = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, props: RouteParams) {
  try {
    const { id } = await props.params; // student profile ID
    const body = await req.json();
    const { name, email, rollNumber, phone, gender, emergencyContact, roomId, status } = body;

    // Check if student profile exists
    const profile = await prisma.studentProfile.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!profile) {
      return NextResponse.json({ error: 'Student profile not found' }, { status: 404 });
    }

    // Handle room reassignment
    let finalRoomId = profile.roomId;
    if (roomId !== undefined && roomId !== profile.roomId) {
      if (roomId === null || roomId === '') {
        finalRoomId = null;
      } else {
        const room = await prisma.room.findUnique({
          where: { id: roomId },
          include: { students: true },
        });

        if (!room) {
          return NextResponse.json({ error: 'Room not found' }, { status: 404 });
        }

        if (room.students.length >= room.capacity) {
          return NextResponse.json({ error: 'Selected room is already fully occupied' }, { status: 400 });
        }
        finalRoomId = roomId;
      }
    }

    // Update student in transaction
    const updatedStudent = await prisma.$transaction(async (tx) => {
      // Update User details if changed
      if (name || email || body.password) {
        const userData: any = {};
        if (name) userData.name = name;
        if (email) userData.email = email;
        if (body.password) userData.password = body.password;

        await tx.user.update({
          where: { id: profile.userId },
          data: userData,
        });
      }

      // Update StudentProfile details
      const updated = await tx.studentProfile.update({
        where: { id },
        data: {
          rollNumber: rollNumber ?? profile.rollNumber,
          phone: phone ?? profile.phone,
          gender: gender ?? profile.gender,
          emergencyContact: emergencyContact ?? profile.emergencyContact,
          roomId: finalRoomId,
          status: status ?? profile.status,
        },
        include: {
          user: {
            select: {
              name: true,
              email: true,
              role: true,
            },
          },
          room: true,
        },
      });

      return updated;
    });

    return NextResponse.json(updatedStudent);
  } catch (error: any) {
    console.error('Error updating student:', error);
    return NextResponse.json({ error: 'Failed to update student profile' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: RouteParams) {
  try {
    const { id } = await props.params;

    const profile = await prisma.studentProfile.findUnique({
      where: { id },
    });

    if (!profile) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    // Since onDelete: Cascade is configured on the relation, deleting the User deletes the StudentProfile
    await prisma.user.delete({
      where: { id: profile.userId },
    });

    return NextResponse.json({ message: 'Student deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting student:', error);
    return NextResponse.json({ error: 'Failed to delete student' }, { status: 500 });
  }
}
