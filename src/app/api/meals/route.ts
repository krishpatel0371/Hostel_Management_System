import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const weekLabel = url.searchParams.get('weekLabel') || '2026-W22';

    const mealPlans = await prisma.mealPlan.findMany({
      where: { weekLabel },
    });
    return NextResponse.json(mealPlans);
  } catch (error) {
    console.error('Error fetching meal plans:', error);
    return NextResponse.json({ error: 'Failed to fetch meal plans' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { weekLabel, day, mealType, menuItems } = body;

    if (!weekLabel || !day || !mealType || !menuItems) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const upserted = await prisma.mealPlan.upsert({
      where: {
        weekLabel_day_mealType: {
          weekLabel,
          day,
          mealType,
        },
      },
      update: {
        menuItems,
      },
      create: {
        weekLabel,
        day,
        mealType,
        menuItems,
      },
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        action: `Updated Mess Menu: ${day} - ${mealType}`,
        entityType: 'OTHER',
        actorName: 'Admin Manager',
      },
    });

    return NextResponse.json(upserted);
  } catch (error) {
    console.error('Error upserting meal plan:', error);
    return NextResponse.json({ error: 'Failed to update meal plan' }, { status: 500 });
  }
}
