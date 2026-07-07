import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const typeLabel = { PUTRA: 'Putra', PUTRI: 'Putri', CAMPUR: 'Campur' };
const typeColor = { PUTRA: 'badge-blue', PUTRI: 'badge-red', CAMPUR: 'badge-green' };

const BANKS = [
  { key: 'BCA',     name: 'BCA',     icon: '🏦', color: '#005BAC', account: '1234567890' },
  { key: 'BNI',     name: 'BNI',     icon: '🏦', color: '#FF6600', account: '9876543210' },
  { key: 'MANDIRI', name: 'Mandiri', icon: '🏦', color: '#003D8F', account: '1122334455' },
  { key: 'BRI',     name: 'BRI',     icon: '🏦', color: '#00529B', account: '5544332211' },
];

export default function DetailKos() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [kos, setKos]             = useState(null);
  const [loading, setLoading]     = useState(true);
  const [step, setStep]           = useState('detail'); // detail | booking | payment | done
  const [booking, setBooking]     = useState(null);
  const [payment, setPayment]     = useState(null);

  // Booking form
  const [checkIn, setCheckIn]     = useState('');
  const [duration, setDuration]   = useState(1);
  const [roomId, setRoomId]       = useState('');
  const [bookingErr, setBookingErr] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  // Payment form
  const [method, setMethod]       = useState('BCA');
  const [payLoading, setPayLoading] = useState(false);
  const [payErr, setPayErr]       = useState('');

  useEffect(() => {
    api.get(`/kos/${id}`)
      .then(r => setKos(r.data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
    // Set default check-in ke besok
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setCheckIn(tomorrow.toISOString().split('T')[0]);
  }, [id]);

  const totalHarga = kos ? kos.price * duration : 0;

  const handleBooking = async () => {
    if (!checkIn || !duration) return setBookingErr('Tanggal masuk dan durasi wajib diisi');
    setBookingErr(''); setBookingLoading(true);
    try {
      const r = await api.post('/bookings', {
        kosId: id, checkInDate: checkIn, duration, roomId: roomId || null
      });
      setBooking(r.data.booking);
      setStep('payment');
    } catch (e) {
      setBookingErr(e.response?.data?.message || 'Gagal membuat booking');
    } finally { setBookingLoading(false); }
  };

  const handlePayment = async () => {
    setPayErr(''); setPayLoading(true);
    try {
      const r = await api.post('/payments', { bookingId: booking.id, method });
      setPayment(r.data.payment);
      setStep('done');
    } catch (e) {
      setPayErr(e.response?.data?.message || 'Gagal membuat pembayaran');
    } finally { setPayLoading(false); }
  };

  const handleConfirmPaid = async () => {
    try {
      await api.patch(`/payments/${payment.id}/confirm`);
      setPayment(p => ({ ...p, status: 'PAID' }));
    } catch (e) { alert('Gagal konfirmasi'); }
  };

  if (loading) return (
    <div className="container page">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 28 }}>
        <div><div className="skeleton" style={{ height: 360, borderRadius: 16, marginBottom: 24 }} /></div>
        <div><div className="skeleton" style={{ height: 200, borderRadius: 16 }} /></div>
      </div>
    </div>
  );
  if (!kos) return null;

  const availableRooms = kos.rooms?.filter(r => !r.isOccupied) || [];
  const selectedBank = BANKS.find(b => b.key === method);

  return (
    <div className="container page">
      <button onClick={() => step === 'detail' ? navigate(-1) : setStep('detail')} className="btn btn-ghost btn-sm" style={{ marginBottom: 24 }}>
        ← {step === 'detail' ? 'Kembali' : 'Kembali ke Detail'}
      </button>

      {/* ── STEP INDICATOR ── */}
      {step !== 'detail' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 32, maxWidth: 500 }}>
          {[['booking', '1', 'Booking'], ['payment', '2', 'Pembayaran'], ['done', '3', 'Selesai']].map(([s, num, label], i) => {
            const steps = ['booking', 'payment', 'done'];
            const currentIdx = steps.indexOf(step);
            const stepIdx = steps.indexOf(s);
            const isDone = stepIdx < currentIdx;
            const isActive = stepIdx === currentIdx;
            return (
              <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < 2 ? 1 : 'none' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: 14,
                    background: isDone ? '#10B981' : isActive ? '#2563EB' : '#E2E8F0',
                    color: isDone || isActive ? '#fff' : '#94A3B8'
                  }}>{isDone ? '✓' : num}</div>
                  <span style={{ fontSize: 12, fontWeight: 600, color: isActive ? '#2563EB' : isDone ? '#10B981' : '#94A3B8' }}>{label}</span>
                </div>
                {i < 2 && <div style={{ flex: 1, height: 2, background: isDone ? '#10B981' : '#E2E8F0', margin: '0 8px', marginBottom: 20 }} />}
              </div>
            );
          })}
        </div>
      )}

      {/* ══ STEP: DETAIL ══ */}
      {step === 'detail' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 28, alignItems: 'start' }}>
          {/* Kiri */}
          <div>
            <div style={{ borderRadius: 16, overflow: 'hidden', height: 360, background: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)', marginBottom: 28 }}>
              {kos.coverImage
                ? <img src={kos.coverImage.startsWith('http') ? kos.coverImage : `http://localhost:5000${kos.coverImage}`}
                    alt={kos.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: 80 }}>🏠</span>
                  </div>
              }
            </div>
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
                <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', lineHeight: 1.3 }}>{kos.title}</h1>
                <span className={`badge ${typeColor[kos.roomType]}`}>{typeLabel[kos.roomType]}</span>
              </div>
              <p style={{ color: '#64748B', fontSize: 15, marginBottom: 6 }}>📍 {kos.address}, {kos.city}</p>
              <span className={`badge ${kos.isAvailable ? 'badge-green' : 'badge-red'}`}>
                {kos.isAvailable ? '✓ Kamar Tersedia' : '✗ Kamar Penuh'}
              </span>
            </div>
            {kos.facilities && (
              <div className="card" style={{ padding: 20, marginBottom: 20 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>🛋️ Fasilitas</h3>
                <p style={{ color: '#475569', fontSize: 14, lineHeight: 1.8 }}>{kos.facilities}</p>
              </div>
            )}
            {kos.rooms?.length > 0 && (
              <div className="card" style={{ padding: 20 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>🚪 Daftar Kamar ({kos.rooms.length} kamar)</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10 }}>
                  {kos.rooms.map(r => (
                    <div key={r.id} style={{ padding: '12px 10px', borderRadius: 10, textAlign: 'center',
                      background: r.isOccupied ? '#FEF2F2' : '#ECFDF5',
                      border: `1.5px solid ${r.isOccupied ? '#FECACA' : '#A7F3D0'}` }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: r.isOccupied ? '#991B1B' : '#065F46' }}>
                        {r.isOccupied ? '🔴' : '🟢'} Kamar {r.roomNumber}
                      </div>
                      <div style={{ fontSize: 12, color: r.isOccupied ? '#B91C1C' : '#059669', marginTop: 2 }}>
                        {r.isOccupied ? 'Penuh' : 'Tersedia'}
                      </div>
                      {r.sizeM2 && <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{r.sizeM2} m²</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Kanan */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 84 }}>
            <div className="card" style={{ padding: 24 }}>
              <div style={{ fontSize: 30, fontWeight: 900, color: '#2563EB', marginBottom: 4 }}>
                Rp {Number(kos.price).toLocaleString('id-ID')}
                <span style={{ fontSize: 14, fontWeight: 400, color: '#94A3B8' }}>/bulan</span>
              </div>
              <hr className="divider" />
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #2563EB, #7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700 }}>
                  {kos.owner?.username?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{kos.owner?.username}</div>
                  <div style={{ fontSize: 12, color: '#64748B' }}>Pemilik Kos</div>
                </div>
              </div>
              {kos.owner?.phoneNumber && (
                <div style={{ fontSize: 13, color: '#475569', padding: '8px 12px', background: '#F8FAFC', borderRadius: 8, marginBottom: 8 }}>
                  📱 {kos.owner.phoneNumber}
                </div>
              )}
            </div>

            {user?.role === 'SEEKER' && kos.isAvailable && (
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>🏠 Booking Kos Ini</h3>
                <p style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>Pilih tanggal & durasi sewa</p>
                <button className="btn btn-primary btn-block btn-lg" onClick={() => setStep('booking')}>
                  📅 Booking Sekarang
                </button>
              </div>
            )}

            {!user && (
              <div className="card" style={{ padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>🔐</div>
                <p style={{ fontSize: 14, color: '#64748B', marginBottom: 16 }}>Login dulu untuk booking kos ini</p>
                <button className="btn btn-primary btn-block" onClick={() => navigate('/login')}>Masuk Sekarang</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══ STEP: BOOKING ══ */}
      {step === 'booking' && (
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <div className="card" style={{ padding: 32 }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>📅 Detail Booking</h2>
            <p style={{ fontSize: 14, color: '#64748B', marginBottom: 24 }}>{kos.title} — {kos.city}</p>

            {bookingErr && <div className="alert alert-error">⚠️ {bookingErr}</div>}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Tanggal Masuk *</label>
                <input className="form-control" type="date" value={checkIn}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => setCheckIn(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Durasi Sewa *</label>
                <select className="form-control" value={duration} onChange={e => setDuration(Number(e.target.value))}>
                  {[1,2,3,4,5,6,9,12].map(m => (
                    <option key={m} value={m}>{m} bulan {m >= 6 ? '🔥' : ''}</option>
                  ))}
                </select>
              </div>
            </div>

            {availableRooms.length > 0 && (
              <div className="form-group">
                <label className="form-label">Pilih Kamar (opsional)</label>
                <select className="form-control" value={roomId} onChange={e => setRoomId(e.target.value)}>
                  <option value="">Pilih kamar tersedia...</option>
                  {availableRooms.map(r => (
                    <option key={r.id} value={r.id}>Kamar {r.roomNumber} {r.sizeM2 ? `(${r.sizeM2} m²)` : ''}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Ringkasan harga */}
            <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 20, marginBottom: 24 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: '#475569' }}>RINGKASAN BIAYA</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: '#64748B' }}>Harga sewa</span>
                  <span>Rp {Number(kos.price).toLocaleString('id-ID')}/bulan</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: '#64748B' }}>Durasi</span>
                  <span>{duration} bulan</span>
                </div>
                {checkIn && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                    <span style={{ color: '#64748B' }}>Tanggal masuk</span>
                    <span>{new Date(checkIn).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                )}
                <hr style={{ border: 'none', borderTop: '1px dashed #E2E8F0', margin: '4px 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 800 }}>
                  <span>Total</span>
                  <span style={{ color: '#2563EB' }}>Rp {totalHarga.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setStep('detail')}>Batal</button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleBooking} disabled={bookingLoading}>
                {bookingLoading ? '⏳ Memproses...' : 'Lanjut ke Pembayaran →'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══ STEP: PAYMENT ══ */}
      {step === 'payment' && booking && (
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <div className="card" style={{ padding: 32 }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>💳 Pilih Metode Pembayaran</h2>
            <p style={{ fontSize: 14, color: '#64748B', marginBottom: 24 }}>
              Total: <strong style={{ color: '#2563EB' }}>Rp {Number(booking.totalPrice).toLocaleString('id-ID')}</strong>
            </p>

            {payErr && <div className="alert alert-error">⚠️ {payErr}</div>}

            {/* Pilih bank */}
            <div className="form-group">
              <label className="form-label">Transfer Bank</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {BANKS.map(bank => (
                  <div key={bank.key} onClick={() => setMethod(bank.key)} style={{
                    padding: 16, borderRadius: 12, cursor: 'pointer',
                    border: `2px solid ${method === bank.key ? '#2563EB' : '#E2E8F0'}`,
                    background: method === bank.key ? '#EFF6FF' : '#fff',
                    display: 'flex', alignItems: 'center', gap: 12, transition: 'all .2s'
                  }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 8, background: bank.color,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontWeight: 800, fontSize: 13
                    }}>{bank.name.substring(0, 3)}</div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: method === bank.key ? '#1E40AF' : '#0F172A' }}>Bank {bank.name}</div>
                      <div style={{ fontSize: 12, color: '#64748B' }}>{bank.account}</div>
                    </div>
                    {method === bank.key && <span style={{ marginLeft: 'auto', color: '#2563EB', fontWeight: 700 }}>✓</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Info pembayaran */}
            <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 12, padding: 16, marginBottom: 24 }}>
              <p style={{ fontSize: 13, color: '#92400E' }}>
                ⚠️ Kamu akan mendapat kode unik 3 digit yang ditambahkan ke total pembayaran untuk memudahkan verifikasi.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setStep('booking')}>← Kembali</button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handlePayment} disabled={payLoading}>
                {payLoading ? '⏳ Memproses...' : '💳 Konfirmasi Pembayaran →'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══ STEP: DONE ══ */}
      {step === 'done' && payment && (
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <div className="card" style={{ padding: 32, textAlign: 'center', marginBottom: 16 }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>🎉</div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', marginBottom: 8 }}>Booking Berhasil!</h2>
            <p style={{ fontSize: 14, color: '#64748B', marginBottom: 24 }}>Selesaikan pembayaran dalam 24 jam</p>

            {/* Transfer info */}
            <div style={{ background: '#F8FAFC', borderRadius: 16, padding: 24, textAlign: 'left', marginBottom: 24 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#475569', marginBottom: 16 }}>INSTRUKSI PEMBAYARAN</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: '#64748B' }}>Bank</span>
                  <span style={{ fontWeight: 700 }}>Bank {payment.method}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: '#64748B' }}>No. Rekening</span>
                  <span style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 16 }}>{payment.accountNumber}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: '#64748B' }}>Atas Nama</span>
                  <span style={{ fontWeight: 700 }}>PT CariKos Indonesia</span>
                </div>
                <hr style={{ border: 'none', borderTop: '1px dashed #E2E8F0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: '#64748B' }}>Total Sewa</span>
                  <span>Rp {Number(payment.amount).toLocaleString('id-ID')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: '#64748B' }}>Kode Unik</span>
                  <span style={{ color: '#F59E0B', fontWeight: 700 }}>+ Rp {payment.uniqueCode}</span>
                </div>
                <div style={{ background: '#EFF6FF', borderRadius: 10, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: 15, color: '#1E40AF' }}>TOTAL TRANSFER</span>
                  <span style={{ fontWeight: 900, fontSize: 20, color: '#2563EB' }}>
                    Rp {Number(payment.totalAmount).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ background: '#FEF2F2', borderRadius: 12, padding: 12, marginBottom: 24 }}>
              <p style={{ fontSize: 13, color: '#991B1B' }}>
                ⏰ Bayar sebelum: <strong>{new Date(payment.expiredAt).toLocaleString('id-ID')}</strong>
              </p>
            </div>

            {payment.status === 'WAITING' && (
              <button className="btn btn-success btn-block btn-lg" onClick={handleConfirmPaid} style={{ marginBottom: 12 }}>
                ✅ Saya Sudah Transfer
              </button>
            )}
            {payment.status === 'PAID' && (
              <div className="alert alert-success" style={{ textAlign: 'center', fontSize: 15, fontWeight: 600 }}>
                ✅ Pembayaran dikonfirmasi! Selamat, kos siap ditempati.
              </div>
            )}
            <button className="btn btn-outline btn-block" onClick={() => navigate('/requests')}>
              Lihat Semua Booking Saya
            </button>
          </div>
        </div>
      )}
    </div>
  );
}