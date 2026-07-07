import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const statusBadge = { PENDING: 'badge-yellow', APPROVED: 'badge-green', REJECTED: 'badge-red' };
const statusLabel = { PENDING: '⏳ Menunggu', APPROVED: '✅ Disetujui', REJECTED: '❌ Ditolak' };

export default function MyRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    api.get('/requests/my').then(r => setRequests(r.data)).finally(() => setLoading(false));
  }, []);

  const pending  = requests.filter(r => r.status === 'PENDING').length;
  const approved = requests.filter(r => r.status === 'APPROVED').length;

  if (loading) return <div style={{ padding: 60, textAlign: 'center', color: '#64748B' }}>⏳ Memuat...</div>;

  return (
    <div className="container page">
      <div className="page-header">
        <h1 className="page-title">Request Survey Saya 📋</h1>
        <p className="page-subtitle">Halo, {user?.username}! Pantau status permintaan survey kamu di sini.</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28, maxWidth: 480 }}>
        {[
          { label: 'Total', value: requests.length, color: '#2563EB' },
          { label: 'Menunggu', value: pending, color: '#F59E0B' },
          { label: 'Disetujui', value: approved, color: '#10B981' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: 16, textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {requests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <div className="empty-state-title">Belum ada request</div>
          <div className="empty-state-desc">Yuk cari kos dulu dan kirim permintaan survey!</div>
          <Link to="/"><button className="btn btn-primary">🔍 Cari Kos Sekarang</button></Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {requests.map(r => (
            <div key={r.id} className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontWeight: 700, fontSize: 16, color: '#0F172A', marginBottom: 4 }}>
                    🏠 {r.kos?.title}
                  </h3>
                  <div style={{ display: 'flex', gap: 16, fontSize: 13, color: '#64748B', marginBottom: r.message ? 10 : 0 }}>
                    <span>📍 {r.kos?.city}</span>
                    <span>💰 Rp {Number(r.kos?.price).toLocaleString('id-ID')}/bulan</span>
                    <span>📅 {new Date(r.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                  {r.message && (
                    <div style={{ padding: '10px 14px', background: '#F8FAFC', borderRadius: 8, fontSize: 13, color: '#475569', fontStyle: 'italic', borderLeft: '3px solid #BFDBFE' }}>
                      "{r.message}"
                    </div>
                  )}
                </div>
                <span className={`badge ${statusBadge[r.status]}`} style={{ whiteSpace: 'nowrap' }}>
                  {statusLabel[r.status]}
                </span>
              </div>

              {r.status === 'APPROVED' && (
                <div style={{ marginTop: 12, padding: '12px 16px', background: '#ECFDF5', borderRadius: 10, fontSize: 13, color: '#065F46', border: '1px solid #A7F3D0' }}>
                  🎉 <strong>Selamat!</strong> Permintaan kamu disetujui. Segera hubungi pemilik kos untuk jadwal survey.
                </div>
              )}
              {r.status === 'REJECTED' && (
                <div style={{ marginTop: 12, padding: '12px 16px', background: '#FEF2F2', borderRadius: 10, fontSize: 13, color: '#991B1B', border: '1px solid #FECACA' }}>
                  😔 Permintaan kamu tidak disetujui. Coba cari kos lain yang sesuai.
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
