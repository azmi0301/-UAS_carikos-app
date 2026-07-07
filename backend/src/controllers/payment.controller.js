const prisma = require('../prisma/client');

const BANK_ACCOUNTS = {
  BCA:     { number: '1234567890', name: 'PT CariKos Indonesia' },
  BNI:     { number: '9876543210', name: 'PT CariKos Indonesia' },
  MANDIRI: { number: '1122334455', name: 'PT CariKos Indonesia' },
  BRI:     { number: '5544332211', name: 'PT CariKos Indonesia' },
};

const createPayment = async (req, res) => {
  try {
    const { bookingId, method } = req.body;
    if (!bookingId || !method) return res.status(400).json({ message: 'bookingId dan method wajib diisi' });
    if (!['BCA', 'BNI', 'MANDIRI', 'BRI'].includes(method)) {
      return res.status(400).json({ message: 'Method harus BCA, BNI, MANDIRI, atau BRI' });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: Number(bookingId) },
      include: { payment: true }
    });
    if (!booking) return res.status(404).json({ message: 'Booking tidak ditemukan' });
    if (booking.seekerId !== req.user.id) return res.status(403).json({ message: 'Akses ditolak' });
    if (booking.payment) return res.status(409).json({ message: 'Pembayaran sudah dibuat sebelumnya', payment: booking.payment });

    // Generate kode unik 3 digit
    const uniqueCode = Math.floor(Math.random() * 900) + 100;
    const totalAmount = booking.totalPrice + uniqueCode;
    const expiredAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 jam

    const bank = BANK_ACCOUNTS[method];
    const payment = await prisma.payment.create({
      data: {
        bookingId: booking.id, method, amount: booking.totalPrice,
        uniqueCode, totalAmount, accountNumber: bank.number,
        status: 'WAITING', expiredAt,
      }
    });

    // Update status booking jadi CONFIRMED
    await prisma.booking.update({ where: { id: booking.id }, data: { status: 'CONFIRMED' } });

    res.status(201).json({
      message: 'Pembayaran berhasil dibuat',
      payment: {
        ...payment,
        bankName: method,
        accountName: bank.name,
        accountNumber: bank.number,
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const confirmPayment = async (req, res) => {
  try {
    const payment = await prisma.payment.findUnique({ where: { id: Number(req.params.id) } });
    if (!payment) return res.status(404).json({ message: 'Pembayaran tidak ditemukan' });

    const updated = await prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'PAID', paidAt: new Date() }
    });
    res.json({ message: 'Pembayaran dikonfirmasi', payment: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { createPayment, confirmPayment };