const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma/client');

const register = async (req, res) => {
  try {
    const { username, email, password, role, phoneNumber } = req.body;

    if (!username || !email || !password || !role) {
      return res.status(400).json({ message: 'Semua field wajib diisi' });
    }
    if (!['OWNER', 'SEEKER'].includes(role)) {
      return res.status(400).json({ message: 'Role harus OWNER atau SEEKER' });
    }

    const exists = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] }
    });
    if (exists) {
      return res.status(409).json({ message: 'Email atau username sudah terdaftar' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { username, email, password: hashed, role, phoneNumber },
      select: { id: true, username: true, email: true, role: true }
    });

    res.status(201).json({ message: 'Registrasi berhasil', user });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password wajib diisi' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ message: 'Email atau password salah' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Email atau password salah' });

    const token = jwt.sign(
      { id: user.id, role: user.role, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login berhasil',
      token,
      user: { id: user.id, username: user.username, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const me = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, username: true, email: true, role: true, phoneNumber: true, createdAt: true }
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};



const updateProfile = async (req, res) => {
  try {
    const { username, phoneNumber } = req.body;
    if (!username) return res.status(400).json({ message: 'Username tidak boleh kosong' });

    // Cek username sudah dipakai user lain
    const exists = await prisma.user.findFirst({
      where: { username, NOT: { id: req.user.id } }
    });
    if (exists) return res.status(409).json({ message: 'Username sudah dipakai' });

    const avatar = req.file ? `/uploads/${req.file.filename}` : undefined;

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        username,
        phoneNumber: phoneNumber || null,
        ...(avatar && { avatar })
      },
      select: { id: true, username: true, email: true, role: true, phoneNumber: true, avatar: true }
    });
    res.json({ message: 'Profil berhasil diupdate', user: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { register, login, me, updateProfile };