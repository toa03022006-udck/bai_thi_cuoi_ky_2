import React, { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';

export default function GuestLayout({ onLogout }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (onLogout) {
      onLogout();
    }
    navigate('/', { replace: true });
  };

  const menuItems = [
    { icon: '🏠', label: 'Trang chủ', path: '/student' },
    { icon: '📝', label: 'Đăng ký', path: '/student/registration' },
    { icon: '📋', label: 'Hợp đồng', path: '/student/contracts' },
    { icon: '💰', label: 'Đóng tiền', path: '/student/payments' },
    { icon: '🏢', label: 'Phòng của tôi', path: '/student/rooms' },
    { icon: '👤', label: 'Cá nhân', path: '/student/profile' },
  ];

  return (
    <div className="main-layout">
      {/* Top Header */}
      <header className="guest-header-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src="/logo/logo.png" alt="UDCK" style={{ width: 44, height: 44, objectFit: 'contain', borderRadius: 8 }} />
          <div style={{ fontSize: '18px', fontWeight: 'bold' }}>KÝ TÚC XÁ UDCK</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ fontSize: '14px', fontWeight: '600' }}>
            Sinh viên: {user?.username || 'Khách'}
          </div>
          <button onClick={handleLogout} className="btn" style={{ border: '1px solid rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.18)', color: '#fff' }}>
            Đăng xuất
          </button>
        </div>
      </header>

      <div className="layout-body">
        {/* Sidebar */}
        <aside className="sidebar">
          <nav className="nav-list">
            {menuItems.map((item, idx) => (
              <Link key={idx} to={item.path} className="nav-link">
                <span style={{ fontSize: '18px' }}>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          <div className="container">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
