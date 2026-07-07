import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]   = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!form.email || !form.password) return setError('Email dan password wajib diisi');
    setError(''); setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'OWNER' ? '/dashboard' : '/');
    } catch (e) {
      setError(e.response?.data?.message || 'Login gagal, periksa email & password');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#F8FAFC' }}>
      {/* Left Panel */}
      <div style={{
        flex: 1, background: 'linear-gradient(135deg, #1E3A8A, #2563EB)',
        display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 60,
        display: window.innerWidth < 768 ? 'none' : 'flex'
      }}>
        <div style={{ fontSize: 48, marginBottom: 24 }}>🏠</div>
        <h2 style={{ fontSize: 32, fontWeight: 800, color: '#fff', marginBottom: 16, lineHeight: 1.3 }}>
          Selamat Datang<br />di CariKos
        </h2>
        <p style={{ color: '#BFDBFE', fontSize: 16, lineHeight: 1.7 }}>
          Platform pencarian kos & kontrakan terpercaya.<br />
          Temukan tempat tinggal impianmu dengan mudah.
        </p>
        <div style={{ marginTop: 48, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {['✓  Ribuan pilihan kos di seluruh kota', '✓  Harga transparan tanpa biaya tersembunyi', '✓  Langsung hubungi pemilik kos'].map(t => (
            <div key={t} style={{ color: '#BFDBFE', fontSize: 14 }}>{t}</div>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          <div style={{ marginBottom: 32 }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32 }}>
              <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🏠</div>
              <span style={{ fontWeight: 800, fontSize: 18, color: '#0F172A' }}>Cari<span style={{ color: '#2563EB' }}>Kos</span></span>
            </Link>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', marginBottom: 6 }}>Masuk ke Akun</h1>
            <p style={{ color: '#64748B', fontSize: 14 }}>Masukkan email dan password kamu</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-control" type="email" placeholder="email@contoh.com"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-control" type="password" placeholder="Masukkan password"
              value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
          </div>

          <button className="btn btn-primary btn-block btn-lg" onClick={handleSubmit} disabled={loading}
            style={{ marginTop: 8 }}>
            {loading ? '⏳ Memproses...' : 'Masuk →'}
          </button>

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: '#64748B' }}>
            Belum punya akun?{' '}
            <Link to="/register" style={{ color: '#2563EB', fontWeight: 600 }}>Daftar gratis</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
