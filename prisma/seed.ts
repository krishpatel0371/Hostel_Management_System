import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing existing database contents...');
  await prisma.activityLog.deleteMany({});
  await prisma.mealPlan.deleteMany({});
  await prisma.visitorLog.deleteMany({});
  await prisma.notice.deleteMany({});
  await prisma.complaint.deleteMany({});
  await prisma.feePayment.deleteMany({});
  await prisma.studentProfile.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.room.deleteMany({});

  console.log('Seeding rooms...');
  const room101 = await prisma.room.create({
    data: {
      roomNumber: '101',
      hostelName: 'Boys Hostel A',
      type: 'DOUBLE',
      acType: 'AC',
      capacity: 2,
      rentAmount: 8000,
    },
  });

  const room102 = await prisma.room.create({
    data: {
      roomNumber: '102',
      hostelName: 'Boys Hostel A',
      type: 'SINGLE',
      acType: 'AC',
      capacity: 1,
      rentAmount: 12000,
    },
  });

  const room103 = await prisma.room.create({
    data: {
      roomNumber: '103',
      hostelName: 'Boys Hostel A',
      type: 'TRIPLE',
      acType: 'NON_AC',
      capacity: 3,
      rentAmount: 4500,
    },
  });

  const room201 = await prisma.room.create({
    data: {
      roomNumber: '201',
      hostelName: 'Girls Hostel B',
      type: 'DOUBLE',
      acType: 'AC',
      capacity: 2,
      rentAmount: 8500,
    },
  });

  const room202 = await prisma.room.create({
    data: {
      roomNumber: '202',
      hostelName: 'Girls Hostel B',
      type: 'SINGLE',
      acType: 'AC',
      capacity: 1,
      rentAmount: 12500,
    },
  });

  const room203 = await prisma.room.create({
    data: {
      roomNumber: '203',
      hostelName: 'Girls Hostel B',
      type: 'TRIPLE',
      acType: 'NON_AC',
      capacity: 3,
      rentAmount: 4800,
    },
  });

  console.log('Seeding Admin...');
  await prisma.user.create({
    data: {
      name: 'Admin Manager',
      email: 'admin@hostel.com',
      password: 'adminpassword',
      role: 'ADMIN',
    },
  });

  console.log('Seeding Warden...');
  await prisma.user.create({
    data: {
      name: 'Warden Suresh',
      email: 'warden@hostel.com',
      password: 'wardenpassword',
      role: 'WARDEN',
    },
  });

  console.log('Seeding Students...');
  // Student 1
  const user1 = await prisma.user.create({
    data: {
      name: 'Aarav Sharma',
      email: 'aarav@gmail.com',
      password: 'password123',
      role: 'STUDENT',
    },
  });

  const profile1 = await prisma.studentProfile.create({
    data: {
      userId: user1.id,
      rollNumber: 'BTECH/2024/001',
      phone: '+91 9876543210',
      gender: 'Male',
      emergencyContact: 'Vijay Sharma (+91 9876543211)',
      roomId: room101.id,
      status: 'ACTIVE',
    },
  });

  // Student 2
  const user2 = await prisma.user.create({
    data: {
      name: 'Ananya Iyer',
      email: 'ananya@gmail.com',
      password: 'password123',
      role: 'STUDENT',
    },
  });

  const profile2 = await prisma.studentProfile.create({
    data: {
      userId: user2.id,
      rollNumber: 'BTECH/2024/002',
      phone: '+91 8765432109',
      gender: 'Female',
      emergencyContact: 'Lakshmi Iyer (+91 8765432108)',
      roomId: room201.id,
      status: 'ACTIVE',
    },
  });

  // Student 3
  const user3 = await prisma.user.create({
    data: {
      name: 'Kabir Mehta',
      email: 'kabir@gmail.com',
      password: 'password123',
      role: 'STUDENT',
    },
  });

  const profile3 = await prisma.studentProfile.create({
    data: {
      userId: user3.id,
      rollNumber: 'BTECH/2024/003',
      phone: '+91 7654321098',
      gender: 'Male',
      emergencyContact: 'Rajesh Mehta (+91 7654321097)',
      roomId: room103.id,
      status: 'ACTIVE',
    },
  });

  console.log('Seeding Fee Payments...');
  // Aarav's payments
  await prisma.feePayment.create({
    data: {
      studentProfileId: profile1.id,
      amount: 8000,
      dueDate: new Date('2026-05-01T00:00:00Z'),
      paidDate: new Date('2026-05-02T10:30:00Z'),
      paymentStatus: 'PAID',
      paymentMethod: 'UPI',
      transactionId: 'TXN-UPI-987213',
    },
  });

  await prisma.feePayment.create({
    data: {
      studentProfileId: profile1.id,
      amount: 8000,
      dueDate: new Date('2026-06-01T00:00:00Z'),
      paymentStatus: 'PENDING',
    },
  });

  // Ananya's payments
  await prisma.feePayment.create({
    data: {
      studentProfileId: profile2.id,
      amount: 8500,
      dueDate: new Date('2026-05-01T00:00:00Z'),
      paidDate: new Date('2026-04-30T14:15:00Z'),
      paymentStatus: 'PAID',
      paymentMethod: 'ONLINE',
      transactionId: 'TXN-NET-112233',
    },
  });

  await prisma.feePayment.create({
    data: {
      studentProfileId: profile2.id,
      amount: 8500,
      dueDate: new Date('2026-06-01T00:00:00Z'),
      paymentStatus: 'PENDING',
    },
  });

  // Kabir's payments
  await prisma.feePayment.create({
    data: {
      studentProfileId: profile3.id,
      amount: 4500,
      dueDate: new Date('2026-04-01T00:00:00Z'),
      paymentStatus: 'OVERDUE',
    },
  });

  await prisma.feePayment.create({
    data: {
      studentProfileId: profile3.id,
      amount: 4500,
      dueDate: new Date('2026-05-01T00:00:00Z'),
      paymentStatus: 'OVERDUE',
    },
  });

  console.log('Seeding Complaints...');
  await prisma.complaint.create({
    data: {
      studentProfileId: profile1.id,
      title: 'WiFi Outage',
      description: 'Internet connection in Room 101 has been disconnected since yesterday morning. I have an assignment submission today.',
      category: 'WIFI',
      severity: 'HIGH',
      status: 'PENDING',
    },
  });

  await prisma.complaint.create({
    data: {
      studentProfileId: profile2.id,
      title: 'Water Leakage in Bathroom',
      description: 'Bathroom tap is leaking, creating water pooling. Please repair it.',
      category: 'CLEANING',
      severity: 'MEDIUM',
      status: 'IN_PROGRESS',
      remarks: 'Plumber has been assigned.',
    },
  });

  await prisma.complaint.create({
    data: {
      studentProfileId: profile3.id,
      title: 'Ceiling Fan Broken',
      description: 'The ceiling fan is making loud noises and does not run. Room 103.',
      category: 'MAINTENANCE',
      severity: 'HIGH',
      status: 'RESOLVED',
      remarks: 'Electrician replaced the fan capacitor.',
    },
  });

  console.log('Seeding Notices...');
  await prisma.notice.create({
    data: {
      title: 'Hostel Fee Payment Deadline Extended',
      content: 'The deadline for paying June hostel fees has been extended to June 15 without fine.',
      priority: 'URGENT',
      postedBy: 'Admin Manager',
    },
  });

  await prisma.notice.create({
    data: {
      title: 'Hostel Electricity Maintenance Shutdown',
      content: 'There will be a power shutdown for maintenance on Sunday from 9:00 AM to 1:00 PM.',
      priority: 'WARNING',
      postedBy: 'Admin Manager',
    },
  });

  await prisma.notice.create({
    data: {
      title: 'Annual Sports Meet 2026',
      content: 'The annual sports registration starts next week. Interested students can sign up in the gymnasium.',
      priority: 'INFO',
      postedBy: 'Admin Manager',
    },
  });

  console.log('Seeding Visitor Logs...');
  await prisma.visitorLog.create({
    data: {
      visitorName: 'Suresh Iyer',
      visitorPhone: '+91 9988776655',
      purpose: 'Parent Visit',
      studentProfileId: profile2.id,
      status: 'CHECKED_IN',
    },
  });

  await prisma.visitorLog.create({
    data: {
      visitorName: 'Mahendra Prasad',
      visitorPhone: '+91 9090909090',
      purpose: 'Laptop Repair Delivery',
      studentProfileId: profile1.id,
      checkInTime: new Date(Date.now() - 3 * 3600 * 1000),
      checkOutTime: new Date(Date.now() - 2 * 3600 * 1000),
      status: 'CHECKED_OUT',
    },
  });

  console.log('Seeding Meal Plans...');
  const mealMenu = [
    { day: 'Monday', meal: 'BREAKFAST', menu: 'Poha, Sprouts, Tea' },
    { day: 'Monday', meal: 'LUNCH', menu: 'Rajma Masala, Steamed Rice, Roti, Salad' },
    { day: 'Monday', meal: 'DINNER', menu: 'Kadhai Paneer, Dal Makhani, Butter Roti, Ice Cream' },
    { day: 'Tuesday', meal: 'BREAKFAST', menu: 'Aloo Paratha, Curd, Pickle, Tea' },
    { day: 'Tuesday', meal: 'LUNCH', menu: 'Kadhi Pakora, Jeera Rice, Chapati, Aloo Jeera' },
    { day: 'Tuesday', meal: 'DINNER', menu: 'Egg Curry / Mixed Veg, Dal Tadka, Rice, Roti' },
    { day: 'Wednesday', meal: 'BREAKFAST', menu: 'Idli, Sambhar, Coconut Chutney, Coffee' },
    { day: 'Wednesday', meal: 'LUNCH', menu: 'Chole Bhature, Sweet Lassi, Cucumber Raita' },
    { day: 'Wednesday', meal: 'DINNER', menu: 'Shahi Paneer, Garlic Naan, Dal Fry, Salad' },
    { day: 'Thursday', meal: 'BREAKFAST', menu: 'Bread Omelette / Butter Toast, Banana, Milk' },
    { day: 'Thursday', meal: 'LUNCH', menu: 'Veg Biryani, Salan, Onion Raita, Papad' },
    { day: 'Thursday', meal: 'DINNER', menu: 'Chicken Masala / Malai Kofta, Roti, Rice, Gulab Jamun' },
    { day: 'Friday', meal: 'BREAKFAST', menu: 'Puri Sabji, Halwa, Tea' },
    { day: 'Friday', meal: 'LUNCH', menu: 'Dal Baati Churma, Gatte ki Sabji, Buttermilk' },
    { day: 'Friday', meal: 'DINNER', menu: 'Paneer Bhurji, Dal Panchmel, Missi Roti, Rice' },
    { day: 'Saturday', meal: 'BREAKFAST', menu: 'Veg Cutlets, Toast, Juice, Tea' },
    { day: 'Saturday', meal: 'LUNCH', menu: 'Allo Gobhi, Moong Dal, Roti, Rice, Boondi Raita' },
    { day: 'Saturday', meal: 'DINNER', menu: 'Pav Bhaji, Pulao, Salad, Custard' },
    { day: 'Sunday', meal: 'BREAKFAST', menu: 'Masala Dosa, Sambhar, Chutney, Tea' },
    { day: 'Sunday', meal: 'LUNCH', menu: 'Special Veg Thali (Paneer, Dal, Rice, Butter Roti, Sweet)' },
    { day: 'Sunday', meal: 'DINNER', menu: 'Aloo Pyaz Paratha, Curd, Dal Fry, Rice' }
  ];

  for (const menu of mealMenu) {
    await prisma.mealPlan.create({
      data: {
        weekLabel: '2026-W22',
        day: menu.day,
        mealType: menu.meal,
        menuItems: menu.menu,
      }
    });
  }

  console.log('Seeding Activity Logs...');
  await prisma.activityLog.create({
    data: {
      action: 'Room 101 occupied by Aarav Sharma',
      entityType: 'ROOM',
      entityId: room101.id,
      actorName: 'System',
    },
  });

  await prisma.activityLog.create({
    data: {
      action: 'Lodged service complaint ticket: WiFi Outage',
      entityType: 'COMPLAINT',
      actorName: 'Aarav Sharma',
    },
  });

  await prisma.activityLog.create({
    data: {
      action: 'Registered student: Kabir Mehta',
      entityType: 'STUDENT',
      entityId: profile3.id,
      actorName: 'Admin Manager',
    },
  });

  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
