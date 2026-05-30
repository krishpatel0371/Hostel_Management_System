import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const rooms = await prisma.room.findMany({
      include: {
        students: {
          select: {
            id: true,
            rollNumber: true,
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        roomNumber: 'asc',
      },
    });

    return NextResponse.json(rooms);
  } catch (error: any) {
    console.error('Error fetching rooms:', error);
    return NextResponse.json({ error: 'Failed to fetch rooms' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { roomNumber, hostelName, type, acType, capacity, rentAmount } = body;

    if (!roomNumber || !hostelName || !type || !acType || !capacity || rentAmount === undefined) {
      return NextResponse.json({ error: 'All room fields are required' }, { status: 400 });
    }

    // Check if room number already exists
    const existingRoom = await prisma.room.findUnique({
      where: { roomNumber },
    });

    if (existingRoom) {
      return NextResponse.json({ error: 'Room number already exists' }, { status: 400 });
    }

    const room = await prisma.room.create({
      data: {
        roomNumber,
        hostelName,
        type,
        acType,
        capacity: parseInt(capacity),
        rentAmount: parseFloat(rentAmount),
      },
    });

    return NextResponse.json(room, { status: 201 });
  } catch (error: any) {
    console.error('Error creating room:', error);
    return NextResponse.json({ error: 'Failed to create room' }, { status: 500 });
  }
}
