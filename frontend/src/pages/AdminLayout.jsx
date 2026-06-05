import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

export default function AdminLayout({ onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });

  const menuItems = [
    { icon: '📊', label: 'Dashboard', path: '/admin' },
    { icon: '👥', label: 'Sinh viên', path: '/admin/students' },
    { icon: '🏢', label: 'Phòng', path: '/admin/rooms' },
    { icon: '�', label: 'Quản lý đóng tiền', path: '/admin/payments' },
    { icon: '�📝', label: 'Duyệt đăng ký', path: '/admin/registrations' },
    { icon: '📋', label: 'Hợp đồng', path: '/admin/contracts' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    onLogout();
    navigate('/', { replace: true });
  };

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'Arial, sans-serif', display: 'flex', flexDirection: 'column' }}>
      {/* Top Header */}
      <header style={{ background: '#0b4a8b', color: '#fff', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src="/logo/logo.png" alt="UDCK" style={{ width: 44, height: 44, objectFit: 'contain', borderRadius: 8 }} />
          <div style={{ fontSize: '18px', fontWeight: 'bold' }}>KÝ TÚC XÁ UDCK - QUẢN LÝ</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ fontSize: '20px', cursor: 'pointer' }}>🔔</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', position: 'relative', padding: '6px 12px', background: '#fff3', borderRadius: '6px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0b4a8b', fontWeight: 'bold', fontSize: '14px' }}>
                {String(user?.username || '?').charAt(0).toUpperCase()}
              </div>
              <span style={{ fontSize: '14px' }}>{user?.username || 'Admin'}</span>
              <span>▼</span>
            </div>
            <button
              onClick={handleLogout}
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.35)',
                background: 'rgba(255,255,255,0.18)',
                color: '#fff',
                cursor: 'pointer',
                fontWeight: '700',
                fontSize: '14px'
              }}
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Sidebar */}
        <aside style={{ width: '180px', background: '#fff', display: 'flex', flexDirection: 'column', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
          <nav style={{ flex: 1, padding: '16px 12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {menuItems.map((item, idx) => (
              <Link
                key={idx}
                to={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px 18px',
                  color: '#0b4a8b',
                  textDecoration: 'none',
                  fontSize: '14px',
                  border: '1px solid #0b4a8b',
                  borderRadius: '18px',
                  background: 'rgba(11, 74, 139, 0.06)',
                  transition: 'all 0.18s',
                  margin: '0 12px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(11, 74, 139, 0.14)';
                  e.currentTarget.style.transform = 'translateX(2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(11, 74, 139, 0.06)';
                  e.currentTarget.style.transform = 'none';
                }}
              >
                <span style={{ fontSize: '18px' }}>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main style={{ flex: 1, overflow: 'auto', background: '#f3f6fb', padding: '24px' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
