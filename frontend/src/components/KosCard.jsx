import { Link } from 'react-router-dom';

const typeLabel = { PUTRA: 'Putra', PUTRI: 'Putri', CAMPUR: 'Campur' };
const typeColor = { PUTRA: 'badge-blue', PUTRI: 'badge-red', CAMPUR: 'badge-green' };
const typeIcon  = { PUTRA: '👨', PUTRI: '👩', CAMPUR: '👫' };

export default function KosCard({ kos }) {
  return (
    <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Image */}
      <div style={{ height: 200, background: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)', position: 'relative', overflow: 'hidden' }}>
        {kos.coverImage
          ? <img src={kos.coverImage.startsWith('http') ? kos.coverImage : `http://localhost:5000${kos.coverImage}`} alt={kos.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#93C5FD' }}>
              <span style={{ fontSize: 52 }}>🏠</span>
              <span style={{ fontSize: 12, marginTop: 8, fontWeight: 500 }}>Foto belum tersedia</span>
            </div>
        }
        {/* Badge tipe */}
        <div style={{ position: 'absolute', top: 12, left: 12 }}>
          <span className={`badge ${typeColor[kos.roomType]}`}>
            {typeIcon[kos.roomType]} {typeLabel[kos.roomType]}
          </span>
        </div>
        {/* Badge tersedia */}
        <div style={{ position: 'absolute', top: 12, right: 12 }}>
          <span className={`badge ${kos.isAvailable ? 'badge-green' : 'badge-red'}`}>
            {kos.isAvailable ? '✓ Tersedia' : '✗ Penuh'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '18px 20px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0F172A', lineHeight: 1.3 }}>{kos.title}</h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748B', fontSize: 13 }}>
          <span>📍</span>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{kos.address}, {kos.city}</span>
        </div>

        {kos.facilities && (
          <p style={{ fontSize: 12, color: '#94A3B8', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            🛋️ {kos.facilities}
          </p>
        )}

        {kos.owner && (
          <div style={{ fontSize: 12, color: '#64748B', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span>👤</span> <span>{kos.owner.username}</span>
          </div>
        )}

        <hr className="divider" style={{ margin: '4px 0' }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontWeight: 800, color: '#2563EB', fontSize: 20 }}>
              Rp {Number(kos.price).toLocaleString('id-ID')}
            </span>
            <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 400 }}>/bulan</span>
          </div>
          {kos._count && (
            <span style={{ fontSize: 12, color: '#94A3B8' }}>{kos._count.rooms || 0} kamar</span>
          )}
        </div>

        <Link to={`/kos/${kos.id}`} style={{ marginTop: 4 }}>
          <button className="btn btn-primary btn-block">Lihat Detail →</button>
        </Link>
      </div>
    </div>
  );
}