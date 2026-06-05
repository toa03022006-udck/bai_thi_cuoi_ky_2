import React from 'react';
import { Link } from 'react-router-dom';

export default function LoginSelector() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Arial, sans-serif', background: '#f3f6fb', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '520px', background: '#fff', padding: '32px', borderRadius: '18px', boxShadow: '0 20px 50px rgba(0,0,0,0.08)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>Chọn loại đăng nhập</h2>
        <p style={{ textAlign: 'center', color: '#555', marginBottom: '24px' }}>
          Chọn trang đăng nhập phù hợp với vai trò của bạn.
        </p>
        <div style={{ display: 'grid', gap: '16px' }}>
          <Link
            to="/login/student"
            style={{ display: 'block', textAlign: 'center', padding: '16px', borderRadius: '12px', background: '#0b4a8b', color: '#fff', textDecoration: 'none', fontWeight: '700' }}
          >
            Đăng nhập sinh viên
          </Link>
          <Link
            to="/login/admin"
            style={{ display: 'block', textAlign: 'center', padding: '16px', borderRadius: '12px', background: '#28a745', color: '#fff', textDecoration: 'none', fontWeight: '700' }}
          >
            Đăng nhập quản trị
          </Link>
        </div>
      </div>
    </div>
  );
}
