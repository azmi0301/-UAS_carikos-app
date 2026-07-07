const prisma = require('../prisma/client');

const sendRequest = async (req, res) => {
  try {
    const { kosId, message } = req.body;
    if (!kosId) return res.status(400).json({ message: 'kosId wajib diisi' });

    const kos = await prisma.kos.findUnique({ where: { id: Number(kosId) } });
    if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' });

    // Cegah duplikat request yang masih pending
    const existing = await prisma.request.findFirst({
      where: { seekerId: req.user.id, kosId: Number(kosId), status: 'PENDING' }
    });
    if (existing) {
      return res.status(409).json({ message: 'Kamu sudah punya permintaan pending untuk kos ini' });
    }

    const request = await prisma.request.create({
      data: { seekerId: req.user.id, kosId: Number(kosId), message: message || null },
      include: { kos: { select: { title: true } } }
    });
    res.status(201).json({ message: 'Permintaan berhasil dikirim', request });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const respondRequest = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ message: 'Status harus APPROVED atau REJECTED' });
    }

    const request = await prisma.request.findUnique({
      where: { id: Number(req.params.id) },
      include: { kos: true }
    });
    if (!request) return res.status(404).json({ message: 'Request tidak ditemukan' });
    if (request.kos.ownerId !== req.user.id) {
      return res.status(403).json({ message: 'Bukan milikmu' });
    }

    const updated = await prisma.request.update({
      where: { id: request.id },
      data: { status }
    });
    res.json({ message: `Request berhasil di-${status.toLowerCase()}`, request: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getMyRequests = async (req, res) => {
  try {
    const requests = await prisma.request.findMany({
      where: { seekerId: req.user.id },
      include: { kos: { select: { title: true, city: true, price: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getIncomingRequests = async (req, res) => {
  try {
    const requests = await prisma.request.findMany({
      where: { kos: { ownerId: req.user.id } },
      include: {
        seeker: { select: { username: true, email: true, phoneNumber: true } },
        kos: { select: { title: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { sendRequest, respondRequest, getMyRequests, getIncomingRequests };
