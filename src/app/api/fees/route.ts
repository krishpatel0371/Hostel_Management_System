import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createStudentNotification } from '@/lib/notifications';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const studentProfileId = url.searchParams.get('studentProfileId');

    // Filter by student if studentProfileId is provided
    const filter = studentProfileId ? { studentProfileId } : {};

    const payments = await prisma.feePayment.findMany({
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
        dueDate: 'desc',
      },
    });

    // Calculate billing summary stats
    const totalPayments = await prisma.feePayment.findMany({});
    const totalCollected = totalPayments
      .filter((p) => p.paymentStatus === 'PAID')
      .reduce((sum, p) => sum + p.amount, 0);
    const totalPending = totalPayments
      .filter((p) => p.paymentStatus === 'PENDING')
      .reduce((sum, p) => sum + p.amount, 0);
    const totalOverdue = totalPayments
      .filter((p) => p.paymentStatus === 'OVERDUE')
      .reduce((sum, p) => sum + p.amount, 0);

    return NextResponse.json({
      payments,
      stats: {
        totalCollected,
        totalPending,
        totalOverdue,
        totalInvoiced: totalCollected + totalPending + totalOverdue,
      },
    });
  } catch (error: any) {
    console.error('Error fetching fee payments:', error);
    return NextResponse.json({ error: 'Failed to fetch fee payments' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { studentProfileId, amount, dueDate } = body;

    if (!amount || !dueDate || !studentProfileId) {
      return NextResponse.json({ error: 'Student ID, amount, and due date are required' }, { status: 400 });
    }

    const billAmount = parseFloat(amount);
    const billDueDate = new Date(dueDate);

    // If studentProfileId is "ALL", create fee invoices for all active students
    if (studentProfileId === 'ALL') {
      const activeStudents = await prisma.studentProfile.findMany({
        where: { status: 'ACTIVE' },
      });

      if (activeStudents.length === 0) {
        return NextResponse.json({ error: 'No active students found to invoice' }, { status: 400 });
      }

      const createdPayments = await prisma.$transaction(
        activeStudents.map((student) =>
          prisma.feePayment.create({
            data: {
              studentProfileId: student.id,
              amount: billAmount,
              dueDate: billDueDate,
              paymentStatus: 'PENDING',
            },
          })
        )
      );

      await prisma.notification.createMany({
        data: activeStudents.map((student) => ({
          studentProfileId: student.id,
          title: 'New Hostel Fee Invoice',
          message: `A fee of ₹${billAmount} is due by ${billDueDate.toLocaleDateString()}. Please settle from your portal.`,
          type: 'FEE',
        })),
      });

      return NextResponse.json({
        message: `Successfully generated ${createdPayments.length} invoices`,
        count: createdPayments.length,
      }, { status: 201 });
    }

    // Otherwise, create for a single student
    const student = await prisma.studentProfile.findUnique({
      where: { id: studentProfileId },
    });

    if (!student) {
      return NextResponse.json({ error: 'Student profile not found' }, { status: 404 });
    }

    const newPayment = await prisma.feePayment.create({
      data: {
        studentProfileId,
        amount: billAmount,
        dueDate: billDueDate,
        paymentStatus: 'PENDING',
      },
    });

    await createStudentNotification(
      studentProfileId,
      'New Hostel Fee Invoice',
      `A fee of ₹${billAmount} is due by ${billDueDate.toLocaleDateString()}. Please settle from your portal.`,
      'FEE'
    );

    return NextResponse.json(newPayment, { status: 201 });
  } catch (error: any) {
    console.error('Error creating fee payment:', error);
    return NextResponse.json({ error: 'Failed to generate fee invoice' }, { status: 500 });
  }
}
