import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const statusBadge = { PENDING: 'badge-yellow', CONFIRMED: 'badge-green', CANCELLED: 'badge-red' };
const statusLabel = { PENDING: '⏳ Menunggu', CONFIRMED: '✅ Dikonfirmasi', CANCELLED: '❌ Dibatalkan' };
const payStatus   = { WAITING: '⏳ Belum Bayar', PAID: '✅ Lunas', EXPIRED: '❌ Expired' };
const payBadge    = { WAITING: 'badge-yellow', PAID: 'badge-green', EXPIRED: 'badge-red' };

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    api.get('/bookings/my').then(r => setBookings(r.data)).finally(() => setLoading(false));
  }, []);

  const total     = bookings.length;
  const confirmed = bookings.filter(b => b.status === 'CONFIRMED').length;
  const lunas     = bookings.filter(b => b.payment?.status === 'PAID').length;

  if (loading) return <div style={{ padding: 60, textAlign: 'center', color: '#64748B' }}>⏳ Memuat...</div>;

  return (
    <div className="container page">
      <div className="page-header">
        <h1 className="page-title">Booking Saya 🏠</h1>
        <p className="page-subtitle">Halo, {user?.username}! Pantau status booking kamu di sini.</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28, maxWidth: 480 }}>
        {[
          { label: 'Total Booking', value: total,     color: '#2563EB' },
          { label: 'Dikonfirmasi',  value: confirmed, color: '#10B981' },
          { label: 'Lunas',         value: lunas,     color: '#F59E0B' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: 16, textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {bookings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <div className="empty-state-title">Belum ada booking</div>
          <div className="empty-state-desc">Yuk cari kos dan lakukan booking!</div>
          <Link to="/"><button className="btn btn-primary">🔍 Cari Kos Sekarang</button></Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {bookings.map(b => (
            <div key={b.id} className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                {/* Foto */}
                <div style={{ width: 80, height: 80, borderRadius: 12, overflow: 'hidden', background: '#EFF6FF', flexShrink: 0 }}>
                  {b.kos?.coverImage
                    ? <img src={b.kos.coverImage.startsWith('http') ? b.kos.coverImage : `http://localhost:5000${b.kos.coverImage}`}
                        alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>🏠</div>
                  }
                </div>

                {/* Info */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <h3 style={{ fontWeight: 700, fontSize: 16, color: '#0F172A' }}>{b.kos?.title}</h3>
                    <span className={`badge ${statusBadge[b.status]}`}>{statusLabel[b.status]}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 13, color: '#64748B', marginBottom: 8, flexWrap: 'wrap' }}>
                    <span>📍 {b.kos?.city}</span>
                    {b.room && <span>🚪 Kamar {b.room.roomNumber}</span>}
                    <span>📅 Masuk: {new Date(b.checkInDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    <span>⏱ {b.duration} bulan</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 800, fontSize: 18, color: '#2563EB' }}>
                      Rp {Number(b.totalPrice).toLocaleString('id-ID')}
                    </span>
                    {b.payment && (
                      <span className={`badge ${payBadge[b.payment.status]}`}>{payStatus[b.payment.status]}</span>
                    )}
                    {!b.payment && b.status === 'PENDING' && (
                      <span className="badge badge-yellow">💳 Belum Bayar</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Payment detail */}
              {b.payment && b.payment.status === 'WAITING' && (
                <div style={{ marginTop: 16, padding: 16, background: '#FFFBEB', borderRadius: 12, border: '1px solid #FDE68A' }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#92400E', marginBottom: 8 }}>💳 Instruksi Pembayaran</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Bank</span>
                      <span style={{ fontWeight: 600 }}>Bank {b.payment.method}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>No. Rekening</span>
                      <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>{b.payment.accountNumber}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Total Transfer</span>
                      <span style={{ fontWeight: 800, color: '#2563EB', fontSize: 15 }}>
                        Rp {Number(b.payment.totalAmount).toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748B' }}>Bayar sebelum</span>
                      <span style={{ color: '#EF4444', fontWeight: 600 }}>
                        {new Date(b.payment.expiredAt).toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {b.payment?.status === 'PAID' && (
                <div style={{ marginTop: 12, padding: 12, background: '#ECFDF5', borderRadius: 10, fontSize: 13, color: '#065F46', border: '1px solid #A7F3D0' }}>
                  ✅ Pembayaran lunas! Selamat, kos siap ditempati. Hubungi pemilik untuk info selanjutnya.
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}