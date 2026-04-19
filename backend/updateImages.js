const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const AESTHETIC_PRESETS = {
  STANDARD: 'https://images.unsplash.com/photo-1629140727571-9b5c6f6267b4?q=80&w=1200&auto=format&fit=crop',
  DELUXE: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=1200&auto=format&fit=crop',
  SUITE: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200&auto=format&fit=crop',
  PRESIDENTIAL: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?q=80&w=1200&auto=format&fit=crop',
  FAMILY: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=1200&auto=format&fit=crop',
};

async function updateRooms() {
  const rooms = await prisma.room.findMany();
  for (const room of rooms) {
    if (!room.imageUrl) {
      await prisma.room.update({
        where: { id: room.id },
        data: { imageUrl: AESTHETIC_PRESETS[room.type] || AESTHETIC_PRESETS.STANDARD }
      });
      console.log(`Updated room ${room.roomNumber} with aesthetic image.`);
    }
  }
  console.log('Finished updating existing rooms.');
}

updateRooms()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
