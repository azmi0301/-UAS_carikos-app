const prisma = require('../prisma/client');

const createBooking = async (req, res) => {
  try {
    const { kosId, roomId, checkInDate, duration } = req.body;
    if (!kosId || !checkInDate || !duration) {
      return res.status(400).json({ message: 'kosId, checkInDate, dan duration wajib diisi' });
    }
    const kos = await prisma.kos.findUnique({ where: { id: Number(kosId) } });
    if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' });

    const existing = await prisma.booking.findFirst({
      where: { seekerId: req.user.id, kosId: Number(kosId), status: { in: ['PENDING', 'CONFIRMED'] } }
    });
    if (existing) return res.status(409).json({ message: 'Kamu sudah punya booking aktif di kos ini' });

    const totalPrice = kos.price * Number(duration);
    const booking = await prisma.booking.create({
      data: {
        seekerId: req.user.id, kosId: Number(kosId),
        roomId: roomId ? Number(roomId) : null,
        checkInDate: new Date(checkInDate),
        duration: Number(duration), totalPrice,
      },
      include: {
        kos: { select: { title: true, price: true, city: true } },
        room: { select: { roomNumber: true } },
      }
    });
    res.status(201).json({ message: 'Booking berhasil dibuat', booking });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { seekerId: req.user.id },
      include: {
        kos: { select: { title: true, city: true, price: true, coverImage: true } },
        room: { select: { roomNumber: true } },
        payment: true,
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getBookingById = async (req, res) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        kos: { select: { title: true, city: true, price: true, coverImage: true, owner: { select: { username: true, phoneNumber: true } } } },
        room: { select: { roomNumber: true } },
        payment: true,
      }
    });
    if (!booking) return res.status(404).json({ message: 'Booking tidak ditemukan' });
    if (booking.seekerId !== req.user.id) return res.status(403).json({ message: 'Akses ditolak' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const booking = await prisma.booking.findUnique({ where: { id: Number(req.params.id) } });
    if (!booking) return res.status(404).json({ message: 'Booking tidak ditemukan' });
    if (booking.seekerId !== req.user.id) return res.status(403).json({ message: 'Akses ditolak' });
    if (booking.status === 'CANCELLED') return res.status(400).json({ message: 'Booking sudah dibatalkan' });
    const updated = await prisma.booking.update({ where: { id: booking.id }, data: { status: 'CANCELLED' } });
    res.json({ message: 'Booking berhasil dibatalkan', booking: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { createBooking, getMyBookings, getBookingById, cancelBooking };