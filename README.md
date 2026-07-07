# 🏠 CariKos — Aplikasi Pencarian Kos & Kontrakan

Dibuat oleh **Muhammad Azmi Arya Putra ** — NIM 24110400018

---

## Cara Menjalankan

### 1. Setup Database
Buat database di MySQL:
```sql
CREATE DATABASE kos_db;
```

### 2. Backend
```bash
cd backend
npm install
```

Buat file `.env` isi:
```
DATABASE_URL="mysql://root:PASSWORD@localhost:3306/kos_db"
JWT_SECRET="rahasia_jwt"
PORT=5000
```

```bash
npx prisma generate
npx prisma migrate dev --name init
node prisma/seed.js
npm run dev
```

### 3. Frontend
Buka terminal baru:
```bash
cd frontend
npm install
npm start
```

---

## Akun Demo
| Role | Email | Password |
|------|-------|----------|
| Pemilik Kos | budi@example.com | password123 |
| Pencari Kos | mhs@example.com | password123 |