import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm]   = useState({ username: '', email: '', password: '', role: 'SEEKER', phoneNumber: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    if (!form.username || !form.email || !form.password) return setError('Username, email, dan password wajib diisi');
    if (form.password.length < 6) return setError('Password minimal 6 karakter');
    setError(''); setLoading(true);
    try {
      await api.post('/auth/register', form);
      setSuccess('Registrasi berhasil! Mengarahkan ke halaman login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (e) {
      setError(e.response?.data?.message || 'Registrasi gagal');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🏠</div>
            <span style={{ fontWeight: 800, fontSize: 22, color: '#0F172A' }}>Cari<span style={{ color: '#2563EB' }}>Kos</span></span>
          </Link>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', marginBottom: 6 }}>Buat Akun Baru</h1>
          <p style={{ color: '#64748B', fontSize: 14 }}>Bergabung dan mulai cari kos impianmu</p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          {error   && <div className="alert alert-error">⚠️ {error}</div>}
          {success && <div className="alert alert-success">✅ {success}</div>}

          {/* Role Selector */}
          <div className="form-group">
            <label className="form-label">Daftar sebagai</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[['SEEKER', '🔍', 'Pencari Kos', 'Cari & booking kos'], ['OWNER', '🏠', 'Pemilik Kos', 'Pasang listing kos']].map(([val, icon, title, desc]) => (
                <div key={val} onClick={() => f('role', val)} style={{
                  padding: 14, borderRadius: 10, cursor: 'pointer', border: '2px solid',
                  borderColor: form.role === val ? '#2563EB' : '#E2E8F0',
                  background: form.role === val ? '#EFF6FF' : '#fff',
                  transition: 'all .2s'
                }}>
                  <div style={{ fontSize: 22, marginBottom: 4 }}>{icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: form.role === val ? '#1E40AF' : '#0F172A' }}>{title}</div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>{desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Username *</label>
              <input className="form-control" placeholder="username" value={form.username} onChange={e => f('username', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">No. HP</label>
              <input className="form-control" placeholder="08xx" value={form.phoneNumber} onChange={e => f('phoneNumber', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input className="form-control" type="email" placeholder="email@contoh.com" value={form.email} onChange={e => f('email', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Password *</label>
            <input className="form-control" type="password" placeholder="Min. 6 karakter" value={form.password} onChange={e => f('password', e.target.value)} />
          </div>

          <button className="btn btn-primary btn-block btn-lg" onClick={handleSubmit} disabled={loading} style={{ marginTop: 4 }}>
            {loading ? '⏳ Memproses...' : 'Daftar Sekarang →'}
          </button>
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: '#64748B' }}>
          Sudah punya akun?{' '}
          <Link to="/login" style={{ color: '#2563EB', fontWeight: 600 }}>Masuk di sini</Link>
        </p>
      </div>
    </div>
  );
}
