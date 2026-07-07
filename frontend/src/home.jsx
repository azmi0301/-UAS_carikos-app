import { useState, useEffect } from 'react';
import api from '../utils/api';
import KosCard from '../components/KosCard';

export default function Home() {
  const [kosList, setKosList]   = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [searched, setSearched] = useState(false);
  const [filter, setFilter]     = useState({ search: '', city: '', minPrice: '', maxPrice: '', roomType: '' });

  useEffect(() => {
    api.get('/kos')
      .then(r => { setKosList(r.data); setFiltered(r.data); })
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = async () => {
    setLoading(true); setSearched(true);
    try {
      const params = {};
      // Bersihkan titik/koma dari input harga sebelum dikirim
      const cleanMin = filter.minPrice ? filter.minPrice.replace(/[.,]/g, '') : '';
      const cleanMax = filter.maxPrice ? filter.maxPrice.replace(/[.,]/g, '') : '';

      if (filter.search)                     params.search   = filter.search;
      if (filter.city)                       params.city     = filter.city;
      if (cleanMin)                          params.minPrice = cleanMin;
      if (cleanMax)                          params.maxPrice = cleanMax;
      if (filter.roomType && filter.roomType !== '') params.roomType = filter.roomType;
      const r = await api.get('/kos', { params });
      setFiltered(r.data);
    } catch { setFiltered([]); }
    finally  { setLoading(false); }
  };

  const handleReset = () => {
    setFilter({ search: '', city: '', minPrice: '', maxPrice: '', roomType: '' });
    setFiltered(kosList);
    setSearched(false);
  };

  const f = (k, v) => setFilter(p => ({ ...p, [k]: v }));

  const rekomendasiList = kosList.filter(k => k.isAvailable).slice(0, 3);

  return (
    <div>
      {/* ── HERO ── */}
      <div style={{
        background: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 60%, #3B82F6 100%)',
        padding: '64px 24px 72px', textAlign: 'center', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: -80, right: -80, width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,.05)' }} />
        <div style={{ position: 'absolute', bottom: -50, left: -50, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,.04)' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,.15)', backdropFilter: 'blur(8px)', borderRadius: 20, padding: '6px 16px', marginBottom: 20 }}>
            <span style={{ fontSize: 13, color: '#BFDBFE', fontWeight: 500 }}>🏠 Platform Pencarian Kos Terpercaya</span>
          </div>
          <h1 style={{ fontSize: 46, fontWeight: 900, color: '#fff', lineHeight: 1.2, marginBottom: 14 }}>
            Temukan Kos<br /><span style={{ color: '#FCD34D' }}>Impianmu</span> Sekarang
          </h1>
          <p style={{ fontSize: 17, color: '#BFDBFE', maxWidth: 480, margin: '0 auto 36px', lineHeight: 1.7 }}>
            Ribuan pilihan kos & kontrakan di seluruh kota, harga terjangkau
          </p>
          <div style={{ background: '#fff', borderRadius: 50, padding: '6px 6px 6px 20px', maxWidth: 580, margin: '0 auto 36px', display: 'flex', gap: 8, alignItems: 'center', boxShadow: '0 20px 60px rgba(0,0,0,.25)' }}>
            <span style={{ fontSize: 18 }}>🔍</span>
            <input
              style={{ flex: 1, border: 'none', outline: 'none', fontSize: 15, background: 'transparent', color: '#0F172A' }}
              placeholder="Cari nama kos atau kota..."
              value={filter.search}
              onChange={e => f('search', e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
            <button onClick={handleSearch} style={{ background: '#2563EB', color: '#fff', border: 'none', borderRadius: 40, padding: '12px 28px', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
              Cari
            </button>
          </div>
          <div style={{ display: 'flex', gap: 40, justifyContent: 'center' }}>
            {[['🏠', kosList.length, 'Listing Kos'], ['✅', kosList.filter(k => k.isAvailable).length, 'Tersedia'], ['🏙️', '10+', 'Kota']].map(([icon, val, lbl]) => (
              <div key={lbl} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#fff' }}>{icon} {val}</div>
                <div style={{ fontSize: 12, color: '#93C5FD', marginTop: 2 }}>{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── FILTER BAR ── */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E2E8F0', padding: '16px 0', boxShadow: '0 2px 8px rgba(0,0,0,.04)' }}>
        <div className="container">
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B', whiteSpace: 'nowrap', paddingBottom: 10 }}>🔧 Filter:</span>

            {/* Kota */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8' }}>KOTA</label>
              <input className="form-control" style={{ width: 120 }} placeholder="cth: Bandung"
                value={filter.city} onChange={e => f('city', e.target.value)} />
            </div>

            {/* Harga min */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8' }}>HARGA MIN (Rp)</label>
              <input className="form-control" style={{ width: 150 }} placeholder="cth: 500000" type="text" inputMode="numeric"
                value={filter.minPrice}
                onChange={e => f('minPrice', e.target.value.replace(/[^0-9]/g, ''))} />
            </div>

            {/* Harga maks */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8' }}>HARGA MAKS (Rp)</label>
              <input className="form-control" style={{ width: 150 }} placeholder="cth: 1000000" type="text" inputMode="numeric"
                value={filter.maxPrice}
                onChange={e => f('maxPrice', e.target.value.replace(/[^0-9]/g, ''))} />
            </div>

            {/* Tipe kamar */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8' }}>TIPE KAMAR</label>
              <select className="form-control" style={{ width: 150 }}
                value={filter.roomType}
                onChange={e => f('roomType', e.target.value)}>
                <option value="">Semua Tipe</option>
                <option value="PUTRA">👨 Putra</option>
                <option value="PUTRI">👩 Putri</option>
                <option value="CAMPUR">👫 Campur</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: 8, paddingBottom: 2 }}>
              <button className="btn btn-primary" onClick={handleSearch} style={{ height: 42 }}>Terapkan</button>
              {(searched || filter.city || filter.minPrice || filter.maxPrice || filter.roomType) && (
                <button className="btn btn-ghost" onClick={handleReset} style={{ height: 42 }}>✕ Reset</button>
              )}
            </div>
          </div>

          {/* Info filter aktif */}
          {searched && (
            <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {filter.city     && <span style={{ background: '#EFF6FF', color: '#1E40AF', borderRadius: 20, padding: '3px 12px', fontSize: 12, fontWeight: 600 }}>📍 {filter.city}</span>}
              {filter.minPrice && <span style={{ background: '#EFF6FF', color: '#1E40AF', borderRadius: 20, padding: '3px 12px', fontSize: 12, fontWeight: 600 }}>Min: Rp {Number(filter.minPrice).toLocaleString('id-ID')}</span>}
              {filter.maxPrice && <span style={{ background: '#EFF6FF', color: '#1E40AF', borderRadius: 20, padding: '3px 12px', fontSize: 12, fontWeight: 600 }}>Maks: Rp {Number(filter.maxPrice).toLocaleString('id-ID')}</span>}
              {filter.roomType && <span style={{ background: '#EFF6FF', color: '#1E40AF', borderRadius: 20, padding: '3px 12px', fontSize: 12, fontWeight: 600 }}>
                {filter.roomType === 'PUTRA' ? '👨 Putra' : filter.roomType === 'PUTRI' ? '👩 Putri' : '👫 Campur'}
              </span>}
            </div>
          )}
        </div>
      </div>

      <div className="container" style={{ padding: '40px 24px' }}>

        {/* ── REKOMENDASI ── */}
        {!searched && rekomendasiList.length > 0 && (
          <div style={{ marginBottom: 48 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>⭐ Kos Rekomendasi</h2>
                <p style={{ fontSize: 14, color: '#64748B', marginTop: 4 }}>Pilihan kos terbaik yang tersedia sekarang</p>
              </div>
            </div>
            <div className="grid-3">
              {rekomendasiList.map(k => (
                <div key={k.id} style={{ position: 'relative' }}>
                  <div style={{
                    position: 'absolute', top: -10, left: 16, zIndex: 10,
                    background: 'linear-gradient(135deg, #F59E0B, #EF4444)',
                    color: '#fff', fontSize: 11, fontWeight: 700,
                    padding: '4px 12px', borderRadius: 20,
                    boxShadow: '0 2px 8px rgba(245,158,11,.4)'
                  }}>⭐ REKOMENDASI</div>
                  <KosCard kos={k} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SEMUA KOS ── */}
        <div>
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A' }}>
              {searched ? '🔍 Hasil Pencarian' : '🏘️ Semua Kos'}
            </h2>
            <p style={{ fontSize: 14, color: '#64748B', marginTop: 4 }}>
              {loading ? 'Memuat...' : `${filtered.length} kos ditemukan`}
            </p>
          </div>

          {loading ? (
            <div className="grid-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="card">
                  <div className="skeleton" style={{ height: 200 }} />
                  <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="skeleton" style={{ height: 20, width: '70%' }} />
                    <div className="skeleton" style={{ height: 14, width: '50%' }} />
                    <div className="skeleton" style={{ height: 36, marginTop: 8 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <div className="empty-state-title">{searched ? 'Tidak ada kos yang cocok' : 'Belum ada kos tersedia'}</div>
              <div className="empty-state-desc">{searched ? 'Coba ubah filter atau kata kunci pencarian' : 'Belum ada pemilik kos yang mendaftar'}</div>
              {searched && <button className="btn btn-outline" onClick={handleReset}>Reset Pencarian</button>}
            </div>
          ) : (
            <div className="grid-3">
              {filtered.map(k => <KosCard key={k.id} kos={k} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}