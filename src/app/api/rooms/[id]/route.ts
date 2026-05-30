import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

type RouteParams = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, props: RouteParams) {
  try {
    const { id } = await props.params;
    const body = await req.json();
    const { roomNumber, hostelName, type, acType, capacity, rentAmount } = body;

    // Check if room exists
    const room = await prisma.room.findUnique({
      where: { id },
    });

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    // Check if room number is being changed to an existing one
    if (roomNumber && roomNumber !== room.roomNumber) {
      const existingRoom = await prisma.room.findUnique({
        where: { roomNumber },
      });
      if (existingRoom) {
        return NextResponse.json({ error: 'Room number already exists' }, { status: 400 });
      }
    }

    const updatedRoom = await prisma.room.update({
      where: { id },
      data: {
        roomNumber: roomNumber ?? room.roomNumber,
        hostelName: hostelName ?? room.hostelName,
        type: type ?? room.type,
        acType: acType ?? room.acType,
        capacity: capacity !== undefined ? parseInt(capacity) : room.capacity,
        rentAmount: rentAmount !== undefined ? parseFloat(rentAmount) : room.rentAmount,
      },
    });

    return NextResponse.json(updatedRoom);
  } catch (error: any) {
    console.error('Error updating room:', error);
    return NextResponse.json({ error: 'Failed to update room' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: RouteParams) {
  try {
    const { id } = await props.params;

    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        students: true,
      },
    });

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    // SQLite will set roomId of associated student profiles to null thanks to onDelete: SetNull
    await prisma.room.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Room deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting room:', error);
    return NextResponse.json({ error: 'Failed to delete room' }, { status: 500 });
  }
}
