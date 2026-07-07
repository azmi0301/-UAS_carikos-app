import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      background: '#fff', borderBottom: '1px solid #E2E8F0',
      position: 'sticky', top: 0, zIndex: 100,
      boxShadow: '0 1px 3px rgba(0,0,0,.06)'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <div style={{
            width: 36, height: 36, background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
            borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, boxShadow: '0 2px 8px rgba(37,99,235,.3)'
          }}>🏠</div>
          <span style={{ fontWeight: 800, fontSize: 20, color: '#0F172A' }}>
            Cari<span style={{ color: '#2563EB' }}>Kos</span>
          </span>
        </Link>

        {/* Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Link to="/">
            <button className="btn btn-ghost btn-sm" style={{ color: isActive('/') ? '#2563EB' : '#64748B', fontWeight: isActive('/') ? 700 : 500 }}>
              Cari Kos
            </button>
          </Link>

          {user ? (
            <>
              {/* OWNER menu */}
              {user.role === 'OWNER' && (
                <>
                  <Link to="/dashboard">
                    <button className="btn btn-ghost btn-sm" style={{ color: isActive('/dashboard') ? '#2563EB' : '#64748B', fontWeight: isActive('/dashboard') ? 700 : 500 }}>
                      Dashboard
                    </button>
                  </Link>
                  <Link to="/tambah-kos">
                    <button className="btn btn-primary btn-sm">+ Pasang Kos</button>
                  </Link>
                </>
              )}

              {/* SEEKER menu */}
              {user.role === 'SEEKER' && (
                <>
                  <Link to="/requests">
                    <button className="btn btn-ghost btn-sm" style={{ color: isActive('/requests') ? '#2563EB' : '#64748B', fontWeight: isActive('/requests') ? 700 : 500 }}>
                      Request Saya
                    </button>
                  </Link>
                  <Link to="/bookings">
                    <button className="btn btn-ghost btn-sm" style={{ color: isActive('/bookings') ? '#2563EB' : '#64748B', fontWeight: isActive('/bookings') ? 700 : 500 }}>
                      Booking Saya
                    </button>
                  </Link>
                </>
              )}

              {/* Divider */}
              <div style={{ width: 1, height: 24, background: '#E2E8F0', margin: '0 8px' }} />

              {/* User info + dropdown */}
              <Link to="/edit-profil" style={{ textDecoration: 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '4px 8px', borderRadius: 8, transition: 'background .2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <div style={{
                    width: 34, height: 34, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #2563EB, #7C3AED)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontWeight: 700, fontSize: 14, flexShrink: 0
                  }}>
                    {user.username[0].toUpperCase()}
                  </div>
                  <div style={{ lineHeight: 1.3 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>{user.username}</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>{user.role === 'OWNER' ? 'Pemilik Kos' : 'Pencari Kos'}</div>
                  </div>
                </div>
              </Link>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>Keluar</button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login"><button className="btn btn-ghost btn-sm">Masuk</button></Link>
              <Link to="/register"><button className="btn btn-primary btn-sm">Daftar Gratis</button></Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}