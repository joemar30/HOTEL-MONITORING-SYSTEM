// Seed script to populate the database with sample data
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // ─── CREATE ADMIN USER ────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@luxehotel.com' },
    update: {},
    create: {
      name: 'Hotel Administrator',
      email: 'admin@luxehotel.com',
      password: adminPassword,
      phone: '+1-555-0100',
      role: 'ADMIN',
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // ─── CREATE SAMPLE USERS ─────────────────────────────────────────────────
  const userPassword = await bcrypt.hash('user123', 12);
  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'john@example.com' },
      update: {},
      create: {
        name: 'John Doe',
        email: 'john@example.com',
        password: userPassword,
        phone: '+1-555-0101',
        role: 'USER',
      },
    }),
    prisma.user.upsert({
      where: { email: 'jane@example.com' },
      update: {},
      create: {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: userPassword,
        phone: '+1-555-0102',
        role: 'USER',
      },
    }),
    prisma.user.upsert({
      where: { email: 'bob@example.com' },
      update: {},
      create: {
        name: 'Bob Johnson',
        email: 'bob@example.com',
        password: userPassword,
        phone: '+1-555-0103',
        role: 'USER',
      },
    }),
  ]);
  console.log(`✅ ${users.length} sample users created`);

  // ─── CREATE ROOMS ─────────────────────────────────────────────────────────
  const roomsData = [
    {
      roomNumber: '101',
      type: 'STANDARD',
      description: 'Cozy standard room with city view, perfect for solo travelers or couples.',
      pricePerNight: 89.99,
      capacity: 2,
      amenities: 'WiFi,TV,Air Conditioning,Mini Fridge',
      floor: 1,
      isAvailable: true,
    },
    {
      roomNumber: '102',
      type: 'STANDARD',
      description: 'Comfortable standard room with garden view and all essential amenities.',
      pricePerNight: 79.99,
      capacity: 2,
      amenities: 'WiFi,TV,Air Conditioning,Safe',
      floor: 1,
      isAvailable: true,
    },
    {
      roomNumber: '201',
      type: 'DELUXE',
      description: 'Spacious deluxe room featuring premium furnishings and stunning pool view.',
      pricePerNight: 149.99,
      capacity: 3,
      amenities: 'WiFi,Smart TV,Air Conditioning,Mini Bar,Bath Tub,Room Service',
      floor: 2,
      isAvailable: true,
    },
    {
      roomNumber: '202',
      type: 'DELUXE',
      description: 'Elegant deluxe room with king-size bed and panoramic city view.',
      pricePerNight: 159.99,
      capacity: 2,
      amenities: 'WiFi,Smart TV,Air Conditioning,Mini Bar,Work Desk,Room Service',
      floor: 2,
      isAvailable: true,
    },
    {
      roomNumber: '301',
      type: 'SUITE',
      description: 'Luxurious suite with separate living area, premium amenities, and city skyline view.',
      pricePerNight: 299.99,
      capacity: 4,
      amenities: 'WiFi,Smart TV,Air Conditioning,Full Bar,Jacuzzi,Room Service,Concierge,Kitchenette',
      floor: 3,
      isAvailable: true,
    },
    {
      roomNumber: '302',
      type: 'SUITE',
      description: 'Corner suite offering breathtaking ocean views with premium marble bathroom.',
      pricePerNight: 349.99,
      capacity: 3,
      amenities: 'WiFi,Smart TV,Air Conditioning,Full Bar,Bath Tub,Room Service,Concierge',
      floor: 3,
      isAvailable: true,
    },
    {
      roomNumber: '401',
      type: 'FAMILY',
      description: 'Spacious family room with bunk beds and separate kids play area.',
      pricePerNight: 199.99,
      capacity: 6,
      amenities: 'WiFi,TV,Air Conditioning,Mini Fridge,Kids Area,Bunk Beds,Room Service',
      floor: 4,
      isAvailable: true,
    },
    {
      roomNumber: '402',
      type: 'FAMILY',
      description: 'Connecting family rooms ideal for large families traveling together.',
      pricePerNight: 219.99,
      capacity: 8,
      amenities: 'WiFi,TV,Air Conditioning,Mini Fridge,Connecting Rooms,Room Service',
      floor: 4,
      isAvailable: true,
    },
    {
      roomNumber: '501',
      type: 'PRESIDENTIAL',
      description: 'The ultimate luxury experience — private terrace, butler service, and panoramic views.',
      pricePerNight: 599.99,
      capacity: 4,
      amenities: 'WiFi,Home Theater,Air Conditioning,Full Bar,Private Pool,Butler Service,Concierge,Private Dining,Jacuzzi',
      floor: 5,
      isAvailable: true,
    },
  ];

  for (const roomData of roomsData) {
    await prisma.room.upsert({
      where: { roomNumber: roomData.roomNumber },
      update: {},
      create: roomData,
    });
  }
  console.log(`✅ ${roomsData.length} rooms created`);

  // ─── CREATE SAMPLE RESERVATIONS ───────────────────────────────────────────
  const reservationsData = [
    {
      userId: users[0].id,
      roomId: 1,
      checkIn: new Date('2026-04-20'),
      checkOut: new Date('2026-04-23'),
      totalAmount: 89.99 * 3,
      status: 'APPROVED',
      guestCount: 2,
      specialRequest: 'Early check-in if possible',
    },
    {
      userId: users[1].id,
      roomId: 3,
      checkIn: new Date('2026-04-25'),
      checkOut: new Date('2026-04-28'),
      totalAmount: 149.99 * 3,
      status: 'PENDING',
      guestCount: 2,
      specialRequest: 'Anniversary celebration, need flower arrangement',
    },
    {
      userId: users[2].id,
      roomId: 5,
      checkIn: new Date('2026-05-01'),
      checkOut: new Date('2026-05-05'),
      totalAmount: 299.99 * 4,
      status: 'APPROVED',
      guestCount: 3,
      specialRequest: null,
    },
    {
      userId: users[0].id,
      roomId: 2,
      checkIn: new Date('2026-03-10'),
      checkOut: new Date('2026-03-12'),
      totalAmount: 79.99 * 2,
      status: 'COMPLETED',
      guestCount: 1,
      specialRequest: null,
    },
  ];

  for (const resData of reservationsData) {
    await prisma.reservation.create({ data: resData });
  }
  console.log(`✅ ${reservationsData.length} sample reservations created`);

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Login Credentials:');
  console.log('   Admin → admin@luxehotel.com / admin123');
  console.log('   User  → john@example.com / user123');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
