const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Mulai mengisi data contoh...');

  await prisma.request.deleteMany();
  await prisma.room.deleteMany();
  await prisma.kos.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('password123', 10);

  const owner1 = await prisma.user.create({
    data: { username: 'pak_budi', email: 'budi@example.com', password: hashedPassword, role: 'OWNER', phoneNumber: '081234567890' }
  });
  const owner2 = await prisma.user.create({
    data: { username: 'bu_sari', email: 'sari@example.com', password: hashedPassword, role: 'OWNER', phoneNumber: '089876543210' }
  });
  await prisma.user.create({
    data: { username: 'mahasiswa1', email: 'mhs@example.com', password: hashedPassword, role: 'SEEKER', phoneNumber: '085555555555' }
  });

  const kosData = [
    {
      ownerId: owner1.id,
      title: 'Kos Melati Indah',
      address: 'Jl. Melati No. 12, Kel. Cibeunying',
      city: 'Bandung',
      price: 750000,
      roomType: 'PUTRI',
      facilities: 'WiFi, AC, Kamar mandi dalam, Lemari, Meja belajar, Parkir motor',
      coverImage: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600&q=80',
      isAvailable: true,
      rooms: [
        { roomNumber: 'A1', isOccupied: false, sizeM2: 3.5 },
        { roomNumber: 'A2', isOccupied: true,  sizeM2: 3.5 },
        { roomNumber: 'A3', isOccupied: false, sizeM2: 4.0 },
      ]
    },
    {
      ownerId: owner1.id,
      title: 'Kos Putra Sejahtera',
      address: 'Jl. Kebon Jeruk No. 5, Palmerah',
      city: 'Jakarta',
      price: 1200000,
      roomType: 'PUTRA',
      facilities: 'WiFi, Dapur bersama, Laundry, Parkir motor & mobil, CCTV',
      coverImage: 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=600&q=80',
      isAvailable: true,
      rooms: [
        { roomNumber: '101', isOccupied: false, sizeM2: 4.0 },
        { roomNumber: '102', isOccupied: false, sizeM2: 4.0 },
        { roomNumber: '103', isOccupied: true,  sizeM2: 5.0 },
        { roomNumber: '104', isOccupied: false, sizeM2: 5.0 },
      ]
    },
    {
      ownerId: owner2.id,
      title: 'Kos Mawar Premium',
      address: 'Jl. Mawar Raya No. 8, Condongcatur',
      city: 'Yogyakarta',
      price: 900000,
      roomType: 'CAMPUR',
      facilities: 'WiFi 50Mbps, AC, Kamar mandi dalam, TV, Kulkas, Dapur, Taman',
      coverImage: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80',
      isAvailable: true,
      rooms: [
        { roomNumber: 'B1', isOccupied: false, sizeM2: 4.5 },
        { roomNumber: 'B2', isOccupied: false, sizeM2: 4.5 },
        { roomNumber: 'B3', isOccupied: false, sizeM2: 4.5 },
      ]
    },
    {
      ownerId: owner2.id,
      title: 'Kos Anggrek Residence',
      address: 'Jl. Anggrek No. 23, Lowokwaru',
      city: 'Malang',
      price: 650000,
      roomType: 'PUTRI',
      facilities: 'WiFi, Kamar mandi dalam, Lemari, Meja belajar, Air panas, Jemuran',
      coverImage: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600&q=80',
      isAvailable: true,
      rooms: [
        { roomNumber: 'C1', isOccupied: true,  sizeM2: 3.0 },
        { roomNumber: 'C2', isOccupied: false, sizeM2: 3.0 },
        { roomNumber: 'C3', isOccupied: false, sizeM2: 3.5 },
        { roomNumber: 'C4', isOccupied: false, sizeM2: 3.5 },
      ]
    },
    {
      ownerId: owner1.id,
      title: 'Kos Bintang Mas',
      address: 'Jl. Pemuda No. 45, Seberang Ulu',
      city: 'Palembang',
      price: 500000,
      roomType: 'CAMPUR',
      facilities: 'WiFi, Dapur bersama, Parkir motor, Keamanan 24 jam',
      coverImage: 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=600&q=80',
      isAvailable: true,
      rooms: [
        { roomNumber: '01', isOccupied: false, sizeM2: 3.0 },
        { roomNumber: '02', isOccupied: false, sizeM2: 3.0 },
      ]
    },
    {
      ownerId: owner2.id,
      title: 'Kos Griya Asri',
      address: 'Jl. Raya Darmo No. 11, Wonokromo',
      city: 'Surabaya',
      price: 1000000,
      roomType: 'PUTRA',
      facilities: 'WiFi, AC, Kamar mandi dalam, Parkir motor, Ruang tamu bersama',
      coverImage: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&q=80',
      isAvailable: true,
      rooms: [
        { roomNumber: 'R1', isOccupied: false, sizeM2: 4.0 },
        { roomNumber: 'R2', isOccupied: true,  sizeM2: 4.0 },
        { roomNumber: 'R3', isOccupied: false, sizeM2: 4.5 },
      ]
    },
    {
      ownerId: owner1.id,
      title: 'Kos Harmoni',
      address: 'Jl. Setia Budi No. 7, Tembalang',
      city: 'Semarang',
      price: 700000,
      roomType: 'CAMPUR',
      facilities: 'WiFi, Kamar mandi luar, Dapur bersama, Parkir, Taman belakang',
      coverImage: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&q=80',
      isAvailable: true,
      rooms: [
        { roomNumber: 'H1', isOccupied: false, sizeM2: 3.5 },
        { roomNumber: 'H2', isOccupied: false, sizeM2: 3.5 },
        { roomNumber: 'H3', isOccupied: true,  sizeM2: 3.5 },
      ]
    },
    {
      ownerId: owner2.id,
      title: 'Kos Merpati',
      address: 'Jl. Merpati No. 3, Rappocini',
      city: 'Makassar',
      price: 600000,
      roomType: 'PUTRI',
      facilities: 'WiFi, Lemari, Meja, Kamar mandi dalam, Air panas, Keamanan',
      coverImage: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=600&q=80',
      isAvailable: true,
      rooms: [
        { roomNumber: 'M1', isOccupied: false, sizeM2: 3.0 },
        { roomNumber: 'M2', isOccupied: false, sizeM2: 3.0 },
        { roomNumber: 'M3', isOccupied: false, sizeM2: 3.5 },
      ]
    },
    {
      ownerId: owner1.id,
      title: 'Kos Elang Residence',
      address: 'Jl. Elang No. 17, Sukajadi',
      city: 'Bandung',
      price: 850000,
      roomType: 'PUTRA',
      facilities: 'WiFi 100Mbps, AC, Kamar mandi dalam, Gym kecil, Parkir, CCTV 24 jam',
      coverImage: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=600&q=80',
      isAvailable: true,
      rooms: [
        { roomNumber: 'E1', isOccupied: false, sizeM2: 4.0 },
        { roomNumber: 'E2', isOccupied: false, sizeM2: 4.0 },
        { roomNumber: 'E3', isOccupied: true,  sizeM2: 5.0 },
        { roomNumber: 'E4', isOccupied: false, sizeM2: 5.0 },
      ]
    },
    {
      ownerId: owner2.id,
      title: 'Kos Kenanga Asri',
      address: 'Jl. Kenanga No. 9, Depok',
      city: 'Depok',
      price: 1100000,
      roomType: 'CAMPUR',
      facilities: 'WiFi, AC, Kamar mandi dalam, Dapur, Kulkas bersama, Laundry, Parkir',
      coverImage: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80',
      isAvailable: true,
      rooms: [
        { roomNumber: 'K1', isOccupied: false, sizeM2: 4.5 },
        { roomNumber: 'K2', isOccupied: false, sizeM2: 4.5 },
        { roomNumber: 'K3', isOccupied: true,  sizeM2: 5.0 },
        { roomNumber: 'K4', isOccupied: false, sizeM2: 5.0 },
      ]
    },
  ];

  for (const kos of kosData) {
    const { rooms, ...kosInfo } = kos;
    const created = await prisma.kos.create({
      data: { ...kosInfo, rooms: { create: rooms } }
    });
    console.log(`✅ "${created.title}" - ${created.city}`);
  }

  console.log('\n🎉 Selesai! 10 kos berhasil ditambahkan dengan foto.');
  console.log('\n📋 Akun:');
  console.log('   Owner 1 → budi@example.com  | password123');
  console.log('   Owner 2 → sari@example.com  | password123');
  console.log('   Seeker  → mhs@example.com   | password123');
}

main()
  .catch(e => { console.error('❌ Error:', e.message); process.exit(1); })
  .finally(() => prisma.$disconnect());