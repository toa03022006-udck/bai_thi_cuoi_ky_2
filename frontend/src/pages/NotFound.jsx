import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', fontFamily: 'Arial, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px', background: '#f8f9fa' }}>
      <div style={{ maxWidth: '520px', textAlign: 'center', background: '#fff', padding: '32px', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.08)' }}>
        <h1 style={{ fontSize: '54px', margin: '0 0 16px' }}>404</h1>
        <p style={{ fontSize: '18px', color: '#555', marginBottom: '24px' }}>Trang bạn truy cập không tồn tại hoặc đã bị di chuyển.</p>
        <Link to="/" style={{ display: 'inline-block', background: '#007bff', color: '#fff', padding: '12px 24px', borderRadius: '8px', textDecoration: 'none' }}>
          Quay về trang chủ
        </Link>
      </div>
    </div>
  );
}
