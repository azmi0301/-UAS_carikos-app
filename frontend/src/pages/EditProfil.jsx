import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function EditProfil() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]       = useState({ username: '', phoneNumber: '' });
  const [preview, setPreview] = useState(null);
  const [file, setFile]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError]     = useState('');

  useEffect(() => {
    api.get('/auth/me').then(r => {
      setForm({ username: r.data.username, phoneNumber: r.data.phoneNumber || '' });
      if (r.data.avatar) setPreview(r.data.avatar.startsWith('http') ? r.data.avatar : `http://localhost:5000${r.data.avatar}`);
    }).finally(() => setLoading(false));
  }, []);

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (f) { setFile(f); setPreview(URL.createObjectURL(f)); }
  };

  const handleSave = async () => {
    if (!form.username) return setError('Username tidak boleh kosong');
    setError(''); setSaving(true);
    try {
      const fd = new FormData();
      fd.append('username', form.username);
      fd.append('phoneNumber', form.phoneNumber);
      if (file) fd.append('avatar', file);
      await api.patch('/auth/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSuccess('Profil berhasil diupdate!');
      setTimeout(() => navigate('/'), 1500);
    } catch (e) {
      setError(e.response?.data?.message || 'Gagal update profil');
    } finally { setSaving(false); }
  };

  if (loading) return <div style={{ padding: 60, textAlign: 'center' }}>⏳ Memuat...</div>;

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: '#F8FAFC' }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ marginBottom: 28, textAlign: 'center' }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0F172A' }}>Edit Profil</h1>
          <p style={{ color: '#64748B', fontSize: 14, marginTop: 4 }}>Update informasi akun kamu</p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          {error   && <div className="alert alert-error">⚠️ {error}</div>}
          {success && <div className="alert alert-success">✅ {success}</div>}

          {/* Avatar */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 28 }}>
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <div style={{
                width: 100, height: 100, borderRadius: '50%', overflow: 'hidden',
                background: 'linear-gradient(135deg, #2563EB, #7C3AED)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '4px solid #EFF6FF'
              }}>
                {preview
                  ? <img src={preview} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontSize: 40, fontWeight: 800, color: '#fff' }}>{user?.username?.[0]?.toUpperCase()}</span>
                }
              </div>
              <label htmlFor="avatarInput" style={{
                position: 'absolute', bottom: 0, right: 0,
                width: 30, height: 30, borderRadius: '50%',
                background: '#2563EB', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', fontSize: 14, border: '2px solid #fff'
              }}>📷</label>
              <input id="avatarInput" type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
            </div>
            <p style={{ fontSize: 12, color: '#94A3B8' }}>Klik ikon kamera untuk ganti foto</p>
          </div>

          {/* Info tidak bisa diubah */}
          <div style={{ background: '#F8FAFC', borderRadius: 10, padding: '12px 16px', marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: '#64748B' }}>Email</span>
              <span style={{ fontWeight: 600, color: '#0F172A' }}>{user?.email}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginTop: 8 }}>
              <span style={{ color: '#64748B' }}>Role</span>
              <span style={{ fontWeight: 600, color: '#0F172A' }}>{user?.role === 'OWNER' ? 'Pemilik Kos' : 'Pencari Kos'}</span>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Username *</label>
            <input className="form-control" placeholder="Username" value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
          </div>

          <div className="form-group">
            <label className="form-label">No. HP</label>
            <input className="form-control" placeholder="08xxxxxxxxxx" value={form.phoneNumber}
              onChange={e => setForm(f => ({ ...f, phoneNumber: e.target.value }))} />
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => navigate(-1)}>Batal</button>
            <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleSave} disabled={saving}>
              {saving ? '⏳ Menyimpan...' : '✓ Simpan Perubahan'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}