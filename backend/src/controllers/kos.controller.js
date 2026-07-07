const prisma = require('../prisma/client');

const getAllKos = async (req, res) => {
  try {
    const { city, minPrice, maxPrice, roomType, search } = req.query;
    const where = {};

    if (city)     where.city     = { contains: city };
    if (roomType) where.roomType = roomType;
    if (search)   where.title    = { contains: search };
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }

    const kos = await prisma.kos.findMany({
      where,
      include: {
        owner: { select: { username: true, phoneNumber: true } },
        rooms: true,
        _count: { select: { rooms: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(kos);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getKosById = async (req, res) => {
  try {
    const kos = await prisma.kos.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        owner: { select: { username: true, email: true, phoneNumber: true } },
        rooms: true
      }
    });
    if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' });
    res.json(kos);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const createKos = async (req, res) => {
  try {
    const { title, address, city, price, roomType, facilities } = req.body;
    if (!title || !address || !city || !price || !roomType) {
      return res.status(400).json({ message: 'Field wajib: title, address, city, price, roomType' });
    }

    const coverImage = req.file ? `/uploads/${req.file.filename}` : null;

    const kos = await prisma.kos.create({
      data: {
        title, address, city,
        price: Number(price),
        roomType,
        facilities: facilities || null,
        coverImage,
        ownerId: req.user.id
      }
    });
    res.status(201).json({ message: 'Kos berhasil ditambahkan', kos });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateKos = async (req, res) => {
  try {
    const kos = await prisma.kos.findUnique({ where: { id: Number(req.params.id) } });
    if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' });
    if (kos.ownerId !== req.user.id) return res.status(403).json({ message: 'Bukan milikmu' });

    const { title, address, city, price, roomType, facilities, isAvailable } = req.body;
    const coverImage = req.file ? `/uploads/${req.file.filename}` : kos.coverImage;

    const updated = await prisma.kos.update({
      where: { id: kos.id },
      data: {
        title:       title       || kos.title,
        address:     address     || kos.address,
        city:        city        || kos.city,
        price:       price       ? Number(price) : kos.price,
        roomType:    roomType    || kos.roomType,
        facilities:  facilities  !== undefined ? facilities : kos.facilities,
        isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : kos.isAvailable,
        coverImage
      }
    });
    res.json({ message: 'Kos berhasil diupdate', kos: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const deleteKos = async (req, res) => {
  try {
    const kos = await prisma.kos.findUnique({ where: { id: Number(req.params.id) } });
    if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' });
    if (kos.ownerId !== req.user.id) return res.status(403).json({ message: 'Bukan milikmu' });

    await prisma.kos.delete({ where: { id: kos.id } });
    res.json({ message: 'Kos berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getMyKos = async (req, res) => {
  try {
    const kos = await prisma.kos.findMany({
      where: { ownerId: req.user.id },
      include: { rooms: true, _count: { select: { requests: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(kos);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getAllKos, getKosById, createKos, updateKos, deleteKos, getMyKos };
