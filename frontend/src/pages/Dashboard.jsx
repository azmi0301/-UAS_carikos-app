import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const statusBadge = { PENDING: 'badge-yellow', APPROVED: 'badge-green', REJECTED: 'badge-red' };
const statusLabel = { PENDING: '⏳ Menunggu', APPROVED: '✅ Disetujui', REJECTED: '❌ Ditolak' };

export default function Dashboard() {
  const { user } = useAuth();
  const [kosList, setKosList]   = useState([]);
  const [requests, setRequests] = useState([]);
  const [tab, setTab]           = useState('kos');
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([api.get('/kos/owner/my'), api.get('/requests/incoming')])
      .then(([k, r]) => { setKosList(k.data); setRequests(r.data); })
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus kos ini?')) return;
    await api.delete(`/kos/${id}`);
    setKosList(prev => prev.filter(k => k.id !== id));
  };

  const handleRespond = async (reqId, status) => {
    await api.patch(`/requests/${reqId}/respond`, { status });
    setRequests(prev => prev.map(r => r.id === reqId ? { ...r, status } : r));
  };

  const pendingCount = requests.filter(r => r.status === 'PENDING').length;

  if (loading) return <div style={{ padding: 60, textAlign: 'center', color: '#64748B' }}>⏳ Memuat dashboard...</div>;

  return (
    <div className="container page">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
        <div>
          <h1 className="page-title">Dashboard Pemilik 🏠</h1>
          <p className="page-subtitle">Halo, {user?.username}! Kelola listing kos kamu di sini.</p>
        </div>
        <Link to="/tambah-kos">
          <button className="btn btn-primary">+ Pasang Kos Baru</button>
        </Link>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
        {[
          { icon: '🏠', value: kosList.length, label: 'Total Listing', color: '#2563EB', bg: '#EFF6FF' },
          { icon: '✅', value: kosList.filter(k => k.isAvailable).length, label: 'Kos Tersedia', color: '#10B981', bg: '#ECFDF5' },
          { icon: '📨', value: pendingCount, label: 'Permintaan Baru', color: '#F59E0B', bg: '#FFFBEB' },
          { icon: '📊', value: requests.length, label: 'Total Permintaan', color: '#8B5CF6', bg: '#F5F3FF' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: 20, borderTop: `3px solid ${s.color}` }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab-btn ${tab === 'kos' ? 'active' : ''}`} onClick={() => setTab('kos')}>
          🏠 Listing Kos ({kosList.length})
        </button>
        <button className={`tab-btn ${tab === 'requests' ? 'active' : ''}`} onClick={() => setTab('requests')}>
          📨 Permintaan Masuk {pendingCount > 0 && <span style={{ background: '#EF4444', color: '#fff', borderRadius: '50%', width: 18, height: 18, fontSize: 11, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginLeft: 4 }}>{pendingCount}</span>}
        </button>
      </div>

      {/* Tab: Kos */}
      {tab === 'kos' && (
        kosList.length === 0
          ? <div className="empty-state">
              <div className="empty-state-icon">🏠</div>
              <div className="empty-state-title">Belum ada listing kos</div>
              <div className="empty-state-desc">Mulai pasang listing kos kamu sekarang</div>
              <Link to="/tambah-kos"><button className="btn btn-primary">+ Pasang Kos Pertama</button></Link>
            </div>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {kosList.map(k => (
                <div key={k.id} className="card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center', flex: 1 }}>
                      {/* Thumb */}
                      <div style={{ width: 72, height: 72, borderRadius: 10, background: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)', overflow: 'hidden', flexShrink: 0 }}>
                        {k.coverImage
                          ? <img src={k.coverImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>🏠</div>
                        }
                      </div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontWeight: 700, fontSize: 16, color: '#0F172A', marginBottom: 4 }}>{k.title}</h3>
                        <p style={{ fontSize: 13, color: '#64748B', marginBottom: 6 }}>📍 {k.city}  •  Rp {Number(k.price).toLocaleString('id-ID')}/bulan</p>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span className={`badge ${k.isAvailable ? 'badge-green' : 'badge-red'}`}>{k.isAvailable ? '✓ Tersedia' : '✗ Penuh'}</span>
                          <span className="badge badge-gray">🚪 {k.rooms?.length || 0} kamar</span>
                          <span className="badge badge-gray">📨 {k._count?.requests || 0} permintaan</span>
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                      <Link to={`/kos/${k.id}`}><button className="btn btn-outline btn-sm">👁 Lihat</button></Link>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(k.id)}>🗑 Hapus</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
      )}

      {/* Tab: Requests */}
      {tab === 'requests' && (
        requests.length === 0
          ? <div className="empty-state">
              <div className="empty-state-icon">📭</div>
              <div className="empty-state-title">Belum ada permintaan masuk</div>
              <div className="empty-state-desc">Permintaan survey dari pencari kos akan muncul di sini</div>
            </div>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {requests.map(r => (
                <div key={r.id} className="card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #2563EB, #7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 13 }}>
                          {r.seeker?.username?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <span style={{ fontWeight: 700, color: '#0F172A' }}>{r.seeker?.username}</span>
                          <span style={{ color: '#94A3B8', fontSize: 13 }}> ingin survey </span>
                          <span style={{ fontWeight: 600, color: '#2563EB' }}>{r.kos?.title}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 12, fontSize: 13, color: '#64748B', marginBottom: r.message ? 8 : 0 }}>
                        <span>📧 {r.seeker?.email}</span>
                        {r.seeker?.phoneNumber && <span>📱 {r.seeker.phoneNumber}</span>}
                      </div>
                      {r.message && (
                        <div style={{ padding: '10px 14px', background: '#F8FAFC', borderRadius: 8, fontSize: 13, color: '#475569', fontStyle: 'italic', borderLeft: '3px solid #BFDBFE' }}>
                          "{r.message}"
                        </div>
                      )}
                    </div>
                    <span className={`badge ${statusBadge[r.status]}`}>{statusLabel[r.status]}</span>
                  </div>
                  {r.status === 'PENDING' && (
                    <div style={{ display: 'flex', gap: 8, borderTop: '1px solid #F1F5F9', paddingTop: 12 }}>
                      <button className="btn btn-success btn-sm" onClick={() => handleRespond(r.id, 'APPROVED')}>✓ Setujui</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleRespond(r.id, 'REJECTED')}>✗ Tolak</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
      )}
    </div>
  );
}
