import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const logs = await prisma.activityLog.findMany({
      take: 20,
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(logs);
  } catch (error) {
    console.error('Error fetching activity logs:', error);
    return NextResponse.json({ error: 'Failed to fetch activity logs' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, entityType, entityId, actorName, metadata } = body;

    if (!action || !entityType || !actorName) {
      return NextResponse.json({ error: 'Action, entityType, and actorName are required' }, { status: 400 });
    }

    const newLog = await prisma.activityLog.create({
      data: {
        action,
        entityType,
        entityId,
        actorName,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    });

    return NextResponse.json(newLog, { status: 201 });
  } catch (error) {
    console.error('Error creating activity log:', error);
    return NextResponse.json({ error: 'Failed to create activity log' }, { status: 500 });
  }
}
