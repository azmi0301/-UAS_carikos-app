# Backend — Aplikasi Pencarian Kos & Kontrakan

## Setup

1. Copy `.env.example` jadi `.env` dan isi sesuai koneksi MySQL kamu
2. Install dependencies:
   ```bash
   npm install
   ```
3. Generate Prisma client & jalankan migrasi:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
4. Jalankan server:
   ```bash
   npm run dev
   ```

Server berjalan di `http://localhost:5000`

## Endpoint

| Method | Endpoint | Auth | Keterangan |
|--------|----------|------|------------|
| POST | /api/auth/register | - | Registrasi |
| POST | /api/auth/login | - | Login |
| GET | /api/auth/me | JWT | Profil user |
| GET | /api/kos | - | List kos (bisa filter) |
| GET | /api/kos/:id | - | Detail kos |
| POST | /api/kos | OWNER | Tambah listing |
| PATCH | /api/kos/:id | OWNER | Update listing |
| DELETE | /api/kos/:id | OWNER | Hapus listing |
| GET | /api/kos/owner/my | OWNER | Listing milikku |
| POST | /api/requests | SEEKER | Kirim request |
| GET | /api/requests/my | SEEKER | Request milikku |
| GET | /api/requests/incoming | OWNER | Request masuk |
| PATCH | /api/requests/:id/respond | OWNER | Approve/reject |
