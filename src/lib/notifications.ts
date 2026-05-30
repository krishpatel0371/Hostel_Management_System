import { prisma } from '@/lib/prisma';

export async function createStudentNotification(
  studentProfileId: string,
  title: string,
  message: string,
  type: 'FEE' | 'COMPLAINT' | 'NOTICE' | 'SYSTEM' = 'SYSTEM'
) {
  return prisma.notification.create({
    data: { studentProfileId, title, message, type },
  });
}

export async function notifyAllActiveStudents(
  title: string,
  message: string,
  type: 'FEE' | 'COMPLAINT' | 'NOTICE' | 'SYSTEM' = 'NOTICE'
) {
  const students = await prisma.studentProfile.findMany({
    where: { status: 'ACTIVE' },
    select: { id: true },
  });

  if (students.length === 0) return 0;

  await prisma.notification.createMany({
    data: students.map((s) => ({
      studentProfileId: s.id,
      title,
      message,
      type,
    })),
  });

  return students.length;
}
