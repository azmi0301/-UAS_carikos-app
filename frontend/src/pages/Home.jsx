import { useState, useEffect } from 'react';
import api from '../utils/api';
import KosCard from '../components/KosCard';

export default function Home() {
  const [kosList, setKosList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState({ search: '', city: '', minPrice: '', maxPrice: '', roomType: '' });

  const fetchKos = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter.search)   params.search   = filter.search;
      if (filter.city)     params.city     = filter.city;
      if (filter.minPrice) params.minPrice = filter.minPrice;
      if (filter.maxPrice) params.maxPrice = filter.maxPrice;
      if (filter.roomType) params.roomType = filter.roomType;
      const r = await api.get('/kos', { params });
      setKosList(r.data);
    } catch { setKosList([]); }
    finally  { setLoading(false); }
  };

  useEffect(() => { fetchKos(); }, []);

  const f = (k, v) => setFilter(p => ({ ...p, [k]: v }));

  return (
    <div>
      {/* HERO */}
      <div style={{
        background: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 50%, #3B82F6 100%)',
        padding: '72px 24px 80px', textAlign: 'center', position: 'relative', overflow: 'hidden'
      }}>
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: -60, right: -60, width: 240, height: 240, borderRadius: '50%', background: 'rgba(255,255,255,.06)' }} />
        <div style={{ position: 'absolute', bottom: -40, left: -40, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,.04)' }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,.15)', borderRadius: 20, padding: '6px 14px', marginBottom: 20 }}>
            <span style={{ fontSize: 14, color: '#BFDBFE', fontWeight: 500 }}>🏠 Platform Pencarian Kos #1</span>
          </div>
          <h1 style={{ fontSize: 48, fontWeight: 900, color: '#fff', lineHeight: 1.15, marginBottom: 16 }}>
            Temukan Kos<br />
            <span style={{ color: '#FCD34D' }}>Impianmu</span> Sekarang
          </h1>
          <p style={{ fontSize: 18, color: '#BFDBFE', maxWidth: 500, margin: '0 auto 40px', lineHeight: 1.6 }}>
            Ribuan pilihan kos & kontrakan di seluruh kota dengan harga terjangkau
          </p>

          {/* Search Bar */}
          <div style={{
            background: '#fff', borderRadius: 16, padding: 8, maxWidth: 640, margin: '0 auto',
            display: 'flex', gap: 8, boxShadow: '0 20px 40px rgba(0,0,0,.2)'
          }}>
            <input
              style={{ flex: 1, border: 'none', outline: 'none', fontSize: 15, padding: '8px 12px', background: 'transparent', color: '#0F172A' }}
              placeholder="🔍  Cari nama kos atau lokasi..."
              value={filter.search}
              onChange={e => f('search', e.target.value)}
              onKeyDown={e => e.key === 'Enter' && fetchKos()}
            />
            <button className="btn btn-primary" style={{ borderRadius: 10, padding: '10px 24px', fontSize: 15 }} onClick={fetchKos}>
              Cari
            </button>
          </div>

          {/* Quick stats */}
          <div style={{ display: 'flex', gap: 32, justifyContent: 'center', marginTop: 40 }}>
            {[['1000+', 'Listing Kos'], ['500+', 'Kota'], ['10rb+', 'Pengguna']].map(([val, lbl]) => (
              <div key={lbl} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>{val}</div>
                <div style={{ fontSize: 13, color: '#BFDBFE' }}>{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FILTER */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E2E8F0', padding: '16px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#64748B', whiteSpace: 'nowrap' }}>Filter:</span>
            <input className="form-control" style={{ width: 140 }} placeholder="📍 Kota"
              value={filter.city} onChange={e => f('city', e.target.value)} />
            <input className="form-control" style={{ width: 140 }} placeholder="Harga min" type="number"
              value={filter.minPrice} onChange={e => f('minPrice', e.target.value)} />
            <input className="form-control" style={{ width: 140 }} placeholder="Harga maks" type="number"
              value={filter.maxPrice} onChange={e => f('maxPrice', e.target.value)} />
            <select className="form-control" style={{ width: 140 }}
              value={filter.roomType} onChange={e => f('roomType', e.target.value)}>
              <option value="">Semua Tipe</option>
              <option value="PUTRA">👨 Putra</option>
              <option value="PUTRI">👩 Putri</option>
              <option value="CAMPUR">👫 Campur</option>
            </select>
            <button className="btn btn-primary btn-sm" onClick={fetchKos}>Terapkan</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { setFilter({ search: '', city: '', minPrice: '', maxPrice: '', roomType: '' }); setTimeout(fetchKos, 0); }}>Reset</button>
          </div>
        </div>
      </div>

      {/* RESULTS */}
      <div className="container page">
        {loading ? (
          <div className="grid-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card">
                <div className="skeleton" style={{ height: 200 }} />
                <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="skeleton" style={{ height: 20, width: '70%' }} />
                  <div className="skeleton" style={{ height: 14, width: '50%' }} />
                  <div className="skeleton" style={{ height: 14, width: '80%' }} />
                  <div className="skeleton" style={{ height: 36, marginTop: 8 }} />
                </div>
              </div>
            ))}
          </div>
        ) : kosList.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <div className="empty-state-title">Tidak ada kos ditemukan</div>
            <div className="empty-state-desc">Coba ubah filter pencarian kamu</div>
            <button className="btn btn-outline" onClick={() => { setFilter({ search: '', city: '', minPrice: '', maxPrice: '', roomType: '' }); fetchKos(); }}>Reset Filter</button>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <p style={{ color: '#64748B', fontSize: 14 }}>
                Menampilkan <strong style={{ color: '#0F172A' }}>{kosList.length}</strong> kos
              </p>
            </div>
            <div className="grid-3">
              {kosList.map(k => <KosCard key={k.id} kos={k} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
