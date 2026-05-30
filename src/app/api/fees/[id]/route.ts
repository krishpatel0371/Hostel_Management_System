import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createStudentNotification } from '@/lib/notifications';

type RouteParams = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, props: RouteParams) {
  try {
    const { id } = await props.params; // payment ID
    const body = await req.json();
    const { paymentMethod, transactionId, paymentStatus } = body;

    // Check if payment exists
    const payment = await prisma.feePayment.findUnique({
      where: { id },
      include: {
        student: {
          include: {
            user: { select: { name: true } }
          }
        }
      }
    });

    if (!payment) {
      return NextResponse.json({ error: 'Fee invoice not found' }, { status: 404 });
    }

    let updateData: any = {};

    if (paymentStatus === 'PAID') {
      updateData = {
        paymentStatus: 'PAID',
        paymentMethod: paymentMethod || 'ONLINE',
        transactionId: transactionId || `TXN-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
        paidDate: new Date(),
      };
    } else {
      updateData = {
        paymentStatus: paymentStatus ?? payment.paymentStatus,
        paymentMethod: paymentMethod !== undefined ? paymentMethod : payment.paymentMethod,
        transactionId: transactionId !== undefined ? transactionId : payment.transactionId,
        paidDate: paymentStatus === 'PENDING' || paymentStatus === 'OVERDUE' ? null : payment.paidDate,
      };
    }

    const updatedPayment = await prisma.feePayment.update({
      where: { id },
      data: updateData,
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        action: `Settle fee invoice of ₹${updatedPayment.amount} (${updatedPayment.paymentStatus})`,
        entityType: 'FEE',
        entityId: id,
        actorName: payment.student.user.name,
      },
    });

    if (paymentStatus === 'PAID' && payment.paymentStatus !== 'PAID') {
      await createStudentNotification(
        payment.studentProfileId,
        'Payment Received',
        `Your hostel fee of ₹${updatedPayment.amount} has been recorded. Transaction: ${updatedPayment.transactionId ?? 'N/A'}.`,
        'FEE'
      );
    }

    return NextResponse.json(updatedPayment);
  } catch (error: any) {
    console.error('Error updating fee payment:', error);
    return NextResponse.json({ error: 'Failed to process payment update' }, { status: 500 });
  }
}
