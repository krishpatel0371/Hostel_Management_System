import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const students = await prisma.studentProfile.findMany({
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
      orderBy: {
        rollNumber: 'asc',
      },
    });

    return NextResponse.json(students);
  } catch (error: any) {
    console.error('Error fetching students:', error);
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password, rollNumber, phone, gender, emergencyContact, roomId } = body;

    if (!name || !email || !password || !rollNumber || !phone || !gender || !emergencyContact) {
      return NextResponse.json({ error: 'All student details are required' }, { status: 400 });
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    // Check if roll number already exists
    const existingRoll = await prisma.studentProfile.findUnique({
      where: { rollNumber },
    });

    if (existingRoll) {
      return NextResponse.json({ error: 'Roll number already exists' }, { status: 400 });
    }

    // Check room capacity if roomId is provided
    if (roomId) {
      const room = await prisma.room.findUnique({
        where: { id: roomId },
        include: {
          students: true,
        },
      });

      if (!room) {
        return NextResponse.json({ error: 'Selected room not found' }, { status: 404 });
      }

      if (room.students.length >= room.capacity) {
        return NextResponse.json({ error: 'Selected room is already fully occupied' }, { status: 400 });
      }
    }

    // Create User and StudentProfile in a transaction
    const student = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          password,
          role: 'STUDENT',
        },
      });

      const profile = await tx.studentProfile.create({
        data: {
          userId: user.id,
          rollNumber,
          phone,
          gender,
          emergencyContact,
          roomId: roomId || null,
          status: 'ACTIVE',
        },
        include: {
          user: true,
          room: true,
        },
      });

      return profile;
    });

    return NextResponse.json(student, { status: 201 });
  } catch (error: any) {
    console.error('Error creating student:', error);
    return NextResponse.json({ error: 'Failed to register student' }, { status: 500 });
  }
}
