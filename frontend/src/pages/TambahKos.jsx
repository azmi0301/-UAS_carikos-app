import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

export default function TambahKos() {
  const navigate = useNavigate();
  const [form, setForm]   = useState({ title: '', address: '', city: '', price: '', roomType: 'PUTRA', facilities: '' });
  const [file, setFile]   = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (file) { setFile(file); setPreview(URL.createObjectURL(file)); }
  };

  const handleSubmit = async () => {
    if (!form.title || !form.address || !form.city || !form.price) return setError('Field bertanda * wajib diisi');
    setError(''); setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('coverImage', file);
      await api.post('/kos', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate('/dashboard');
    } catch (e) {
      setError(e.response?.data?.message || 'Gagal menyimpan kos');
    } finally { setLoading(false); }
  };

  return (
    <div className="container page">
      <div style={{ maxWidth: 680, margin: '0 auto' }}>
        <div className="page-header">
          <h1 className="page-title">Pasang Kos Baru 🏠</h1>
          <p className="page-subtitle">Isi detail kos kamu untuk ditampilkan ke pencari kos</p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          {error && <div className="alert alert-error">⚠️ {error}</div>}

          {/* Cover Image Upload */}
          <div className="form-group">
            <label className="form-label">Foto Cover Kos</label>
            <div onClick={() => document.getElementById('fileInput').click()} style={{
              border: '2px dashed #CBD5E1', borderRadius: 12, padding: 24, textAlign: 'center',
              cursor: 'pointer', background: preview ? 'transparent' : '#F8FAFC',
              transition: 'all .2s', overflow: 'hidden',
              height: preview ? 220 : 120
            }}>
              {preview
                ? <img src={preview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} />
                : <div style={{ color: '#94A3B8' }}>
                    <div style={{ fontSize: 36, marginBottom: 8 }}>📷</div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>Klik untuk upload foto</div>
                    <div style={{ fontSize: 12, marginTop: 4 }}>JPG, PNG, WEBP (maks. 5MB)</div>
                  </div>
              }
            </div>
            <input id="fileInput" type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
            {preview && <button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={() => { setFile(null); setPreview(null); }}>✕ Hapus foto</button>}
          </div>

          <hr className="divider" />

          {/* Form Fields */}
          <div className="form-group">
            <label className="form-label">Nama Kos *</label>
            <input className="form-control" placeholder="Contoh: Kos Melati Indah" value={form.title} onChange={e => f('title', e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Alamat Lengkap *</label>
            <textarea className="form-control" rows={2} placeholder="Jl. Mawar No. 5, RT 02/RW 03, Kel. Sukajadi..."
              value={form.address} onChange={e => f('address', e.target.value)} style={{ resize: 'vertical' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Kota *</label>
              <input className="form-control" placeholder="Bandung" value={form.city} onChange={e => f('city', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Harga/Bulan (Rp) *</label>
              <input className="form-control" type="number" placeholder="800000" value={form.price} onChange={e => f('price', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Tipe Kamar *</label>
              <select className="form-control" value={form.roomType} onChange={e => f('roomType', e.target.value)}>
                <option value="PUTRA">👨 Putra</option>
                <option value="PUTRI">👩 Putri</option>
                <option value="CAMPUR">👫 Campur</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Fasilitas (opsional)</label>
            <textarea className="form-control" rows={3}
              placeholder="WiFi, AC, Kamar mandi dalam, Lemari, Meja belajar, Parkir motor..."
              value={form.facilities} onChange={e => f('facilities', e.target.value)} style={{ resize: 'vertical' }} />
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>Pisahkan dengan koma</div>
          </div>

          <hr className="divider" />

          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => navigate('/dashboard')}>← Batal</button>
            <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleSubmit} disabled={loading}>
              {loading ? '⏳ Menyimpan...' : '✓ Simpan & Publikasikan'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
